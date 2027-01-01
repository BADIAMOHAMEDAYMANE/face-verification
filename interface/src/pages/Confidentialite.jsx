import EffacerHistorique from "../components/EffacerHistorique.jsx";
import Icone from "../components/Icone.jsx";

const DONNEES = [
  ["importer", "Tes photos", "Envoyées à l'API, gardées en mémoire le temps du calcul, puis oubliées. Le code ne les écrit pas sur le disque."],
  ["camera", "Les images de la caméra", "Quand tu ouvres la caméra, de petites images partent vers l'API pour trouver le visage. Elles ne sont pas gardées, et la caméra s'éteint dès que la photo est prise."],
  ["visage", "Les embeddings", "Les 512 nombres qui résument un visage sont des données biométriques. Ils servent à un seul calcul et ne sont ni renvoyés ni enregistrés."],
  ["horloge", "L'historique", "Date, décision et score, dans ce navigateur seulement. Ni photo, ni nom de fichier."],
];

export default function Confidentialite({ nombre, onEffacer }) {
  return (
    <>
      <p className="introduction">
        Avec le lancement prévu (Uvicorn et la page sur le même ordinateur), les photos ne quittent
        pas ta machine.
      </p>
      <section className="carte">
        <h2>Ce que deviennent les données</h2>
        <ul className="donnees">
          {DONNEES.map(([icone, nom, texte]) => (
            <li key={nom}>
              <Icone nom={icone} taille={22} />
              <div>
                <h3>{nom}</h3>
                <p>{texte}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <div className="grille-egale">
        <section className="carte">
          <h2>Ce que l'application ne fait pas</h2>
          <ul className="simple">
            <li>Elle n'identifie personne et ne cherche dans aucune base de visages.</li>
            <li>Elle ne vérifie pas qu'une personne est réellement présente devant la caméra.</li>
            <li>Elle ne doit pas servir à contrôler un accès réel.</li>
          </ul>
        </section>
        <section className="carte">
          <h2>Ton historique</h2>
          <p>
            {nombre === 0
              ? "Aucune vérification n'est enregistrée dans ce navigateur."
              : `${nombre} ${nombre > 1 ? "vérifications enregistrées" : "vérification enregistrée"} dans ce navigateur.`}
          </p>
          <EffacerHistorique nombre={nombre} onEffacer={onEffacer} />
        </section>
      </div>
    </>
  );
}
