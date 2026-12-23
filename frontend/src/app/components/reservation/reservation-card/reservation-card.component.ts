// Carte d'une réservation (composant enfant) : affiche un créneau et prévient le parent si on annule
import { Component, computed, input, output } from '@angular/core';
import { LIBELLES_STATUTS, Reservation } from '../../../models/reservation.model';

@Component({
  selector: 'app-reservation-card',
  templateUrl: './reservation-card.component.html',
  styleUrl: './reservation-card.component.css',
})
export class ReservationCardComponent {
  // parent → enfant
  reservation = input.required<Reservation>();
  afficherClient = input(false); // le personnel voit le nom du client

  // enfant → parent, avec l'id de la réservation
  annuler = output<number>();

  libelleStatut = computed(() => LIBELLES_STATUTS[this.reservation().statut]);

  // Le jour, ex. « jeu. 24/12 »
  jour = computed(() =>
    new Date(this.reservation().dateDebut).toLocaleDateString('fr-BE', { weekday: 'short', day: '2-digit', month: '2-digit' }),
  );

  // Les heures, ex. « 14:00 → 17:00 »
  horaire = computed(() => this.heure(this.reservation().dateDebut) + ' → ' + this.heure(this.reservation().dateFin));

  // Durée en heures (la différence entre 2 dates est en millisecondes)
  duree = computed(() => {
    const debut = new Date(this.reservation().dateDebut).getTime();
    const fin = new Date(this.reservation().dateFin).getTime();
    return (fin - debut) / (60 * 60 * 1000);
  });

  // Prix estimé = tarif horaire du poste x durée
  prix = computed(() => (Number(this.reservation().poste.tarifHoraire) * this.duree()).toFixed(2));

  // On peut annuler seulement une réservation confirmée qui n'est pas encore passée
  annulable = computed(
    () => this.reservation().statut === 'CONFIRMEE' && new Date(this.reservation().dateFin) > new Date(),
  );

  private heure(date: string) {
    return new Date(date).toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' });
  }
}
