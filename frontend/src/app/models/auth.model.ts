// Rôles possibles d'un utilisateur
export type Role = 'CLIENT' | 'EMPLOYE' | 'ADMIN';

// Utilisateur connecté, tel que l'API le renvoie (sans mot de passe)
export interface UtilisateurConnecte {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
}

// Réponse de l'API après une connexion ou une inscription
export interface AuthReponse {
  token: string; // jeton JWT à envoyer avec chaque requête
  utilisateur: UtilisateurConnecte;
}

// Données envoyées pour créer un compte client
export interface InscriptionDto {
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  motDePasse: string;
}

export const LIBELLES_ROLES: Record<Role, string> = {
  CLIENT: 'Client',
  EMPLOYE: 'Employé',
  ADMIN: 'Administrateur',
};
