import EchelleScore from "./components/EchelleScore.jsx";
import { Pastille } from "./components/ListeVerifications.jsx";
import { formater } from "./formats.js";
import "./resultat.css";

export default function Resultat({ resultat }) {
  const { similarity, threshold, same_person } = resultat;
  const cle = same_person ? "identique" : "differente";

  const decision = same_person
    ? "Probablement la même personne"
    : "Probablement deux personnes différentes";

  return (
    <section className="resultat" data-decision={cle}>
      <div className="resultat-decision">
        <Pastille decision={cle} />
        <h2>{decision}</h2>
        <p>
          Le score {same_person ? "atteint" : "n'atteint pas"} le seuil de {formater(threshold, 2)}.
        </p>
      </div>
      <div className="resultat-score">
        <p>
          Similarité <strong>{formater(similarity, 3)}</strong>
        </p>
        <EchelleScore score={similarity} seuil={threshold} decision={cle} />
      </div>
      <p className="resultat-note">
        Ce score n'est pas un pourcentage de certitude, et le modèle peut se tromper.
      </p>
    </section>
  );
}
