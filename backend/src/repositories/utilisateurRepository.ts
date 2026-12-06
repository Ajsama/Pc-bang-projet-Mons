// Repository : accès à la base pour les comptes utilisateurs (connexion)
import { prisma } from "../lib/prisma";
import { Role } from "../middlewares/auth";

// Un utilisateur est soit un client, soit un employé (dont le rôle est EMPLOYE ou ADMIN)
function roleDe(u: { client: unknown; employe: { role: "EMPLOYE" | "ADMIN" } | null }): Role {
  return u.employe ? u.employe.role : "CLIENT";
}

export class UtilisateurRepository {
  private db = prisma;

  // Utilisé à la connexion : on a besoin du mot de passe haché pour le comparer
  async trouverParEmail(email: string) {
    const u = await this.db.utilisateur.findUnique({
      where: { email },
      include: { client: true, employe: true },
    });
    return u ? { ...u, role: roleDe(u) } : null;
  }

  // Profil de l'utilisateur connecté : sans le mot de passe
  async trouverProfil(id: number) {
    const u = await this.db.utilisateur.findUnique({
      where: { id },
      select: { id: true, nom: true, prenom: true, email: true, client: true, employe: true },
    });
    if (!u) return null;
    return { id: u.id, nom: u.nom, prenom: u.prenom, email: u.email, role: roleDe(u) };
  }
}
