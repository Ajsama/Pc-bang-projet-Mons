// Formulaire de réservation : choisir un créneau, voir les postes libres, puis réserver
import { Component, OnInit, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReservationService } from '../../../services/reservation.service';
import { ClientService } from '../../../services/client.service';
import { AuthService } from '../../../services/auth.service';
import { Poste } from '../../../models/poste.model';
import { Client } from '../../../models/client.model';
import { Reservation } from '../../../models/reservation.model';
import { formaterPrix } from '../../../utils/prix';

@Component({
  selector: 'app-reservation-form',
  imports: [ReactiveFormsModule],
  templateUrl: './reservation-form.component.html',
  styleUrl: './reservation-form.component.css',
})
export class ReservationFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private reservationService = inject(ReservationService);
  private clientService = inject(ClientService);
  auth = inject(AuthService);

  // Événements envoyés au parent (la liste)
  sauvegarde = output<Reservation>();
  annuler = output<void>();

  // Date du jour au format AAAA-MM-JJ : on ne peut pas choisir un jour passé
  aujourdhui = this.versTexteDate(new Date());
  durees = [1, 2, 3, 4, 5, 6, 7, 8];

  postesLibres = signal<Poste[] | null>(null); // null = pas encore cherché
  posteChoisi = signal<Poste | null>(null);
  clients = signal<Client[]>([]);
  erreur = signal('');

  form = this.fb.nonNullable.group({
    date: [this.aujourdhui, Validators.required],
    heure: ['18:00', Validators.required],
    duree: [2, Validators.required],
    clientId: [0], // utilisé seulement par le personnel
  });

  // Se lance quand le formulaire s'ouvre
  async ngOnInit() {
    // Le personnel réserve pour un client : on charge la liste des clients
    if (this.auth.estPersonnel()) {
      this.clients.set(await this.clientService.getClients());
    }
  }

  // Si on change le jour, l'heure ou la durée, la liste des postes libres n'est plus bonne : on la vide
  reinitialiserPostes() {
    this.postesLibres.set(null);
    this.posteChoisi.set(null);
  }

  // Calcule le début et la fin du créneau, au format attendu par l'API (ex. "2026-12-24T13:00:00.000Z")
  private creneau() {
    const valeurs = this.form.getRawValue();
    const debut = new Date(valeurs.date + 'T' + valeurs.heure); // heure de Belgique
    const fin = new Date(debut.getTime() + valeurs.duree * 60 * 60 * 1000); // + la durée en millisecondes
    return { debut: debut.toISOString(), fin: fin.toISOString() };
  }

  // Bouton « Voir les postes libres »
  async chercherPostes() {
    this.erreur.set('');
    try {
      const { debut, fin } = this.creneau();
      this.postesLibres.set(await this.reservationService.getPostesLibres(debut, fin));
    } catch (e: any) {
      this.erreur.set(e.error?.message ?? 'Impossible de charger les postes libres.');
    }
  }

  // Prix estimé = tarif horaire x durée choisie
  prixEstime(poste: Poste) {
    return formaterPrix(Number(poste.tarifHoraire) * this.form.controls.duree.value);
  }

  // Bouton « Réserver » : envoie la réservation à l'API
  async onSubmit() {
    const poste = this.posteChoisi();
    if (this.form.invalid || !poste) return;
    if (this.auth.estPersonnel() && !this.form.controls.clientId.value) {
      this.erreur.set('Choisissez le client.');
      return;
    }

    const { debut, fin } = this.creneau();
    try {
      const reservation = await this.reservationService.addReservation({
        posteId: poste.id,
        dateDebut: debut,
        dateFin: fin,
        clientId: this.auth.estPersonnel() ? this.form.controls.clientId.value : undefined,
      });
      this.sauvegarde.emit(reservation); // enfant → parent
    } catch (e: any) {
      // Message renvoyé par l'API (ex. « Ce poste est déjà réservé sur ce créneau. »)
      this.erreur.set(e.error?.message ?? 'Erreur lors de la réservation.');
    }
  }

  // Transforme une date en texte "AAAA-MM-JJ" (le format du champ date)
  private versTexteDate(date: Date) {
    const mois = String(date.getMonth() + 1).padStart(2, '0'); // les mois commencent à 0 en JavaScript
    const jour = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + mois + '-' + jour;
  }
}
