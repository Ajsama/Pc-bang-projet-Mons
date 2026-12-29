// Routes des clients : elles reçoivent la demande, vérifient les données et appellent le repository
import { Router, Response } from "express";
import { Prisma } from "../generated/prisma/client";
import { ClientRepository } from "../repositories/clientRepository";
import { lireId, nettoyerClient, verifierClient } from "../utils/validation";

const router = Router();
const repo = new ClientRepository();

// Transforme une erreur de la base de données en message clair pour l'utilisateur
function gererErreur(erreur: unknown, res: Response) {
  if (erreur instanceof Prisma.PrismaClientKnownRequestError) {
    // P2002 : valeur déjà utilisée (contrainte unique)
    if (erreur.code === "P2002") return res.status(409).json({ message: "Cette adresse e-mail est déjà utilisée." });
    // P2025 : la ligne n'existe pas
    if (erreur.code === "P2025") return res.status(404).json({ message: "Client introuvable." });
  }
  console.error(erreur);
  res.status(500).json({ message: "Erreur serveur." });
}

// GET /api/clients : liste de tous les clients
router.get("/", async (_req, res) => {
  try {
    res.json(await repo.getClients());
  } catch (erreur) {
    gererErreur(erreur, res);
  }
});

// GET /api/clients/:id : un client précis
router.get("/:id", async (req, res) => {
  const id = lireId(req.params.id);
  if (id === null) return res.status(400).json({ message: "Identifiant invalide." });
  try {
    const client = await repo.getClientById(id);
    if (!client) return res.status(404).json({ message: "Client introuvable." });
    res.json(client);
  } catch (erreur) {
    gererErreur(erreur, res);
  }
});

// POST /api/clients : ajouter un client
router.post("/", async (req, res) => {
  const message = verifierClient(req.body);
  if (message) return res.status(400).json({ message });
  try {
    const client = await repo.addClient(nettoyerClient(req.body));
    res.status(201).json(client);
  } catch (erreur) {
    gererErreur(erreur, res);
  }
});

// PUT /api/clients/:id : modifier un client
router.put("/:id", async (req, res) => {
  const id = lireId(req.params.id);
  if (id === null) return res.status(400).json({ message: "Identifiant invalide." });
  const message = verifierClient(req.body);
  if (message) return res.status(400).json({ message });
  try {
    res.json(await repo.updateClient(id, nettoyerClient(req.body)));
  } catch (erreur) {
    gererErreur(erreur, res);
  }
});

// DELETE /api/clients/:id : supprimer un client. 204 = réussi, rien à renvoyer
router.delete("/:id", async (req, res) => {
  const id = lireId(req.params.id);
  if (id === null) return res.status(400).json({ message: "Identifiant invalide." });
  try {
    await repo.deleteClient(id);
    res.status(204).send();
  } catch (erreur) {
    gererErreur(erreur, res);
  }
});

export default router;
