// Données de démonstration : remplit les tables des postes, des clients, du personnel et des réservations
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  // On vide les tables pour pouvoir relancer le seed plusieurs fois
  // (les réservations d'abord : un poste qui a des réservations ne peut pas être supprimé)
  await prisma.reservation.deleteMany();
  await prisma.poste.deleteMany();

  await prisma.poste.createMany({
    data: [
      { numero: 1, type: "Standard", tarifHoraire: 3.5, statut: "DISPONIBLE" },
      { numero: 2, type: "Standard", tarifHoraire: 3.5, statut: "OCCUPE" },
      { numero: 3, type: "Standard", tarifHoraire: 3.5, statut: "DISPONIBLE" },
      { numero: 4, type: "Standard", tarifHoraire: 3.5, statut: "DISPONIBLE" },
      { numero: 5, type: "Standard", tarifHoraire: 3.5, statut: "MAINTENANCE" },
      { numero: 6, type: "Standard", tarifHoraire: 3.5, statut: "OCCUPE" },
      { numero: 7, type: "Premium", tarifHoraire: 5, statut: "DISPONIBLE" },
      { numero: 8, type: "Premium", tarifHoraire: 5, statut: "OCCUPE" },
      { numero: 9, type: "Premium", tarifHoraire: 5, statut: "DISPONIBLE" },
      { numero: 10, type: "Premium", tarifHoraire: 5, statut: "HORS_SERVICE" },
    ],
  });

  // Clients : on supprime d'abord les utilisateurs qui sont des clients (la suppression se propage au client)
  await prisma.utilisateur.deleteMany({ where: { client: { isNot: null } } });

  // Mot de passe de démonstration, stocké haché comme en production
  const motDePasseHash = await bcrypt.hash("Demo1234", 10);

  const clients = [
    { nom: "Dupont", prenom: "Lucas", email: "lucas.dupont@mail.be", telephone: "0470 12 34 56" },
    { nom: "Martin", prenom: "Emma", email: "emma.martin@mail.be", telephone: "0485 22 33 44" },
    { nom: "Lambert", prenom: "Noah", email: "noah.lambert@mail.be", telephone: null },
    { nom: "Dubois", prenom: "Léa", email: "lea.dubois@mail.be", telephone: "0496 55 66 77" },
    { nom: "Peeters", prenom: "Liam", email: "liam.peeters@mail.be", telephone: "0472 88 99 00" },
  ];

  for (const c of clients) {
    await prisma.client.create({
      data: {
        telephone: c.telephone,
        utilisateur: { create: { nom: c.nom, prenom: c.prenom, email: c.email, motDePasseHash } },
      },
    });
  }

  // Personnel : un administrateur et un employé
  await prisma.utilisateur.deleteMany({ where: { employe: { isNot: null } } });
  await prisma.employe.create({
    data: {
      role: "ADMIN",
      utilisateur: {
        create: { nom: "Admin", prenom: "Pc Bang", email: "admin@pcbang.be", motDePasseHash: await bcrypt.hash("Admin1234", 10) },
      },
    },
  });
  await prisma.employe.create({
    data: {
      role: "EMPLOYE",
      utilisateur: {
        create: { nom: "Accueil", prenom: "Sam", email: "employe@pcbang.be", motDePasseHash: await bcrypt.hash("Employe1234", 10) },
      },
    },
  });

  // Réservations de démo : demain et après-demain
  const demain14h = new Date();
  demain14h.setDate(demain14h.getDate() + 1);
  demain14h.setHours(14, 0, 0, 0);

  const demain18h = new Date(demain14h);
  demain18h.setHours(18);

  const apresDemain15h = new Date(demain14h);
  apresDemain15h.setDate(apresDemain15h.getDate() + 1);
  apresDemain15h.setHours(15);

  const heure = 60 * 60 * 1000; // une heure en millisecondes

  const lucas = await prisma.utilisateur.findUniqueOrThrow({ where: { email: "lucas.dupont@mail.be" } });
  const emma = await prisma.utilisateur.findUniqueOrThrow({ where: { email: "emma.martin@mail.be" } });
  const noah = await prisma.utilisateur.findUniqueOrThrow({ where: { email: "noah.lambert@mail.be" } });

  const pc1 = await prisma.poste.findUniqueOrThrow({ where: { numero: 1 } });
  const pc7 = await prisma.poste.findUniqueOrThrow({ where: { numero: 7 } });
  const pc9 = await prisma.poste.findUniqueOrThrow({ where: { numero: 9 } });

  await prisma.reservation.createMany({
    data: [
      { clientId: lucas.id, posteId: pc7.id, dateDebut: demain14h, dateFin: new Date(demain14h.getTime() + 3 * heure) },
      { clientId: emma.id, posteId: pc1.id, dateDebut: demain18h, dateFin: new Date(demain18h.getTime() + 2 * heure) },
      { clientId: noah.id, posteId: pc9.id, dateDebut: apresDemain15h, dateFin: new Date(apresDemain15h.getTime() + 4 * heure) },
    ],
  });

  console.log("Données de démonstration ajoutées : 10 postes, 5 clients, 1 administrateur, 1 employé et 3 réservations");
}

main()
  .catch((erreur) => {
    console.error(erreur);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
