import { formater } from "../formats.js";

// La similarité cosinus va de -1 à 1. En pratique, FaceNet descend rarement sous -0,5.
const MIN = -0.5;
const MAX = 1;
const position = (valeur) =>
  (100 * (Math.min(MAX, Math.max(MIN, valeur)) - MIN)) / (MAX - MIN) + "%";

// Place un score par rapport au seuil. compacte : sans graduations, pour les listes.
export default function EchelleScore({ score, seuil, decision, compacte = false }) {
  const texte = `Score ${formater(score, 3)} sur une échelle de -0,5 à 1, seuil ${formater(seuil, 2)}`;
  return (
    <div className={compacte ? "echelle compacte" : "echelle"} role="img" aria-label={texte}>
      <div className="echelle-piste">
        <span className="echelle-zone" style={{ left: position(seuil) }} />
        <span className="echelle-seuil" style={{ left: position(seuil) }}>
          {!compacte && <span>seuil {formater(seuil, 2)}</span>}
        </span>
        <span className="echelle-point" data-decision={decision} style={{ left: position(score) }} />
      </div>
      {!compacte && (
        <div className="echelle-graduations">
          {[-0.5, 0, 0.5, 1].map((valeur) => (
            <span key={valeur} style={{ left: position(valeur) }}>
              {formater(valeur, valeur % 1 ? 1 : 0)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
