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
  utilisateur = signal<UtilisateurConnecte | null>(this.lireUtilisateur());

  // Signals calculés, utilisés partout dans l'interface
  estConnecte = computed(() => this.utilisateur() !== null);
  estAdmin = computed(() => this.utilisateur()?.role === 'ADMIN');
  estPersonnel = computed(() => this.estAdmin() || this.utilisateur()?.role === 'EMPLOYE');

  // Envoie l'e-mail et le mot de passe à l'API, puis garde la session
  async connexion(email: string, motDePasse: string) {
    const reponse = await firstValueFrom(
      this.http.post<AuthReponse>(`${this.apiUrl}/connexion`, { email, motDePasse }),
    );
    this.enregistrerSession(reponse);
  }

  // Crée le compte, puis connecte directement le client
  async inscription(dto: InscriptionDto) {
    const reponse = await firstValueFrom(this.http.post<AuthReponse>(`${this.apiUrl}/inscription`, dto));
    this.enregistrerSession(reponse);
  }

  // Efface la session et retourne à la page de connexion
  deconnexion() {
    localStorage.removeItem(CLE_SESSION);
    this.utilisateur.set(null);
    this.router.navigate(['/connexion']);
  }

  // Jeton à joindre aux requêtes (utilisé par l'intercepteur)
  getToken(): string | null {
    const session = this.lireSession();
    return session ? session.token : null;
  }

  // Garde le jeton et l'utilisateur dans le navigateur
  private enregistrerSession(reponse: AuthReponse) {
    localStorage.setItem(CLE_SESSION, JSON.stringify(reponse));
    this.utilisateur.set(reponse.utilisateur);
  }

  // Relit la session gardée dans le navigateur, ou null s'il n'y en a pas
  private lireSession(): AuthReponse | null {
    const texte = localStorage.getItem(CLE_SESSION);
    if (!texte) return null;
    try {
      return JSON.parse(texte);
    } catch {
      return null; // session illisible : il faudra se reconnecter
    }
  }

  // Utilisateur de la session gardée, pour rester connecté après un rafraîchissement
  private lireUtilisateur(): UtilisateurConnecte | null {
    const session = this.lireSession();
    return session ? session.utilisateur : null;
  }
}
