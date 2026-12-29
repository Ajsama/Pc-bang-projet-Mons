// Routes d'authentification : inscription, connexion et profil de l'utilisateur connecté
import { Router } from "express";
import bcrypt from "bcryptjs";
import { Prisma } from "../generated/prisma/client";
import { ClientRepository } from "../repositories/clientRepository";
import { UtilisateurRepository } from "../repositories/utilisateurRepository";
import { authentifier, creerJeton, JetonContenu } from "../middlewares/auth";
import { nettoyerClient, verifierClient, verifierMotDePasse } from "../utils/validation";

const router = Router();
const clients = new ClientRepository();
const utilisateurs = new UtilisateurRepository();

// POST /api/auth/inscription : un nouveau client crée son compte
router.post("/inscription", async (req, res) => {
  // 1) On vérifie les données
  const erreurClient = verifierClient(req.body);
  if (erreurClient) return res.status(400).json({ message: erreurClient });
  const erreurMotDePasse = verifierMotDePasse(req.body.motDePasse);
  if (erreurMotDePasse) return res.status(400).json({ message: erreurMotDePasse });

  try {
    // 2) On crée le client, puis on le connecte directement
    const client = await clients.addClient(nettoyerClient(req.body), req.body.motDePasse);
    const token = creerJeton({ id: client.id, role: "CLIENT" });
    const utilisateur = { id: client.id, nom: client.nom, prenom: client.prenom, email: client.email, role: "CLIENT" };
    res.status(201).json({ token, utilisateur });
  } catch (erreur) {
    // P2002 : l'e-mail existe déjà (contrainte unique)
    if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === "P2002") {
      return res.status(409).json({ message: "Cette adresse e-mail est déjà utilisée." });
    }
    console.error(erreur);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// POST /api/auth/connexion : vérifie l'e-mail et le mot de passe, puis renvoie un jeton
router.post("/connexion", async (req, res) => {
  const { email, motDePasse } = req.body;
  if (typeof email !== "string" || typeof motDePasse !== "string") {
    return res.status(400).json({ message: "E-mail et mot de passe obligatoires." });
  }

  // Le même message dans les deux cas : on ne dit pas si l'e-mail existe
  const messageRefus = "E-mail ou mot de passe incorrect.";

  try {
    const u = await utilisateurs.trouverParEmail(email.trim().toLowerCase());
    if (!u) return res.status(401).json({ message: messageRefus });

    // bcrypt compare le mot de passe tapé avec celui qui est haché dans la base
    const motDePasseCorrect = await bcrypt.compare(motDePasse, u.motDePasseHash);
    if (!motDePasseCorrect) return res.status(401).json({ message: messageRefus });

    const token = creerJeton({ id: u.id, role: u.role });
    const utilisateur = { id: u.id, nom: u.nom, prenom: u.prenom, email: u.email, role: u.role };
    res.json({ token, utilisateur });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/auth/moi : profil de l'utilisateur connecté (route protégée)
router.get("/moi", authentifier, async (_req, res) => {
  const { id } = res.locals.utilisateur as JetonContenu;
  const profil = await utilisateurs.trouverProfil(id);
  if (!profil) return res.status(404).json({ message: "Utilisateur introuvable." });
  res.json(profil);
});

export default router;
