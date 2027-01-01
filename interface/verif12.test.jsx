import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./src/App.jsx";
import { comparer } from "./src/api.js";

const moi = new File(["x"], "moi.jpeg", { type: "image/jpeg" });
const CASE = /J'accepte que mes photos/;
let fetch;

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
  fetch = vi.fn(async () => new Response(JSON.stringify({ faces: [] })));
  vi.stubGlobal("fetch", fetch);
  vi.stubEnv("VITE_EN_LIGNE", "oui");
  vi.stubEnv("VITE_CONTACT", "contact@exemple.fr");
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const envois = () => fetch.mock.calls.filter(([, options]) => options?.method === "POST").length;

test("en ligne, aucune photo ne part avant l'accord, même par glisser-déposer", async () => {
  const { container } = render(<App />);
  expect(screen.getByRole("checkbox", { name: CASE }).checked).toBe(false);
  expect(screen.getByLabelText("Photo 1").closest("fieldset").disabled).toBe(true);

  const viseur = container.querySelector(".viseur");
  const depot = createEvent.drop(viseur);
  Object.defineProperty(depot, "dataTransfer", { value: { files: [moi] } });
  await act(async () => void fireEvent(viseur, depot));
  expect(screen.queryByAltText("Aperçu de Photo 1")).toBe(null);
  expect(envois()).toBe(0);
});

test("cocher permet d'ajouter une photo, décocher la retire", async () => {
  const utilisateur = userEvent.setup();
  render(<App />);
  await utilisateur.click(screen.getByRole("checkbox", { name: CASE }));
  await utilisateur.upload(screen.getByLabelText("Photo 1"), moi);
  expect(screen.getByAltText("Aperçu de Photo 1")).toBeTruthy();
  expect(envois()).toBe(1);

  await utilisateur.click(screen.getByRole("checkbox", { name: CASE }));
  expect(screen.queryByAltText("Aperçu de Photo 1")).toBe(null);
});

test("la page Confidentialité dit la vérité dans les deux modes", () => {
  render(<App accueil="confidentialite" />);
  expect(screen.getByText(/tes photos quittent ton appareil/)).toBeTruthy();
  expect(screen.getByText("contact@exemple.fr")).toBeTruthy();
  cleanup();

  vi.stubEnv("VITE_EN_LIGNE", "");
  render(<App accueil="confidentialite" />);
  expect(screen.getByText(/ne quittent pas ta machine/)).toBeTruthy();
});

test("sur ton Mac, aucun accord n'est demandé", () => {
  vi.stubEnv("VITE_EN_LIGNE", "");
  render(<App />);
  expect(screen.queryByRole("checkbox")).toBe(null);
  expect(screen.getByLabelText("Photo 1").closest("fieldset").disabled).toBe(false);
});

test("trop d'essais : le message du serveur s'affiche tel quel", async () => {
  const detail = { code: "too_many_requests", message: "Trop d'essais. Réessaie dans une minute." };
  fetch.mockImplementation(async () => new Response(JSON.stringify({ detail }), { status: 429 }));
  await expect(comparer(moi, moi)).rejects.toThrow(/^Trop d'essais/);
});
