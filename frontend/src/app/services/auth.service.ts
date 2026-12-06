// Service d'authentification : connexion, inscription, déconnexion et utilisateur connecté
import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthReponse, InscriptionDto, UtilisateurConnecte } from '../models/auth.model';

// Clé sous laquelle la session est gardée dans le navigateur (pour rester connecté après un rafraîchissement)
const CLE_SESSION = 'pcbang_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = 'http://localhost:3000/api/auth';

  // Utilisateur connecté (null si personne n'est connecté)
  utilisateur = signal<UtilisateurConnecte | null>(this.lireSession()?.utilisateur ?? null);

  // Signals calculés utilisés partout dans l'interface
  estConnecte = computed(() => this.utilisateur() !== null);
  estPersonnel = computed(() => ['EMPLOYE', 'ADMIN'].includes(this.utilisateur()?.role ?? ''));
  estAdmin = computed(() => this.utilisateur()?.role === 'ADMIN');

  async connexion(email: string, motDePasse: string) {
    const reponse = await firstValueFrom(
      this.http.post<AuthReponse>(`${this.apiUrl}/connexion`, { email, motDePasse }),
    );
    this.enregistrerSession(reponse);
  }

  async inscription(dto: InscriptionDto) {
    const reponse = await firstValueFrom(this.http.post<AuthReponse>(`${this.apiUrl}/inscription`, dto));
    this.enregistrerSession(reponse);
  }

  deconnexion() {
    localStorage.removeItem(CLE_SESSION);
    this.utilisateur.set(null);
    this.router.navigate(['/connexion']);
  }

  // Jeton à joindre aux requêtes (utilisé par l'intercepteur)
  getToken(): string | null {
    return this.lireSession()?.token ?? null;
  }

  private enregistrerSession(reponse: AuthReponse) {
    localStorage.setItem(CLE_SESSION, JSON.stringify(reponse));
    this.utilisateur.set(reponse.utilisateur);
  }

  private lireSession(): AuthReponse | null {
    try {
      return JSON.parse(localStorage.getItem(CLE_SESSION) ?? 'null');
    } catch {
      return null;
    }
  }
}
