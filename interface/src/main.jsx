import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Les styles communs d'abord : ceux des pages peuvent les préciser
import "./styles.css";
import "./styles/structure.css";
import "./styles/tableau.css";
import "./styles/verification.css";
import App from "./App.jsx";

// Place le composant App dans la balise « root » de index.html
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App accueil="tableau" />
  </StrictMode>,
);
