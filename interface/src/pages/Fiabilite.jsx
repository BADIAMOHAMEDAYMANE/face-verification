// Chiffres du test final, recopiés de RAPPORT.md (1 000 paires LFW, seuil 0,59)
const CLASSES = [
  { nom: "Même personne", bon: 357, erreur: 16, motBon: "reconnues", motErreur: "refusées à tort" },
  { nom: "Personnes différentes", bon: 400, erreur: 0, motBon: "refusées", motErreur: "acceptée à tort" },
];

const ETAPES = [
  ["Lecture", "OpenCV et Pillow vérifient et décodent la photo."],
  ["Détection", "MTCNN cherche le visage. Zéro ou plusieurs visages : la photo est refusée."],
  ["Alignement", "Le visage est redressé selon les yeux, puis recadré en 160 x 160."],
  ["Embedding", "FaceNet résume le visage en 512 nombres."],
  ["Comparaison", "La similarité cosinus mesure si les deux listes se ressemblent."],
];

const LIMITES = [
  ["Pas de preuve d'identité", "Rien ne vérifie qu'une vraie personne est devant la caméra : une photo de photo peut passer."],
  ["Zéro erreur observée, pas zéro erreur possible", "Avec 400 paires, le taux réel de fausses acceptations pourrait aller jusqu'à environ 0,75 % (confiance de 95 %)."],
  ["Photos de groupe", "Le refus dépend des visages trouvés. Une photo de foule a déjà été acceptée, car un seul visage avait été retenu."],
  ["Biais non mesurés", "Aucun taux d'erreur n'a été calculé par âge, genre ou origine."],
];

export default function Fiabilite() {
  return (
    <>
      <p className="introduction">
        Le seuil de 0,59 a été réglé sur 2 200 paires de photos (base LFW), puis testé sur 1 000
        autres paires, sans aucune personne en commun.
      </p>

      <dl className="indicateurs">
        {[
          ["Précision", "100 %", "des paires acceptées étaient bonnes"],
          ["Rappel", "95,71 %", "des mêmes personnes reconnues"],
          ["AUC", "0,9988", "1 = séparation parfaite des scores"],
          ["Paires sans score", "227", "sur 1 000, non comptées dans les taux"],
        ].map(([nom, valeur, aide]) => (
          <div className="carte" key={nom}>
            <dt>{nom}</dt>
            <dd>{valeur}</dd>
            <p>{aide}</p>
          </div>
        ))}
      </dl>

      <section className="carte">
        <h2>Ce que le modèle a répondu pendant le test</h2>
        {CLASSES.map(({ nom, bon, erreur, motBon, motErreur }) => (
          <div className="classe" key={nom}>
            <h3>
              {nom} <span>{bon + erreur} paires</span>
            </h3>
            <div className="classe-barre" aria-hidden="true">
              <span data-decision="identique" style={{ flexGrow: bon }} />
              {erreur > 0 && <span data-decision="differente" style={{ flexGrow: erreur }} />}
            </div>
            <ul className="legende">
              <li><i data-decision="identique" /> {bon} {motBon}</li>
              <li><i data-decision="differente" /> {erreur} {motErreur}</li>
            </ul>
          </div>
        ))}
      </section>

      <div className="grille-egale">
        <section className="carte">
          <h2>De la photo au score</h2>
          <ol className="chaine">
            {ETAPES.map(([nom, texte]) => (
              <li key={nom}>
                <strong>{nom}</strong>
                {texte}
              </li>
            ))}
          </ol>
        </section>
        <section className="carte">
          <h2>Limites à connaître</h2>
          <dl className="definitions">
            {LIMITES.map(([nom, texte]) => (
              <div key={nom}>
                <dt>{nom}</dt>
                <dd>{texte}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
