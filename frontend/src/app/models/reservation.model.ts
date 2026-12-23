// Forme d'une réservation, telle que l'API la renvoie (avec le poste et le nom du client)
export type StatutReservation = 'CONFIRMEE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';

export interface Reservation {
  id: number;
  clientId: number;
  posteId: number;
  dateDebut: string; // les dates arrivent en texte au format ISO (ex. "2026-12-24T14:00:00.000Z")
  dateFin: string;
  statut: StatutReservation;
  createdAt: string;
  poste: { numero: number; type: string; tarifHoraire: string };
  client: { utilisateur: { nom: string; prenom: string } };
}

// DTO : forme des données envoyées à l'API pour réserver
// (clientId n'est utile que pour le personnel : un client réserve toujours pour lui-même)
export interface ReservationCreateDto {
  posteId: number;
  dateDebut: string;
  dateFin: string;
  clientId?: number;
}

// Libellés affichés pour chaque statut
export const LIBELLES_STATUTS: Record<StatutReservation, string> = {
  CONFIRMEE: 'Confirmée',
  EN_COURS: 'En cours',
  TERMINEE: 'Terminée',
  ANNULEE: 'Annulée',
};
