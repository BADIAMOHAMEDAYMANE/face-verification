import Icone from "./Icone.jsx";

// Barre latérale sur ordinateur, colonne d'icônes sur tablette, barre du bas sur mobile (CSS)
export default function Navigation({ pages, route }) {
  return (
    <div className="navigation">
      <a className="marque" href="#/tableau" title="Face Verification AI">
        <span className="marque-signe">
          <Icone nom="visage" taille={24} />
        </span>
        <span className="marque-nom">
          Face Verification <b>AI</b>
        </span>
      </a>
      <nav aria-label="Pages">
        {pages.map(({ cle, nom, court, icone }) => (
          <a
            key={cle}
            href={"#/" + cle}
            title={nom}
            aria-label={nom}
            aria-current={cle === route ? "page" : undefined}
          >
            <Icone nom={icone} />
            <span className="nom-long">{nom}</span>
            <span className="nom-court">{court}</span>
          </a>
        ))}
      </nav>
      <p className="navigation-note">
        Prototype d'étude. Il compare deux photos fournies volontairement et n'identifie personne.
      </p>
    </div>
  );
}
