import type { LignePanier, Produit, Tri } from "./types.ts";

const formateur = new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF" });

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function estTri(valeur: string): valeur is Tri {
  return valeur === "aucun" || valeur === "prix-croissant" || valeur === "prix-decroissant" || valeur === "nom";
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun":
      return produits;
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));
  }
}

export function panierVersTexte(panier: LignePanier[]): string {
  return JSON.stringify(panier.map(({ produit, quantite }) => ({ id: produit.id, quantite })));
}

function estLigneEnregistree(valeur: unknown): valeur is { id: number; quantite: number } {
  return (
    typeof valeur === "object" &&
    valeur !== null &&
    "id" in valeur &&
    typeof valeur.id === "number" &&
    "quantite" in valeur &&
    typeof valeur.quantite === "number" &&
    Number.isInteger(valeur.quantite) &&
    valeur.quantite > 0
  );
}

export function texteVersPanier(texte: string | null, catalogue: Produit[]): LignePanier[] {
  if (texte === null) {
    return [];
  }
  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return [];
  }
  if (!Array.isArray(donnees)) {
    return [];
  }

  const panier: LignePanier[] = [];
  for (const element of donnees) {
    const ligne: unknown = element;
    if (!estLigneEnregistree(ligne)) continue;
    const produit = catalogue.find((p) => p.id === ligne.id);
    const dejaLu = panier.some((l) => l.produit.id === ligne.id);
    if (!produit || produit.stock === 0 || dejaLu) continue;
    panier.push({ produit, quantite: Math.min(ligne.quantite, produit.stock) });
  }
  return panier;
}
