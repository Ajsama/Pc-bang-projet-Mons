import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { LIBELLES_ROLES } from './models/auth.model';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  auth = inject(AuthService);

  // Libellé du rôle affiché dans la barre du haut (ex. « Administrateur »)
  libelleRole = computed(() => {
    const role = this.auth.utilisateur()?.role;
    return role ? LIBELLES_ROLES[role] : '';
  });
}
