import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";
import App from "./src/App.jsx";

afterEach(cleanup);

// De faux fichiers : seuls leur nom et leur type comptent ici
const jpeg = new File(["x"], "moi.jpeg", { type: "image/jpeg" });
const pdf = new File(["x"], "cv.pdf", { type: "application/pdf" });

const champ = (nom) => screen.queryByLabelText(nom);
const apercu = (nom) => screen.queryByAltText("Aperçu de " + nom);
const message = () => screen.queryByRole("alert")?.textContent ?? "";

function ouvrirPage() {
  render(<App />);
  // applyAccept: false permet d'essayer aussi un mauvais format
  return userEvent.setup({ applyAccept: false });
}

test("(1) la page propose deux photos", () => {
  ouvrirPage();
  expect(champ("Photo 1") !== null, "Le champ « Photo 1 » manque").toBe(true);
  expect(champ("Photo 2") !== null, "Le champ « Photo 2 » manque").toBe(true);
});

test("(2) un PDF est refusé avec un message", async () => {
  const utilisateur = ouvrirPage();
  await utilisateur.upload(champ("Photo 1"), pdf);
  expect(message() !== "", "Un PDF doit afficher un message d'erreur").toBe(true);
  expect(apercu("Photo 1"), "Un PDF ne doit pas avoir d'aperçu").toBe(null);
});

test("(3) une photo JPEG s'affiche", async () => {
  const utilisateur = ouvrirPage();
  await utilisateur.upload(champ("Photo 1"), jpeg);
  expect(apercu("Photo 1") !== null, "L'aperçu de « Photo 1 » manque").toBe(true);
  const adresse = apercu("Photo 1").getAttribute("src") ?? "";
  expect(adresse.startsWith("blob:"), "L'image doit utiliser src={apercu}").toBe(true);
  expect(message(), "Une photo JPEG ne doit pas afficher d'erreur").toBe("");
});

test("(1, 2 et 3) les deux photos sont indépendantes", async () => {
  const utilisateur = ouvrirPage();
  expect(champ("Photo 2") !== null, "Le champ « Photo 2 » manque").toBe(true);
  await utilisateur.upload(champ("Photo 2"), jpeg);
  expect(apercu("Photo 2") !== null, "L'aperçu de « Photo 2 » manque").toBe(true);
  expect(apercu("Photo 1"), "Photo 2 ne doit pas remplir Photo 1 : vérifie photo2 et setPhoto2").toBe(null);

  await utilisateur.upload(champ("Photo 2"), pdf);
  expect(apercu("Photo 2"), "Un PDF doit retirer l'ancienne photo : appelle onChoisir(null)").toBe(null);
});
