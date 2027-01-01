// Le seul fichier qui parle à ton API (etape5.py)

const NOMS = { image1: "Photo 1", image2: "Photo 2" };

export async function comparer(photo1, photo2) {
  const formulaire = new FormData();
  formulaire.append("image1", photo1);
  formulaire.append("image2", photo2);

  const reponse = await fetch("/api/verify", { method: "POST", body: formulaire });
  const donnees = await reponse.json().catch(() => null); // null si ce n'est pas du JSON

  if (reponse.ok && donnees) return donnees;
  if (!donnees) {
    throw new Error("L'API ne répond pas. Vérifie le terminal où tourne Uvicorn.");
  }

  const detail = donnees.detail; // { code, message, image }, comme dans etape5.py
  if (detail?.message) {
    throw new Error(NOMS[detail.image] + " : " + detail.message);
  }
  throw new Error("La comparaison a échoué (code " + reponse.status + ").");
}
