// Intercepteur : ajoute automatiquement le jeton à CHAQUE requête envoyée à l'API
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  // On copie la requête en ajoutant l'en-tête « Authorization: Bearer <jeton> »
  const requete = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(requete).pipe(
    catchError((erreur: HttpErrorResponse) => {
      // Jeton expiré ou invalide : on déconnecte l'utilisateur
      if (erreur.status === 401 && token) auth.deconnexion();
      return throwError(() => erreur);
    }),
  );
};
