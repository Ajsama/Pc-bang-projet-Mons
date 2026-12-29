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

// Filtre : les réservations qui tombent sur un créneau (elles commencent avant la fin et finissent après le début).
// Une réservation annulée ou terminée ne bloque pas le poste.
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

  // Une seule réservation, ou null si elle n'existe pas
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

  // Réserve un poste. Renvoie la réservation créée, ou un message d'erreur.
  // Si deux personnes réservent en même temps, la deuxième attend grâce au verrou (FOR UPDATE).
  async addReservation(dto: ReservationCreateDto) {
    return this.db.$transaction(async (tx) => {
      // 1) On verrouille le poste et le client
      await tx.$queryRaw`SELECT id FROM poste WHERE id = ${dto.posteId} FOR UPDATE`;
      await tx.$queryRaw`SELECT id_utilisateur FROM client WHERE id_utilisateur = ${dto.clientId} FOR UPDATE`;

      // 2) Le poste est-il déjà réservé sur ce créneau ?
      const reservationsPoste = await tx.reservation.count({
        where: { posteId: dto.posteId, ...surLeCreneau(dto.dateDebut, dto.dateFin) },
      });
      if (reservationsPoste > 0) {
        return { reservation: null, erreur: "Ce poste est déjà réservé sur ce créneau." };
      }

      // 3) Le client a-t-il déjà un autre poste au même moment ?
      const reservationsClient = await tx.reservation.count({
        where: { clientId: dto.clientId, ...surLeCreneau(dto.dateDebut, dto.dateFin) },
      });
      if (reservationsClient > 0) {
        return { reservation: null, erreur: "Ce client a déjà une réservation sur ce créneau." };
      }

      // 4) Tout est libre : on enregistre
      const reservation = await tx.reservation.create({ data: dto, include: AVEC_DETAILS });
      return { reservation: reservation, erreur: null };
    });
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
