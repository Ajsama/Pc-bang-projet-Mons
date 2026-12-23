// Routes des réservations : on vérifie les données et les droits, puis on appelle le repository
import { Router, Response } from "express";
import { Prisma } from "../generated/prisma/client";
import { ReservationRepository } from "../repositories/reservationRepository";
import { PosteRepository } from "../repositories/posteRepository";
import { ClientRepository } from "../repositories/clientRepository";
import { JetonContenu } from "../middlewares/auth";

const router = Router();
const repo = new ReservationRepository();
const posteRepo = new PosteRepository();
const clientRepo = new ClientRepository();

const DUREE_MAX = 8; // en heures

// Transforme le texte reçu (ex. "2026-12-24T14:00:00.000Z") en date, ou null si ce n'est pas une date
function lireDate(valeur: unknown): Date | null {
  if (typeof valeur !== "string") return null;
  const date = new Date(valeur);
  if (isNaN(date.getTime())) return null;
  return date;
}

// Vérifie le créneau : renvoie un message d'erreur, ou null si c'est bon
function verifierCreneau(debut: Date | null, fin: Date | null): string | null {
  if (!debut || !fin) return "Les dates de début et de fin sont obligatoires.";
  if (fin <= debut) return "La fin doit être après le début.";
  if (debut < new Date()) return "On ne peut pas réserver dans le passé.";

  const dureeEnHeures = (fin.getTime() - debut.getTime()) / (1000 * 60 * 60);
  if (dureeEnHeures > DUREE_MAX) return "Une réservation dure au maximum " + DUREE_MAX + " heures.";

  return null;
}

function lireId(param: unknown): number | null {
  const id = Number(param);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function estPersonnel(utilisateur: JetonContenu) {
  return utilisateur.role === "EMPLOYE" || utilisateur.role === "ADMIN";
}

function gererErreur(erreur: unknown, res: Response) {
  if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === "P2025") {
    return res.status(404).json({ message: "Réservation introuvable." });
  }
  console.error(erreur);
  res.status(500).json({ message: "Erreur serveur." });
}

// GET /api/reservations/postes-libres?debut=...&fin=... : les postes qu'on peut réserver sur ce créneau
router.get("/postes-libres", async (req, res) => {
  const debut = lireDate(req.query.debut);
  const fin = lireDate(req.query.fin);
  const message = verifierCreneau(debut, fin);
  if (message) return res.status(400).json({ message });

  try {
    res.json(await repo.getPostesLibres(debut!, fin!));
  } catch (erreur) {
    gererErreur(erreur, res);
  }
});

// GET /api/reservations : un client voit seulement les siennes, le personnel voit tout
router.get("/", async (_req, res) => {
  const utilisateur = res.locals.utilisateur as JetonContenu;
  try {
    if (estPersonnel(utilisateur)) {
      res.json(await repo.getReservations());
    } else {
      res.json(await repo.getReservations(utilisateur.id));
    }
  } catch (erreur) {
    gererErreur(erreur, res);
  }
});

// POST /api/reservations : réserver un poste
router.post("/", async (req, res) => {
  const utilisateur = res.locals.utilisateur as JetonContenu;

  // 1) On vérifie le créneau et le poste
  const debut = lireDate(req.body.dateDebut);
  const fin = lireDate(req.body.dateFin);
  const message = verifierCreneau(debut, fin);
  if (message) return res.status(400).json({ message });

  const posteId = lireId(req.body.posteId);
  if (posteId === null) return res.status(400).json({ message: "Poste invalide." });

  // 2) Pour qui on réserve ?
  // Un client réserve pour lui-même : on prend son id dans le jeton (pas dans le formulaire, sinon il pourrait tricher).
  // Le personnel réserve pour un client choisi dans la liste.
  let clientId: number | null;
  if (estPersonnel(utilisateur)) {
    clientId = lireId(req.body.clientId);
  } else {
    clientId = utilisateur.id;
  }
  if (clientId === null) return res.status(400).json({ message: "Client invalide." });

  try {
    // 3) Règles de gestion
    const poste = await posteRepo.getPosteById(posteId);
    if (!poste) return res.status(404).json({ message: "Poste introuvable." });
    if (poste.statut === "MAINTENANCE" || poste.statut === "HORS_SERVICE") {
      return res.status(409).json({ message: "Ce poste n'est pas disponible à la réservation." });
    }

    const client = await clientRepo.getClientById(clientId);
    if (!client) return res.status(404).json({ message: "Client introuvable." });

    if (await repo.posteDejaReserve(posteId, debut!, fin!)) {
      return res.status(409).json({ message: "Ce poste est déjà réservé sur ce créneau." });
    }
    if (await repo.clientDejaReserve(clientId, debut!, fin!)) {
      return res.status(409).json({ message: "Ce client a déjà une réservation sur ce créneau." });
    }

    // 4) Tout est bon : on enregistre
    const reservation = await repo.addReservation({ clientId, posteId, dateDebut: debut!, dateFin: fin! });
    res.status(201).json(reservation);
  } catch (erreur) {
    gererErreur(erreur, res);
  }
});

// PATCH /api/reservations/:id/annuler : annuler une réservation qui n'a pas encore commencé
router.patch("/:id/annuler", async (req, res) => {
  const utilisateur = res.locals.utilisateur as JetonContenu;
  const id = lireId(req.params.id);
  if (id === null) return res.status(400).json({ message: "Identifiant invalide." });

  try {
    const reservation = await repo.getReservationById(id);
    if (!reservation) return res.status(404).json({ message: "Réservation introuvable." });

    // Un client peut annuler seulement SES réservations (on vérifie côté serveur)
    if (!estPersonnel(utilisateur) && reservation.clientId !== utilisateur.id) {
      return res.status(403).json({ message: "Cette réservation ne vous appartient pas." });
    }
    if (reservation.statut !== "CONFIRMEE") {
      return res.status(409).json({ message: "Seule une réservation confirmée peut être annulée." });
    }

    res.json(await repo.annulerReservation(id));
  } catch (erreur) {
    gererErreur(erreur, res);
  }
});

export default router;
