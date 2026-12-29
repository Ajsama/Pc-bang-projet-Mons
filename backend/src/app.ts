// Configuration de l'API : sécurité, format JSON et liste des routes
import express from "express";
import cors from "cors";
import { prisma } from "./lib/prisma";
import posteRoutes from "./routes/posteRoutes";
import clientRoutes from "./routes/clientRoutes";
import authRoutes from "./routes/authRoutes";
import reservationRoutes from "./routes/reservationRoutes";
import { authentifier, autoriser } from "./middlewares/auth";

const app = express();

// Autorise uniquement le front-end Angular à appeler l'API
app.use(cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:4200" }));

// Permet de lire le JSON envoyé dans le corps des requêtes
app.use(express.json());

// Route de test : vérifie que l'API répond et que la base de données est joignable
app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", message: "API PC Bang Manager opérationnelle", database: "connectée" });
  } catch {
    res.status(503).json({ status: "erreur", message: "Base de données injoignable", database: "déconnectée" });
  }
});

// Inscription, connexion et profil (publiques, sauf /moi)
app.use("/api/auth", authRoutes);

// Routes des postes : il faut être connecté (les droits par action sont dans posteRoutes)
app.use("/api/postes", authentifier, posteRoutes);

// Routes des clients : réservées au personnel (employé ou administrateur)
app.use("/api/clients", authentifier, autoriser("EMPLOYE", "ADMIN"), clientRoutes);

// Routes des réservations : il faut être connecté (client ou personnel, les droits sont vérifiés dans les routes)
app.use("/api/reservations", authentifier, reservationRoutes);

export default app;
