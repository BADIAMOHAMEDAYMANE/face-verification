import { useState } from "react";
import GraphiqueJours from "../components/GraphiqueJours.jsx";
import Icone from "../components/Icone.jsx";
import ListeVerifications, { Pastille } from "../components/ListeVerifications.jsx";
import { CLES, compter, compterParJour, DECISIONS, depuis } from "../decisions.js";
import { formaterPart } from "../formats.js";

const PERIODES = [7, 14, 30];

export default function TableauDeBord({ verifications, exemple, onExemple }) {
  const [periode, setPeriode] = useState(14);
  const choisies = depuis(verifications, periode);
  const comptes = compter(choisies);
  const vide = choisies.length === 0;

  return (
    <>
      <div className="entete-page">
        <div className="segments" role="group" aria-label="Période">
          {PERIODES.map((jours) => (
            <button key={jours} aria-pressed={jours === periode} onClick={() => setPeriode(jours)}>
              {jours} jours
            </button>
          ))}
        </div>
        <a className="bouton principal" href="#/verification">
          <Icone nom="visage" />
          Nouvelle vérification
        </a>
      </div>

      <dl className="indicateurs">
        <div className="carte">
          <dt>Vérifications</dt>
          <dd>{choisies.length}</dd>
          <p>sur les {periode} derniers jours</p>
        </div>
        {CLES.map((cle) => (
          <div className="carte" key={cle}>
            <dt>
              <Pastille decision={cle} />
              {DECISIONS[cle].pluriel}
            </dt>
            <dd>{comptes[cle]}</dd>
            <p>{vide ? "aucune vérification" : formaterPart(comptes[cle], choisies.length) + " du total"}</p>
          </div>
        ))}
      </dl>

      <div className="grille-tableau">
        <section className="carte">
          <header className="carte-entete">
            <h2>Vérifications par jour</h2>
            <ul className="legende">
              {CLES.map((cle) => (
                <li key={cle}>
                  <i data-decision={cle} />
                  {DECISIONS[cle].pluriel}
                </li>
              ))}
            </ul>
          </header>
          {vide ? (
            <div className="vide">
              <Icone nom="mesure" taille={28} />
              <p>
                {verifications.length === 0
                  ? "Tes vérifications apparaîtront ici dès la première comparaison."
                  : "Aucune vérification sur cette période."}
              </p>
              {!exemple && verifications.length === 0 && (
                <button className="bouton" onClick={onExemple}>
                  Voir avec des données d'exemple
                </button>
              )}
            </div>
          ) : (
            <GraphiqueJours jours={compterParJour(verifications, periode)} />
          )}
        </section>

        <section className="carte carte-marine">
          <h2>Fiabilité mesurée</h2>
          <p className="marine-chiffre">
            0 <span>sur 400</span>
          </p>
          <p>fausse acceptation pendant le test</p>
          <p className="marine-chiffre">
            357 <span>sur 373</span>
          </p>
          <p>paires de la même personne reconnues</p>
          <a href="#/fiabilite">
            Voir la méthode et les limites <Icone nom="suite" taille={18} />
          </a>
        </section>
      </div>

      <section className="carte">
        <header className="carte-entete">
          <h2>Activité récente</h2>
          {!vide && <a href="#/historique">Tout l'historique</a>}
        </header>
        {vide ? (
          <p className="discret-texte">Rien pour l'instant.</p>
        ) : (
          <ListeVerifications verifications={choisies.slice(0, 6)} />
        )}
      </section>
    </>
  );
}
