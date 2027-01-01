import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./src/App.jsx";
import { compterParJour, depuis } from "./src/decisions.js";
import { guiderDevantCamera } from "./src/detection.js";
import { CLE } from "./src/hooks/useHistorique.js";

const moi = new File(["x"], "moi.jpeg", { type: "image/jpeg" });
const visage = { x: 0.35, y: 0.3, width: 0.3, height: 0.4, confidence: 0.99 };
const succes = { similarity: 0.8061, threshold: 0.59, same_person: true };
const refus = {
  detail: { code: "invalid_photo", message: "Aucun visage trouvé", image: "image2" },
};

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  delete navigator.mediaDevices;
});

// Une fausse API complète : chaque route a sa réponse
function fausseApi({ verify = [200, succes], faces = [visage] } = {}) {
  const reponses = {
    "/api/verify": verify,
    "/api/detect": [200, { width: 400, height: 300, faces }],
    "/api/openapi.json": [200, { paths: { "/verify": {}, "/detect": {} } }],
  };
  const fetch = vi.fn(async (adresse) => {
    const [status, corps] = reponses[adresse];
    return new Response(JSON.stringify(corps), { status });
  });
  vi.stubGlobal("fetch", fetch);
}

async function aller(page) {
  await act(async () => {
    window.location.hash = "#/" + page;
    window.dispatchEvent(new Event("hashchange"));
  });
}

async function comparerDeuxPhotos(utilisateur) {
  await utilisateur.upload(screen.getByLabelText("Photo 1"), moi);
  await utilisateur.upload(screen.getByLabelText("Photo 2"), moi);
  await utilisateur.click(screen.getByRole("button", { name: "Comparer" }));
}

const fausseCamera = (getUserMedia) =>
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });

test("chaque lien du menu ouvre sa page", async () => {
  fausseApi();
  render(<App accueil="tableau" />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Tableau de bord");
  const menu = screen.getByRole("navigation", { name: "Pages" });
  for (const lien of within(menu).getAllByRole("link")) {
    await aller(lien.getAttribute("href").slice(2));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(lien.getAttribute("aria-label"));
    expect(lien.getAttribute("aria-current")).toBe("page");
  }
});

test("une vérification réussie entre dans l'historique, sans photo ni nom de fichier", async () => {
  fausseApi();
  render(<App />);
  await comparerDeuxPhotos(userEvent.setup());
  await screen.findByText("0,806");

  const [ligne, ...autres] = JSON.parse(localStorage.getItem(CLE));
  expect(autres).toEqual([]);
  expect(Object.keys(ligne).sort()).toEqual(["date", "decision", "id", "score", "seuil"]);
  expect(ligne.decision).toBe("identique");

  await aller("historique");
  expect(screen.getByText("0,806")).toBeTruthy();
});

test("une photo refusée est comptée, une API arrêtée ne l'est pas", async () => {
  fausseApi({ verify: [422, refus] });
  render(<App />);
  await comparerDeuxPhotos(userEvent.setup());
  await screen.findByRole("alert");
  expect(JSON.parse(localStorage.getItem(CLE))[0].decision).toBe("refusee");
  cleanup();

  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 502 })));
  render(<App />);
  await comparerDeuxPhotos(userEvent.setup());
  expect((await screen.findByRole("alert")).textContent).toContain("ne répond pas");
  expect(JSON.parse(localStorage.getItem(CLE))).toEqual([]);
});

test("changer de page garde les photos et le résultat", async () => {
  fausseApi();
  render(<App />);
  await comparerDeuxPhotos(userEvent.setup());
  await screen.findByText("0,806");
  await aller("fiabilite");
  await aller("verification");
  expect(screen.getByAltText("Aperçu de Photo 1")).toBeTruthy();
  expect(screen.getByText("0,806")).toBeTruthy();
});

