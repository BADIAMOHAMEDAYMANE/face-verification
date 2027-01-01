import "./resultat.css";

// 0.8061 devient "0,806"
const formater = (nombre, decimales) => nombre.toFixed(decimales).replace(".", ",");

export default function Resultat({ resultat }) {
  const { similarity, threshold, same_person } = resultat;

  const decision = same_person
    ? "Probablement la même personne"
    : "Probablement deux personnes différentes";

  return (
    <section className="resultat">
      <h2>{decision}</h2>
      <p>
        Similarité : <strong>{formater(similarity, 3)}</strong> (seuil : {formater(threshold, 2)})
      </p>
      <p>Ce score n'est pas un pourcentage de certitude, et le modèle peut se tromper.</p>
    </section>
  );
}
