// Petites fonctions qui vérifient les données reçues par l'API
// Celles qui commencent par « verifier » renvoient un message d'erreur, ou null si tout est bon

// Vérifie qu'un texte est rempli et pas trop long
function texteValide(valeur: unknown, longueurMax: number) {
  return typeof valeur === "string" && valeur.trim() !== "" && valeur.trim().length <= longueurMax;
}

// Lit l'id dans l'URL (ex. /api/postes/3 → 3), ou null si ce n'est pas un nombre valide
export function lireId(valeur: unknown): number | null {
  const id = Number(valeur);
  if (Number.isInteger(id) && id > 0) return id;
  return null;
}

// Vérifie les informations d'un client
export function verifierClient(body: any): string | null {
  if (!texteValide(body.nom, 50)) return "Le nom est obligatoire (50 caractères maximum).";
  if (!texteValide(body.prenom, 50)) return "Le prénom est obligatoire (50 caractères maximum).";

  // Un e-mail : du texte, un @, du texte, un point, du texte
  const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!texteValide(body.email, 100) || !emailValide.test(body.email.trim())) {
    return "L'adresse e-mail n'est pas valide.";
  }

  // Le téléphone est facultatif : on le vérifie seulement s'il est rempli
  const telephoneValide = /^[0-9+ ./-]{6,20}$/;
  if (body.telephone && !telephoneValide.test(body.telephone)) {
    return "Le numéro de téléphone n'est pas valide.";
  }
  return null;
}

// Enlève les espaces en trop et met l'e-mail en minuscules (à utiliser après verifierClient)
export function nettoyerClient(body: any) {
  return {
    nom: body.nom.trim(),
    prenom: body.prenom.trim(),
    email: body.email.trim().toLowerCase(),
    telephone: body.telephone ? body.telephone.trim() : null,
  };
}

// Vérifie le mot de passe : entre 8 et 100 caractères, avec une lettre et un chiffre
export function verifierMotDePasse(motDePasse: unknown): string | null {
  if (typeof motDePasse !== "string" || motDePasse.length < 8 || motDePasse.length > 100) {
    return "Le mot de passe doit contenir au moins 8 caractères.";
  }
  const contientLettre = /[a-zA-Z]/.test(motDePasse);
  const contientChiffre = /[0-9]/.test(motDePasse);
  if (!contientLettre || !contientChiffre) {
    return "Le mot de passe doit contenir au moins une lettre et un chiffre.";
  }
  return null;
}