test("l'exemple est signalé et ne touche pas au vrai historique", async () => {
  fausseApi();
  render(<App accueil="tableau" />);
  const utilisateur = userEvent.setup();
  await utilisateur.click(screen.getByRole("button", { name: /données d'exemple/i }));
  expect(screen.getByText("Données d'exemple.")).toBeTruthy();
  expect(JSON.parse(localStorage.getItem(CLE))).toEqual([]);
  await utilisateur.click(screen.getByRole("button", { name: "Quitter l'exemple" }));
  expect(screen.queryByText("Données d'exemple.")).toBe(null);
});

test("effacer l'historique demande une confirmation", async () => {
  fausseApi();
  const ligne = { id: "1", date: new Date().toISOString(), decision: "identique", score: 0.8, seuil: 0.59 };
  localStorage.setItem(CLE, JSON.stringify([ligne]));
  render(<App accueil="historique" />);
  const utilisateur = userEvent.setup();
  await utilisateur.click(screen.getByRole("button", { name: "Effacer l'historique" }));
  expect(JSON.parse(localStorage.getItem(CLE)).length).toBe(1);
  await utilisateur.click(screen.getByRole("button", { name: "Effacer" }));
  expect(JSON.parse(localStorage.getItem(CLE))).toEqual([]);
});

test("un historique illisible ne bloque pas la page", () => {
  fausseApi();
  localStorage.setItem(CLE, "{abîmé");
  render(<App accueil="tableau" />);
  expect(screen.getByText("Rien pour l'instant.")).toBeTruthy();
});

test("l'état affiché vient de la détection", async () => {
  fausseApi({ faces: [visage, visage] });
  render(<App />);
  await userEvent.setup().upload(screen.getByLabelText("Photo 1"), moi);
  expect(await screen.findByText(/2 visages détectés/)).toBeTruthy();

  const cas = (faces) => guiderDevantCamera(faces && { faces }).etat;
  expect(cas(null)).toBe("inconnu");
  expect(cas([])).toBe("aucun");
  expect(cas([visage])).toBe("ok");
  expect(cas([{ ...visage, width: 0.05 }])).toBe("ajuster");
  expect(cas([{ ...visage, x: 0 }])).toBe("ajuster");
});

test("une caméra refusée est expliquée, et l'import reste possible", async () => {
  fausseApi();
  fausseCamera(async () => {
    throw Object.assign(new Error("refus"), { name: "NotAllowedError" });
  });
  render(<App />);
  const utilisateur = userEvent.setup();
  await utilisateur.click(screen.getAllByRole("button", { name: "Utiliser la caméra" })[0]);
  expect((await screen.findByRole("alert")).textContent).toContain("refusé");
  await utilisateur.upload(screen.getByLabelText("Photo 1"), moi);
  expect(screen.getByAltText("Aperçu de Photo 1")).toBeTruthy();
});

test("quitter la page éteint la caméra, même si elle s'ouvre en retard", async () => {
  fausseApi();
  const stop = vi.fn();
  let accorder;
  fausseCamera(() => new Promise((finir) => (accorder = finir)));
  render(<App />);
  await userEvent.setup().click(screen.getAllByRole("button", { name: "Utiliser la caméra" })[0]);
  await aller("tableau");
  accorder({ getTracks: () => [{ stop }] });
  await waitFor(() => expect(stop).toHaveBeenCalled());
});

test("les jours sont comptés sur la période choisie", () => {
  const maintenant = new Date(2027, 0, 10, 12);
  const le = (jour, decision) => ({ date: new Date(2027, 0, jour, 1).toISOString(), decision });
  const lignes = [le(10, "identique"), le(4, "differente"), le(3, "refusee")];
  expect(depuis(lignes, 7, maintenant).length).toBe(2);
  const jours = compterParJour(lignes, 7, maintenant);
  expect(jours.map((j) => j.total)).toEqual([1, 0, 0, 0, 0, 0, 1]);
});
