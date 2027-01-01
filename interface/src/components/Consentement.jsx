// Affiché seulement en ligne : sans accord, aucune photo ne peut être ajoutée ni envoyée
export default function Consentement({ accord, onChanger, disabled }) {
  return (
    <div className="carte consentement">
      <label>
        <input
          type="checkbox"
          checked={accord}
          disabled={disabled}
          onChange={(e) => onChanger(e.target.checked)}
        />
        <span>
          J'accepte que mes photos, et les images de la caméra si je l'ouvre, soient envoyées au
          serveur pour y comparer les visages. Si une autre personne est sur une photo, elle a donné
          son accord.
        </span>
      </label>
      <p>
        Un visage est une donnée biométrique. Décocher la case retire les photos.{" "}
        <a href="#/confidentialite">Ce que deviennent les données</a>
      </p>
    </div>
  );
}
