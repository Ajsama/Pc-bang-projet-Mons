// Intercepteur : passe sur toutes les requêtes envoyées à l'API pour y ajouter le jeton
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (requete, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  // Pas connecté : on laisse passer la requête sans la changer
  if (!token) return next(requete);

  // Connecté : on ajoute l'en-tête « Authorization: Bearer <jeton> »
  const requeteAvecJeton = requete.clone({ setHeaders: { Authorization: 'Bearer ' + token } });

  return next(requeteAvecJeton).pipe(
    catchError((erreur: HttpErrorResponse) => {
      // 401 : le jeton n'est plus valable, on déconnecte
      if (erreur.status === 401) auth.deconnexion();
      return throwError(() => erreur); // on renvoie l'erreur au composant
    }),
  );
};
