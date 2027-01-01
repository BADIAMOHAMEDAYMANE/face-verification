import { DECISIONS } from "../decisions.js";
import { formater, formaterDate } from "../formats.js";
import EchelleScore from "./EchelleScore.jsx";
import Icone from "./Icone.jsx";

export function Pastille({ decision }) {
  return (
    <span className="pastille" data-decision={decision}>
      <Icone nom={DECISIONS[decision].icone} taille={16} />
    </span>
  );
}

export default function ListeVerifications({ verifications }) {
  return (
    <ul className="liste-verifications">
      {verifications.map(({ id, date, decision, score, seuil, motif }) => (
        <li key={id}>
          <Pastille decision={decision} />
          <span className="ligne-decision">
            {DECISIONS[decision].nom}
            <time dateTime={date}>{formaterDate(date)}</time>
          </span>
          {decision === "refusee" ? (
            <span className="ligne-motif">{motif}</span>
          ) : (
            <>
              <EchelleScore score={score} seuil={seuil} decision={decision} compacte />
              <span className="ligne-score">{formater(score, 3)}</span>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
