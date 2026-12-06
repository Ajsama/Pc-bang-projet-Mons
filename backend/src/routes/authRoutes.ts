// Routes d'authentification : inscription, connexion et profil de l'utilisateur connecté
import { Router } from "express";
import bcrypt from "bcryptjs";
import { Prisma } from "../generated/prisma/client";
import { ClientRepository } from "../repositories/clientRepository";
import { UtilisateurRepository } from "../repositories/utilisateurRepository";
import { authentifier, creerJeton, JetonContenu } from "../middlewares/auth";
import { nettoyer, verifierClient, verifierMotDePasse } from "../utils/validation";

const router = Router();
const clients = new ClientRepository();
const utilisateurs = new UtilisateurRepository();

// POST /api/auth/inscription : un nouveau client crée son compte
router.post("/inscription", async (req, res) => {
  const message = verifierClient(req.body) ?? verifierMotDePasse(req.body.motDePasse);
  if (message) return res.status(400).json({ message });

  try {
    const { nom, prenom, email, telephone } = nettoyer(req.body);
    const client = await clients.addClient({ nom: nom!, prenom: prenom!, email: email!, telephone }, req.body.motDePasse);

    const utilisateur = { id: client.id, nom: client.nom, prenom: client.prenom, email: client.email, role: "CLIENT" as const };
    res.status(201).json({ token: creerJeton({ id: client.id, role: "CLIENT" }), utilisateur });
  } catch (erreur) {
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

  try {
    const u = await utilisateurs.trouverParEmail(email.trim().toLowerCase());
    // bcrypt.compare compare le mot de passe saisi avec le hash stocké en base
    const correct = u !== null && (await bcrypt.compare(motDePasse, u.motDePasseHash));

    // Même message dans les deux cas : on ne révèle pas si l'e-mail existe
    if (!u || !correct) return res.status(401).json({ message: "E-mail ou mot de passe incorrect." });

    const utilisateur = { id: u.id, nom: u.nom, prenom: u.prenom, email: u.email, role: u.role };
    res.json({ token: creerJeton({ id: u.id, role: u.role }), utilisateur });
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
