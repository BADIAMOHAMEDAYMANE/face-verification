// Traduit la réponse de /detect en une phrase. Chaque phrase vient d'une vraie mesure.

const TROP_PETIT = 0.16; // largeur du visage, en part de la largeur de l'image
const TROP_LOIN_DU_CENTRE = 0.2;

export function decrireDetection(detection) {
  if (!detection) return { etat: "inconnu", texte: "Détection indisponible" };
  const { faces } = detection;
  if (faces.length === 0) return { etat: "aucun", texte: "Aucun visage détecté" };
  if (faces.length > 1) {
    return { etat: "plusieurs", texte: faces.length + " visages détectés, il en faut un seul" };
  }
  return { etat: "ok", texte: "1 visage détecté" };
}

// Devant la caméra, la personne peut encore bouger : on l'aide à se placer
export function guiderDevantCamera(detection) {
  const description = decrireDetection(detection);
  if (description.etat === "aucun") {
    return { etat: "aucun", texte: "Aucun visage détecté, place-toi dans le cadre" };
  }
  if (description.etat !== "ok") return description;

  const { x, y, width, height } = detection.faces[0];
  if (width < TROP_PETIT) return { etat: "ajuster", texte: "Visage détecté, rapproche-toi" };
  const ecart = Math.max(Math.abs(x + width / 2 - 0.5), Math.abs(y + height / 2 - 0.5));
  if (ecart > TROP_LOIN_DU_CENTRE) {
    return { etat: "ajuster", texte: "Visage détecté, recentre-toi" };
  }
  return { etat: "ok", texte: "Bien placé, prends la photo" };
}
