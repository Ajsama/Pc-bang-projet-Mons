// Repository des réservations : c'est ici qu'on parle à la base de données (avec Prisma)
import { prisma } from "../lib/prisma";

// DTO = les données qu'on reçoit pour créer une réservation
export interface ReservationCreateDto {
  clientId: number;
  posteId: number;
  dateDebut: Date;
  dateFin: Date;
}

// Avec chaque réservation, on renvoie aussi le poste et le nom du client (pas le mot de passe !)
const AVEC_DETAILS = {
  poste: { select: { numero: true, type: true, tarifHoraire: true } },
  client: { select: { utilisateur: { select: { nom: true, prenom: true } } } },
};

// Filtre pour trouver les réservations qui « tombent » sur un créneau.
// Deux créneaux se chevauchent si le premier commence avant la fin du deuxième
// ET se termine après le début du deuxième.
// On ne compte que les réservations confirmées ou en cours (une réservation annulée ne bloque rien).
function surLeCreneau(debut: Date, fin: Date) {
  return {
    statut: { in: ["CONFIRMEE" as const, "EN_COURS" as const] },
    dateDebut: { lt: fin },
    dateFin: { gt: debut },
  };
}

export class ReservationRepository {
  private db = prisma;

  // Toutes les réservations (pour le personnel) ou seulement celles d'un client
  async getReservations(clientId?: number) {
    return this.db.reservation.findMany({
      where: clientId ? { clientId: clientId } : {},
      include: AVEC_DETAILS,
      orderBy: { dateDebut: "asc" },
    });
  }

  async getReservationById(id: number) {
    return this.db.reservation.findUnique({ where: { id } });
  }

  // Les postes qu'on peut réserver sur un créneau :
  // pas en maintenance / hors service, et sans aucune réservation sur ce créneau
  async getPostesLibres(debut: Date, fin: Date) {
    return this.db.poste.findMany({
      where: {
        statut: { in: ["DISPONIBLE", "OCCUPE"] },
        reservations: { none: surLeCreneau(debut, fin) },
      },
      orderBy: { numero: "asc" },
    });
  }

  // Est-ce que ce poste est déjà réservé sur ce créneau ?
  async posteDejaReserve(posteId: number, debut: Date, fin: Date) {
    const nombre = await this.db.reservation.count({
      where: { posteId: posteId, ...surLeCreneau(debut, fin) },
    });
    return nombre > 0;
  }

  // Est-ce que ce client a déjà une réservation sur ce créneau ? (il ne peut pas être sur 2 PC en même temps)
  async clientDejaReserve(clientId: number, debut: Date, fin: Date) {
    const nombre = await this.db.reservation.count({
      where: { clientId: clientId, ...surLeCreneau(debut, fin) },
    });
    return nombre > 0;
  }

  // INSERT INTO reservation (...) VALUES (...)
  async addReservation(dto: ReservationCreateDto) {
    return this.db.reservation.create({ data: dto, include: AVEC_DETAILS });
  }

  // Annuler = on change juste le statut, on garde la ligne pour l'historique
  async annulerReservation(id: number) {
    return this.db.reservation.update({
      where: { id },
      data: { statut: "ANNULEE" },
      include: AVEC_DETAILS,
    });
  }
}
