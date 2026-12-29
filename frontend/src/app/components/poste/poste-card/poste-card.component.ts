// Carte d'un poste (composant enfant) : affiche un poste et prévient le parent quand on clique
import { Component, computed, input, output } from '@angular/core';
import { LIBELLES_POSTE, Poste } from '../../../models/poste.model';
import { formaterPrix } from '../../../utils/prix';

@Component({
  selector: 'app-poste-card',
  templateUrl: './poste-card.component.html',
  styleUrl: './poste-card.component.css',
})
export class PosteCardComponent {
  // input : donnée reçue du parent (parent → enfant)
  poste = input.required<Poste>();
  peutModifier = input(false); // employé ou administrateur
  peutSupprimer = input(false); // administrateur uniquement

  // output : événements envoyés au parent (enfant → parent), avec l'id du poste
  edit = output<number>();
  delete = output<number>();

  // Texte affiché pour le statut (ex. HORS_SERVICE → « Hors service »)
  libelleStatut = computed(() => LIBELLES_POSTE[this.poste().statut]);

  // Tarif d'une heure (ex. « 3,50 € »)
  prix = computed(() => formaterPrix(Number(this.poste().tarifHoraire)));
}
