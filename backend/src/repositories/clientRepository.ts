// Repository : le SEUL endroit qui parle à la base de données pour les clients (via Prisma)
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

// DTO = forme des données envoyées par l'interface
export interface ClientCreateDto {
  nom: string;
  prenom: string;
  email: string;
  telephone?: string | null;
}
export type ClientUpdateDto = Partial<ClientCreateDto>;

// Un client est aussi un utilisateur : on va chercher ses infos dans les deux tables.
// « select » choisit les champs : le mot de passe haché n'est jamais renvoyé.
const AVEC_UTILISATEUR = {
  utilisateur: { select: { nom: true, prenom: true, email: true, createdAt: true } },
};

// Ce que Prisma renvoie : le client, avec son utilisateur à l'intérieur
interface ClientAvecUtilisateur {
  utilisateurId: number;
  telephone: string | null;
  dateFinAbonnement: Date | null;
  utilisateur: { nom: string; prenom: string; email: string; createdAt: Date };
}

// Met les infos des deux tables dans un seul objet, plus facile à utiliser dans l'interface
function versClient(c: ClientAvecUtilisateur) {
  return {
    id: c.utilisateurId,
    nom: c.utilisateur.nom,
    prenom: c.utilisateur.prenom,
    email: c.utilisateur.email,
    telephone: c.telephone,
    dateFinAbonnement: c.dateFinAbonnement,
    createdAt: c.utilisateur.createdAt,
  };
}

export class ClientRepository {
  private db = prisma;

  // SELECT ... FROM client JOIN utilisateur ... ORDER BY nom
  async getClients() {
    const clients = await this.db.client.findMany({
      include: AVEC_UTILISATEUR,
      orderBy: { utilisateur: { nom: "asc" } },
    });
    return clients.map(versClient);
  }

  // Un seul client, ou null s'il n'existe pas
  async getClientById(id: number) {
    const client = await this.db.client.findUnique({
      where: { utilisateurId: id },
      include: AVEC_UTILISATEUR,
    });
    if (!client) return null;
    return versClient(client);
  }

  // Crée l'utilisateur et le client en une seule fois.
  // Si aucun mot de passe n'est donné (client créé par un employé), on en invente un provisoire.
  async addClient(dto: ClientCreateDto, motDePasse?: string) {
    const motDePasseChoisi = motDePasse ?? randomBytes(8).toString("hex");
    const motDePasseHash = await bcrypt.hash(motDePasseChoisi, 10); // jamais stocké en clair

    const client = await this.db.client.create({
      data: {
        telephone: dto.telephone,
        utilisateur: {
          create: { nom: dto.nom, prenom: dto.prenom, email: dto.email, motDePasseHash: motDePasseHash },
        },
      },
      include: AVEC_UTILISATEUR,
    });
    return versClient(client);
  }

  // Modifie les deux tables : client et utilisateur
  async updateClient(id: number, dto: ClientUpdateDto) {
    const client = await this.db.client.update({
      where: { utilisateurId: id },
      data: {
        telephone: dto.telephone,
        utilisateur: { update: { nom: dto.nom, prenom: dto.prenom, email: dto.email } },
      },
      include: AVEC_UTILISATEUR,
    });
    return versClient(client);
  }

  // Supprime le client PUIS son utilisateur dans une transaction : tout ou rien
  async deleteClient(id: number): Promise<void> {
    await this.db.$transaction([
      this.db.client.delete({ where: { utilisateurId: id } }),
      this.db.utilisateur.delete({ where: { id } }),
    ]);
  }
}
