import { useEffect, useMemo, useState } from "react";
import BandeauExemple from "./components/BandeauExemple.jsx";
import BarreHaute from "./components/BarreHaute.jsx";
import Navigation from "./components/Navigation.jsx";
import { donneesExemple } from "./exemple.js";
import { useEtatApi } from "./hooks/useEtatApi.js";
import { useHistorique } from "./hooks/useHistorique.js";
import { useRoute } from "./hooks/useRoute.js";
import { useTheme } from "./hooks/useTheme.js";
import { useVerification } from "./hooks/useVerification.js";
import Confidentialite from "./pages/Confidentialite.jsx";
import Fiabilite from "./pages/Fiabilite.jsx";
import Historique from "./pages/Historique.jsx";
import TableauDeBord from "./pages/TableauDeBord.jsx";
import Verification from "./pages/Verification.jsx";

const PAGES = [
  { cle: "tableau", nom: "Tableau de bord", court: "Tableau", icone: "tableau" },
  { cle: "verification", nom: "Vérification", court: "Vérifier", icone: "visage" },
  { cle: "historique", nom: "Historique", court: "Historique", icone: "horloge" },
  { cle: "fiabilite", nom: "Fiabilité du modèle", court: "Fiabilité", icone: "mesure" },
  { cle: "confidentialite", nom: "Confidentialité", court: "Vie privée", icone: "cadenas" },
];
const CLES = PAGES.map((page) => page.cle);

// accueil : la page ouverte quand l'adresse n'en demande aucune
export default function App({ accueil = "verification" }) {
  const route = useRoute(CLES, accueil);
  const [theme, basculerTheme] = useTheme();
  const etatApi = useEtatApi();
  const { historique, ajouter, effacer } = useHistorique();
  const verification = useVerification(ajouter);

  // L'exemple remplace l'affichage, jamais le vrai historique
  const [exemple, setExemple] = useState(false);
  const verifications = useMemo(
    () => (exemple ? donneesExemple() : historique),
    [exemple, historique],
  );

  const page = PAGES.find(({ cle }) => cle === route);
  useEffect(() => {
    document.title = page.nom + " · Face Verification AI";
    window.scrollTo?.(0, 0);
  }, [page]);

  const montreExemple = exemple && (route === "tableau" || route === "historique");

  return (
    <div className="application">
      <Navigation pages={PAGES} route={route} />
      <div className="colonne">
        <BarreHaute titre={page.nom} etatApi={etatApi} theme={theme} onTheme={basculerTheme} />
        {montreExemple && <BandeauExemple onQuitter={() => setExemple(false)} />}
        <main className="page" key={route}>
          {route === "tableau" && (
            <TableauDeBord
              verifications={verifications}
              exemple={exemple}
              onExemple={() => setExemple(true)}
            />
          )}
          {route === "verification" && (
            <Verification verification={verification} etatApi={etatApi} />
          )}
          {route === "historique" && (
            <Historique verifications={verifications} exemple={exemple} onEffacer={effacer} />
          )}
          {route === "fiabilite" && <Fiabilite />}
          {route === "confidentialite" && (
            <Confidentialite nombre={historique.length} onEffacer={effacer} />
          )}
        </main>
      </div>
    </div>
  );
}
