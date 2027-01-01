import Icone from "./Icone.jsx";

const ETATS = {
  inconnu: "Connexion à l'API…",
  prete: "API connectée",
  "sans-detection": "API à redémarrer",
  arretee: "API arrêtée",
};

export default function BarreHaute({ titre, etatApi, theme, onTheme }) {
  const versTheme = theme === "sombre" ? "Passer au thème clair" : "Passer au thème sombre";
  return (
    <header className="barre-haute">
      <h1>{titre}</h1>
      <p className="etat-api" data-etat={etatApi} role="status">
        {ETATS[etatApi]}
      </p>
      <button className="bouton-icone" onClick={onTheme} aria-label={versTheme} title={versTheme}>
        <Icone nom={theme === "sombre" ? "soleil" : "lune"} />
      </button>
    </header>
  );
}
