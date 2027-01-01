import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import App from "./src/App.jsx";
import Resultat from "./src/Resultat.jsx";
import { comparer } from "./src/api.js";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const moi = new File(["x"], "moi.jpeg", { type: "image/jpeg" });
const moi2 = new File(["x"], "moi2.jpeg", { type: "image/jpeg" });
const succes = { similarity: 0.8061, threshold: 0.59, same_person: true };
const refus = {
  detail: { code: "invalid_photo", message: "Aucun visage trouvé", image: "image2" },
};

// Remplace ton API par une fausse réponse : ces vérifications marchent sans Uvicorn
function fausseApi(status, corps) {
  const fetch = vi.fn(async () => new Response(corps && JSON.stringify(corps), { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

async function messageErreur() {
  try {
    await comparer(moi, moi2);
  } catch (erreur) {
    return erreur.message;
  }
  return "";
}

const bouton = () => screen.queryByRole("button", { name: /compar/i });

test("(1) les deux photos sont envoyées à l'API", async () => {
  const fetch = fausseApi(200, succes);
  await comparer(moi, moi2);
  const [adresse, { body }] = fetch.mock.calls[0];
  expect(adresse).toBe("/api/verify");
  expect(body.get("image1")?.name, "image1 doit contenir photo1").toBe("moi.jpeg");
  expect(body.get("image2")?.name, "image2 doit contenir photo2").toBe("moi2.jpeg");
});

test("(2) une photo refusée est expliquée", async () => {
  fausseApi(422, refus);
  const message = await messageErreur();
  expect(message, "Le message doit dire quelle photo : utilise NOMS").toContain("Photo 2");
  expect(message, "Le message de l'API manque").toContain("Aucun visage trouvé");
});

test("une API éteinte est signalée", async () => {
  fausseApi(502, null);
  expect(await messageErreur()).toContain("ne répond pas");
});

test("(3) la décision reste prudente", () => {
  const phrases = [true, false].map((same_person) => {
    render(<Resultat resultat={{ ...succes, same_person }} />);
    const phrase = screen.getByRole("heading").textContent;
    cleanup();
    return phrase;
  });
  for (const phrase of phrases) {
    expect(phrase, "La phrase doit contenir « probablement »").toMatch(/probablement/i);
  }
  expect(phrases[0] !== phrases[1], "Les deux décisions doivent être différentes").toBe(true);
});

test("App : les photos, le bouton et le résultat fonctionnent ensemble", async () => {
  fausseApi(200, succes);
  const utilisateur = userEvent.setup();
  render(<App />);
  expect(bouton() !== null, "Le bouton manque : fais les changements dans App.jsx").toBe(true);

  await utilisateur.upload(screen.getByLabelText("Photo 1"), moi);
  expect(bouton().disabled, "Le bouton doit attendre les deux photos").toBe(true);
  await utilisateur.upload(screen.getByLabelText("Photo 2"), moi2);
  expect(bouton().disabled, "Avec deux photos, le bouton doit être actif").toBe(false);

  await utilisateur.click(bouton());
  expect((await screen.findByText("0,806")) !== null).toBe(true);

  await utilisateur.upload(screen.getByLabelText("Photo 1"), moi2);
  expect(screen.queryByText("0,806"), "Une nouvelle photo doit effacer l'ancien résultat").toBe(null);
});

test("App : une erreur de l'API s'affiche", async () => {
  fausseApi(422, refus);
  const utilisateur = userEvent.setup();
  render(<App />);
  expect(bouton() !== null, "Le bouton manque : fais les changements dans App.jsx").toBe(true);
  await utilisateur.upload(screen.getByLabelText("Photo 1"), moi);
  await utilisateur.upload(screen.getByLabelText("Photo 2"), moi2);
  await utilisateur.click(bouton());
  const message = (await screen.findByRole("alert")).textContent;
  expect(message.length > 0, "Le message d'erreur est vide").toBe(true);
  expect(bouton().disabled, "On doit pouvoir réessayer après une erreur").toBe(false);
});
