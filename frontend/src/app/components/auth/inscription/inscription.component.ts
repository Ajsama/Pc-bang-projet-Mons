// Page d'inscription : un nouveau client crée son compte
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-inscription',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './inscription.component.html',
  styleUrl: '../connexion/connexion.component.css', // même mise en page que la connexion
})
export class InscriptionComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  erreur = signal('');
  enCours = signal(false);

  form = this.fb.nonNullable.group({
    prenom: ['', [Validators.required, Validators.maxLength(50)]],
    nom: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email]],
    telephone: [''],
    motDePasse: ['', [Validators.required, Validators.minLength(8)]],
    confirmation: ['', Validators.required],
  });

  async onSubmit() {
    if (this.form.invalid) return;
    const { confirmation, telephone, ...valeurs } = this.form.getRawValue();

    if (valeurs.motDePasse !== confirmation) {
      this.erreur.set('Les deux mots de passe ne correspondent pas.');
      return;
    }

    this.enCours.set(true);
    try {
      await this.auth.inscription({ ...valeurs, telephone: telephone || null });
      this.router.navigate(['/postes']);
    } catch (e: any) {
      // Message renvoyé par l'API (ex. mot de passe trop faible, e-mail déjà utilisé)
      this.erreur.set(e.error?.message ?? 'Inscription impossible.');
    } finally {
      this.enCours.set(false);
    }
  }
}
