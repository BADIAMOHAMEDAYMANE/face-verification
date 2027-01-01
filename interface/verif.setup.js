// Pendant les vérifications, aucune vraie requête : sans fausse API, l'API paraît arrêtée
globalThis.fetch = async () => {
  throw new TypeError("API arrêtée");
};
