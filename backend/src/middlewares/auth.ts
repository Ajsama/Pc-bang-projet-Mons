// Middlewares d'authentification : ils s'exécutent AVANT les routes protégées
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export type Role = "CLIENT" | "EMPLOYE" | "ADMIN";

// Contenu du jeton (JWT) : qui est connecté et avec quel rôle
export interface JetonContenu {
  id: number;
  role: Role;
}

// La clé secrète vient du fichier .env : elle ne doit jamais être écrite dans le code
function cleSecrete(): string {
  const cle = process.env.JWT_SECRET;
  if (!cle) throw new Error("JWT_SECRET manquant dans le fichier .env");
  return cle;
}

// Crée un jeton signé, valable 8 heures
export function creerJeton(contenu: JetonContenu): string {
  return jwt.sign(contenu, cleSecrete(), { expiresIn: "8h" });
}

// Vérifie le jeton envoyé dans l'en-tête « Authorization: Bearer <jeton> »
export function authentifier(req: Request, res: Response, next: NextFunction) {
  const entete = req.headers.authorization;
  if (!entete?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Vous devez être connecté." });
  }
  try {
    const contenu = jwt.verify(entete.slice(7), cleSecrete()) as JetonContenu;
    res.locals.utilisateur = contenu; // transmis aux middlewares et routes suivants
    next();
  } catch {
    return res.status(401).json({ message: "Session expirée, veuillez vous reconnecter." });
  }
}

// Autorise seulement certains rôles (à placer APRÈS authentifier)
export function autoriser(...roles: Role[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    const utilisateur = res.locals.utilisateur as JetonContenu;
    if (!roles.includes(utilisateur.role)) {
      return res.status(403).json({ message: "Accès refusé pour votre rôle." });
    }
    next();
  };
}
