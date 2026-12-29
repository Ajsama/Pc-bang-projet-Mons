// Liste des pages : quelle adresse ouvre quel composant, et qui y a droit
import { Routes } from '@angular/router';
import { PosteListComponent } from './components/poste/poste-list/poste-list.component';
import { ClientListComponent } from './components/client/client-list/client-list.component';
import { ReservationListComponent } from './components/reservation/reservation-list/reservation-list.component';
import { ConnexionComponent } from './components/auth/connexion/connexion.component';
import { InscriptionComponent } from './components/auth/inscription/inscription.component';
import { authGuard, personnelGuard, visiteurGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'postes', pathMatch: 'full' },

  // Pages publiques
  { path: 'connexion', component: ConnexionComponent, canActivate: [visiteurGuard] },
  { path: 'inscription', component: InscriptionComponent, canActivate: [visiteurGuard] },

  // Pages protégées : il faut être connecté (et faire partie du personnel pour les clients)
  { path: 'postes', component: PosteListComponent, canActivate: [authGuard] },
  { path: 'clients', component: ClientListComponent, canActivate: [authGuard, personnelGuard] },
  { path: 'reservations', component: ReservationListComponent, canActivate: [authGuard] },

  { path: '**', redirectTo: 'postes' },
];
