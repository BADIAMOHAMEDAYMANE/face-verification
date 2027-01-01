// Données INVENTÉES, pour montrer le tableau de bord rempli. Jamais enregistrées,
// et toujours affichées avec le bandeau « Données d'exemple ».
// [jours avant aujourd'hui, heure, score] ; sans score : photo refusée
const LIGNES = [
  [0, 9.2, 0.842], [0, 8.9, 0.118], [1, 17.4, 0.771], [1, 16.1, null], [1, 10.5, 0.806],
  [2, 15.3, 0.694], [2, 11.8, 0.043], [3, 14.6, 0.883], [3, 14.2, 0.731], [3, 9.7, -0.061],
  [3, 9.1, 0.655], [4, 16.8, null], [4, 11.2, 0.902], [5, 13.4, 0.489], [6, 18.1, 0.817],
  [6, 10.9, 0.764], [8, 15.5, 0.207], [8, 9.4, 0.858], [9, 12.2, 0.713], [11, 17.7, 0.552],
  [11, 11.1, 0.791], [12, 10.3, null], [13, 14.9, 0.836], [16, 16.4, 0.162], [17, 9.8, 0.748],
  [20, 13.1, 0.869], [20, 12.7, 0.094], [23, 15.9, 0.722], [26, 10.6, 0.801], [28, 11.5, -0.012],
];
const SEUIL = 0.59;

export function donneesExemple(maintenant = new Date()) {
  return LIGNES.map(([jours, heure, score], i) => {
    const date = new Date(maintenant);
    date.setDate(date.getDate() - jours);
    date.setHours(Math.floor(heure), Math.round((heure % 1) * 60), 0, 0);
    const commun = { id: "exemple-" + i, date: date.toISOString() };
    if (score === null) {
      return { ...commun, decision: "refusee", motif: "Photo 2 : Aucun visage trouvé" };
    }
    const decision = score >= SEUIL ? "identique" : "differente";
    return { ...commun, decision, score, seuil: SEUIL };
  });
}
