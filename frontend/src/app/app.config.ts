// Réglages généraux d'Angular : les pages (routes) et les appels à l'API
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // HttpClient pour appeler l'API, avec l'intercepteur qui ajoute le jeton de connexion
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
