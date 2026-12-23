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
