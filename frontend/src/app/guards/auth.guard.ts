// Guards : décident si une page peut s'ouvrir, sinon on envoie l'utilisateur ailleurs
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Page réservée aux utilisateurs connectés
export const authGuard: CanActivateFn = () => {
  if (inject(AuthService).estConnecte()) return true;
  return inject(Router).createUrlTree(['/connexion']);
};

// Page réservée au personnel (employé ou administrateur)
export const personnelGuard: CanActivateFn = () => {
  if (inject(AuthService).estPersonnel()) return true;
  return inject(Router).createUrlTree(['/postes']);
};

// Connexion et inscription : inutiles si on est déjà connecté
export const visiteurGuard: CanActivateFn = () => {
  if (!inject(AuthService).estConnecte()) return true;
  return inject(Router).createUrlTree(['/postes']);
};
