// Affiche un prix au format belge : 3.5 → « 3,50 € »
export function formaterPrix(prix: number): string {
  return prix.toFixed(2).replace('.', ',') + ' €';
}
