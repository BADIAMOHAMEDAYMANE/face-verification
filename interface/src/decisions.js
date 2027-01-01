// Les trois issues possibles d'une vérification, toujours dans cet ordre et ces couleurs
export const DECISIONS = {
  identique: { nom: "Même personne probable", pluriel: "Même personne probable", icone: "valide" },
  refusee: { nom: "Photo refusée", pluriel: "Photos refusées", icone: "attention" },
  differente: {
    nom: "Personnes différentes probables",
    pluriel: "Personnes différentes probables",
    icone: "croix",
  },
};

export const CLES = Object.keys(DECISIONS);

export function compter(verifications) {
  const total = { identique: 0, refusee: 0, differente: 0 };
  for (const { decision } of verifications) total[decision] += 1;
  return total;
}

// Une case par jour, du plus ancien à aujourd'hui, même quand il ne s'est rien passé
export function compterParJour(verifications, nombreJours, maintenant = new Date()) {
  const jours = [];
  for (let i = nombreJours - 1; i >= 0; i--) {
    const jour = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - i);
    const duJour = verifications.filter((v) => new Date(v.date).toDateString() === jour.toDateString());
    jours.push({ jour, total: duJour.length, ...compter(duJour) });
  }
  return jours;
}

export function depuis(verifications, nombreJours, maintenant = new Date()) {
  const debut = new Date(
    maintenant.getFullYear(),
    maintenant.getMonth(),
    maintenant.getDate() - nombreJours + 1,
  );
  return verifications.filter((v) => new Date(v.date) >= debut);
}
