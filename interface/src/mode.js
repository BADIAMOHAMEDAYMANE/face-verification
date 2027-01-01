// Où tourne l'application ? Le Dockerfile de la page met VITE_EN_LIGNE à « oui ».
// Sur ton Mac, avec « npm run dev », cette variable n'existe pas : la page reste en mode local.
export const enLigne = () => import.meta.env.VITE_EN_LIGNE === "oui";
export const contact = () => import.meta.env.VITE_CONTACT;

// « /api » sur ton Mac, « /face-verification/api » si la page est servie sous ce chemin
export const ADRESSE_API = import.meta.env.BASE_URL + "api";
