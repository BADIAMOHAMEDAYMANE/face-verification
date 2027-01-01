import { CLES, DECISIONS } from "../decisions.js";
import { formaterJour } from "../formats.js";

// Une colonne par jour, empilée par décision. Le détail apparaît au survol et au clavier,
// et toutes les valeurs sont dans le tableau en dessous.
export default function GraphiqueJours({ jours }) {
  const plusHaut = Math.max(...jours.map((j) => j.total));
  const maximum = Math.max(4, Math.ceil(plusHaut / 4) * 4); // graduations entières
  const pas = Math.ceil(jours.length / 7); // environ sept dates lisibles

  return (
    <figure className="graphique">
      <div className="graphique-zone">
        {[1, 0.5, 0].map((part) => (
          <div key={part} className="graphique-repere" style={{ bottom: part * 100 + "%" }}>
            <span>{maximum * part}</span>
          </div>
        ))}
        <div className="graphique-colonnes">
          {jours.map((j, i) => (
            <div
              key={j.jour.toISOString()}
              className="graphique-jour"
              data-bord={i < 2 ? "debut" : i > jours.length - 3 ? "fin" : undefined}
              tabIndex={j.total ? 0 : undefined}
              role={j.total ? "img" : undefined}
              aria-label={
                j.total
                  ? formaterJour(j.jour) +
                    " : " +
                    CLES.map((cle) => DECISIONS[cle].pluriel + " " + j[cle]).join(", ")
                  : undefined
              }
            >
              <div className="graphique-pile" style={{ height: (100 * j.total) / maximum + "%" }}>
                {CLES.filter((cle) => j[cle] > 0).map((cle) => (
                  <span key={cle} data-decision={cle} style={{ flexGrow: j[cle] }} />
                ))}
              </div>
              {(jours.length - 1 - i) % pas === 0 && (
                <span className="graphique-date" data-secondaire={((jours.length - 1 - i) / pas) % 2 === 1 || undefined}>{formaterJour(j.jour)}</span>
              )}
              {j.total > 0 && (
                <div className="infobulle" aria-hidden="true">
                  <b>{formaterJour(j.jour)}</b>
                  {CLES.map((cle) => (
                    <span key={cle}>
                      <i data-decision={cle} />
                      <strong>{j[cle]}</strong> {DECISIONS[cle].pluriel}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <details className="graphique-tableau">
        <summary>Voir les chiffres en tableau</summary>
        <div className="defile">
          <table>
            <thead>
              <tr>
                <th>Jour</th>
                {CLES.map((cle) => (
                  <th key={cle}>{DECISIONS[cle].pluriel}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {jours
                .filter((j) => j.total > 0)
                .map((j) => (
                  <tr key={j.jour.toISOString()}>
                    <td>{formaterJour(j.jour)}</td>
                    {CLES.map((cle) => (
                      <td key={cle}>{j[cle]}</td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
