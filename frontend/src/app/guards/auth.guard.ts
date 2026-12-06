// Guards : décident si une page peut être ouverte, selon la connexion et le rôle
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Page réservée aux utilisateurs connectés
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estConnecte() || inject(Router).createUrlTree(['/connexion']);
};

// Page réservée au personnel (employé ou administrateur)
export const personnelGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estPersonnel() || inject(Router).createUrlTree(['/postes']);
};

// Pages de connexion / inscription : inutiles si on est déjà connecté
export const visiteurGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return !auth.estConnecte() || inject(Router).createUrlTree(['/postes']);
};
