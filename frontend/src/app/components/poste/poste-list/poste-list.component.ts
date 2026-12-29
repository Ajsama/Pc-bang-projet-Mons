// Liste des postes (composant parent) : le « plan de salle »
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { PosteService } from '../../../services/poste.service';
import { AuthService } from '../../../services/auth.service';
import { Poste, STATUTS } from '../../../models/poste.model';
import { PosteCardComponent } from '../poste-card/poste-card.component';
import { PosteFormComponent } from '../poste-form/poste-form.component';

@Component({
  selector: 'app-poste-list',
  imports: [PosteCardComponent, PosteFormComponent],
  templateUrl: './poste-list.component.html',
  styleUrl: './poste-list.component.css',
})
export class PosteListComponent implements OnInit {
  private posteService = inject(PosteService);
  auth = inject(AuthService); // pour afficher les boutons selon le rôle

  // Signals : variables réactives, l'affichage se met à jour quand elles changent
  postes = signal<Poste[]>([]);
  posteSelectionne = signal<Poste | null>(null);
  afficherFormulaire = signal(false);
  erreur = signal('');

  // Signals calculés : se recalculent tout seuls quand la liste change
  nombrePostes = computed(() => this.postes().length);
  // Nombre de postes pour chaque statut (disponible, occupé…)
  compteurs = computed(() =>
    STATUTS.map((statut) => {
      const postesDuStatut = this.postes().filter((p) => p.statut === statut.valeur);
      return { valeur: statut.valeur, libelle: statut.libelle, total: postesDuStatut.length };
    }),
  );

  // Se lance quand la page s'ouvre
  ngOnInit() {
    this.chargerPostes();
  }

  // Demande la liste des postes à l'API
  async chargerPostes() {
    try {
      this.postes.set(await this.posteService.getPostes());
      this.erreur.set('');
    } catch {
      this.erreur.set("Impossible de joindre l'API. Le back-end est-il démarré ?");
    }
  }

  // Bouton « + Ajouter un poste »
  ouvrirFormulaire() {
    this.posteSelectionne.set(null); // null = pas de modif → création
    this.afficherFormulaire.set(true);
  }

  // Bouton « Modifier » d'une carte
  async modifierPoste(id: number) {
    const poste = await this.posteService.getPosteById(id); // on relit le poste à jour en base
    this.posteSelectionne.set(poste); // ≠ null → mode modification
    this.afficherFormulaire.set(true);
  }

  // Bouton « Supprimer » d'une carte
  async supprimerPoste(id: number) {
    if (!confirm('Supprimer ce poste ?')) return; // on demande une confirmation
    try {
      await this.posteService.deletePoste(id);
      // On enlève le poste de la liste sans tout recharger
      this.postes.set(this.postes().filter((p) => p.id !== id));
    } catch (e: any) {
      // Message de l'API (ex. le poste a encore des réservations)
      this.erreur.set(e.error?.message ?? 'Impossible de supprimer ce poste.');
    }
  }

  // Le formulaire a enregistré : on recharge la liste et on ferme
  onSauvegarde() {
    this.chargerPostes();
    this.fermerFormulaire();
  }

  // Ferme la fenêtre du formulaire
  fermerFormulaire() {
    this.afficherFormulaire.set(false);
    this.posteSelectionne.set(null);
  }
}
