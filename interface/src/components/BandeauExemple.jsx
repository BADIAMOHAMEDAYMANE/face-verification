import Icone from "./Icone.jsx";

export default function BandeauExemple({ onQuitter }) {
  return (
    <div className="bandeau-exemple">
      <Icone nom="info" />
      <p>
        <strong>Données d'exemple.</strong> Ces vérifications sont inventées pour montrer
        l'interface. Elles ne sont pas enregistrées.
      </p>
      <button className="bouton discret" onClick={onQuitter}>
        Quitter l'exemple
      </button>
    </div>
  );
}
