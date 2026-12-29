// Page de connexion
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-connexion',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './connexion.component.html',
  styleUrl: './connexion.component.css',
})
export class ConnexionComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  erreur = signal('');
  enCours = signal(false);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required],
  });

  // Bouton « Se connecter »
  async onSubmit() {
    if (this.form.invalid) return;
    this.enCours.set(true); // désactive le bouton pendant l'envoi
    const { email, motDePasse } = this.form.getRawValue();
    try {
      await this.auth.connexion(email, motDePasse);
      this.router.navigate(['/postes']);
    } catch (e: any) {
      // Message renvoyé par l'API
      this.erreur.set(e.error?.message ?? 'Connexion impossible.');
    } finally {
      this.enCours.set(false);
    }
  }
}
