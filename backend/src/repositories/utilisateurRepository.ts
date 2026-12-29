// Repository des utilisateurs : sert à la connexion et au profil
import { prisma } from "../lib/prisma";
import { Role } from "../middlewares/auth";

// Trouve le rôle : si la personne est dans la table employe, on prend son rôle, sinon c'est un client
function trouverRole(employe: { role: Role } | null): Role {
  if (employe) return employe.role;
  return "CLIENT";
}

export class UtilisateurRepository {
  private db = prisma;

  // Cherche un utilisateur par e-mail, avec son mot de passe haché (pour la connexion)
  async trouverParEmail(email: string) {
    const u = await this.db.utilisateur.findUnique({
      where: { email },
      include: { employe: true },
    });
    if (!u) return null;
    return {
      id: u.id,
      nom: u.nom,
      prenom: u.prenom,
      email: u.email,
      motDePasseHash: u.motDePasseHash,
      role: trouverRole(u.employe),
    };
  }

  // Profil de l'utilisateur connecté, sans le mot de passe
  async trouverProfil(id: number) {
    const u = await this.db.utilisateur.findUnique({
      where: { id },
      include: { employe: true },
    });
    if (!u) return null;
    return { id: u.id, nom: u.nom, prenom: u.prenom, email: u.email, role: trouverRole(u.employe) };
  }
}
