-- PC Bang Manager : création des tables (PostgreSQL)
-- Ce script reprend les migrations Prisma du dossier backend/prisma/migrations.
-- Utilisation, sur une base vide :
--   psql -d pcbang -f docs/sql/01_structure.sql
--   psql -d pcbang -f docs/sql/02_donnees_demo.sql

-- ===== 20261115234712_init =====

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('EMPLOYE', 'ADMIN');

-- CreateEnum
CREATE TYPE "StatutPoste" AS ENUM ('DISPONIBLE', 'OCCUPE', 'MAINTENANCE', 'HORS_SERVICE');

-- CreateTable
CREATE TABLE "utilisateur" (
    "id" SERIAL NOT NULL,
    "nom" VARCHAR(50) NOT NULL,
    "prenom" VARCHAR(50) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "mot_de_passe_hash" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "client" (
    "id_utilisateur" INTEGER NOT NULL,
    "telephone" VARCHAR(20),
    "date_fin_abonnement" DATE,

    CONSTRAINT "client_pkey" PRIMARY KEY ("id_utilisateur")
);

-- CreateTable
CREATE TABLE "employe" (
    "id_utilisateur" INTEGER NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'EMPLOYE',

    CONSTRAINT "employe_pkey" PRIMARY KEY ("id_utilisateur")
);

-- CreateTable
CREATE TABLE "poste" (
    "id" SERIAL NOT NULL,
    "numero" INTEGER NOT NULL,
    "type" VARCHAR(30) NOT NULL,
    "tarif_horaire" DECIMAL(6,2) NOT NULL,
    "statut" "StatutPoste" NOT NULL DEFAULT 'DISPONIBLE',

    CONSTRAINT "poste_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_email_key" ON "utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "poste_numero_key" ON "poste"("numero");

-- AddForeignKey
ALTER TABLE "client" ADD CONSTRAINT "client_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employe" ADD CONSTRAINT "employe_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ===== 20261223150000_reservations =====

-- CreateEnum
CREATE TYPE "StatutReservation" AS ENUM ('CONFIRMEE', 'EN_COURS', 'TERMINEE', 'ANNULEE');

-- CreateTable
CREATE TABLE "reservation" (
    "id" SERIAL NOT NULL,
    "id_client" INTEGER NOT NULL,
    "id_poste" INTEGER NOT NULL,
    "date_debut" TIMESTAMP(3) NOT NULL,
    "date_fin" TIMESTAMP(3) NOT NULL,
    "statut" "StatutReservation" NOT NULL DEFAULT 'CONFIRMEE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reservation_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_id_client_fkey" FOREIGN KEY ("id_client") REFERENCES "client"("id_utilisateur") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_id_poste_fkey" FOREIGN KEY ("id_poste") REFERENCES "poste"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

