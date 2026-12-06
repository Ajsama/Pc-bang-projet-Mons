// Fonctions de vérification des données reçues, partagées entre plusieurs routes

export const EMAIL_VALIDE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Vérifie un texte obligatoire (non vide, longueur maximale)
export function texteValide(valeur: unknown, max: number) {
  return typeof valeur === "string" && valeur.trim() !== "" && valeur.trim().length <= max;
}

// Vérifie les données reçues ; renvoie un message d'erreur, ou null si tout est correct
export function verifierClient(body: any, partiel = false): string | null {
  const { nom, prenom, email, telephone } = body;
  if (!partiel || nom !== undefined) {
    if (!texteValide(nom, 50)) return "Le nom est obligatoire (50 caractères maximum).";
  }
  if (!partiel || prenom !== undefined) {
    if (!texteValide(prenom, 50)) return "Le prénom est obligatoire (50 caractères maximum).";
  }
  if (!partiel || email !== undefined) {
    if (typeof email !== "string" || !EMAIL_VALIDE.test(email.trim())) return "L'adresse e-mail n'est pas valide.";
  }
  if (telephone !== undefined && telephone !== null && telephone !== "") {
    if (typeof telephone !== "string" || !/^[0-9+ ./-]{6,20}$/.test(telephone.trim())) {
      return "Le numéro de téléphone n'est pas valide.";
    }
  }
  return null;
}

// Nettoie les données reçues (espaces en trop, e-mail en minuscules)
export function nettoyer(body: any) {
  const { nom, prenom, email, telephone } = body;
  return {
    nom: typeof nom === "string" ? nom.trim() : undefined,
    prenom: typeof prenom === "string" ? prenom.trim() : undefined,
    email: typeof email === "string" ? email.trim().toLowerCase() : undefined,
    telephone: telephone === undefined ? undefined : telephone ? String(telephone).trim() : null,
  };
}

// Mot de passe : au moins 8 caractères, avec au moins une lettre et un chiffre
export function verifierMotDePasse(motDePasse: unknown): string | null {
  if (typeof motDePasse !== "string" || motDePasse.length < 8 || motDePasse.length > 100) {
    return "Le mot de passe doit contenir au moins 8 caractères.";
  }
  if (!/[a-zA-Z]/.test(motDePasse) || !/[0-9]/.test(motDePasse)) {
    return "Le mot de passe doit contenir au moins une lettre et un chiffre.";
  }
  return null;
}
