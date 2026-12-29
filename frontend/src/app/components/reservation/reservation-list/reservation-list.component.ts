// Liste des réservations (composant parent)
// - un client voit SES réservations ; le personnel voit celles de tous les clients
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ReservationService } from '../../../services/reservation.service';
import { AuthService } from '../../../services/auth.service';
import { Reservation } from '../../../models/reservation.model';
import { ReservationCardComponent } from '../reservation-card/reservation-card.component';
import { ReservationFormComponent } from '../reservation-form/reservation-form.component';

@Component({
  selector: 'app-reservation-list',
  imports: [ReservationCardComponent, ReservationFormComponent],
  templateUrl: './reservation-list.component.html',
  styleUrl: './reservation-list.component.css',
})
export class ReservationListComponent implements OnInit {
  private reservationService = inject(ReservationService);
  auth = inject(AuthService);

  reservations = signal<Reservation[]>([]);
  afficherFormulaire = signal(false);
  erreur = signal('');

  // À venir : confirmées ou en cours, pas encore terminées
  aVenir = computed(() =>
    this.reservations().filter((r) => {
      const active = r.statut === 'CONFIRMEE' || r.statut === 'EN_COURS';
      const pasEncorePassee = new Date(r.dateFin) > new Date();
      return active && pasEncorePassee;
    }),
  );
  // Historique : tout le reste, du plus récent au plus ancien
  historique = computed(() =>
    this.reservations()
      .filter((r) => !this.aVenir().includes(r))
      .reverse(),
  );

  // Se lance quand la page s'ouvre
  ngOnInit() {
    this.chargerReservations();
  }

  // Demande la liste des réservations à l'API
  async chargerReservations() {
    try {
      this.reservations.set(await this.reservationService.getReservations());
      this.erreur.set('');
    } catch {
      this.erreur.set("Impossible de joindre l'API. Le back-end est-il démarré ?");
    }
  }

  // Bouton « Annuler » d'une carte
  async annulerReservation(id: number) {
    if (!confirm('Annuler cette réservation ?')) return;
    try {
      const annulee = await this.reservationService.annulerReservation(id);
      // On remplace la réservation dans la liste par sa version annulée
      this.reservations.set(this.reservations().map((r) => (r.id === id ? annulee : r)));
    } catch (e: any) {
      this.erreur.set(e.error?.message ?? "Impossible d'annuler cette réservation.");
    }
  }

  // Le formulaire a enregistré : on recharge la liste et on ferme
  onSauvegarde() {
    this.chargerReservations();
    this.afficherFormulaire.set(false);
  }
}
