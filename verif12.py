"""Vérifie la limite d'utilisation de l'API en ligne. Aucune photo à préparer."""

from fastapi.testclient import TestClient

from etape12 import LIMITES, app

client = TestClient(app, raise_server_exceptions=False)


def verifier(visiteur):
    fichiers = {"image1": b"bonjour", "image2": b"bonjour"}
    return client.post("/verify", files=fichiers, headers={"X-Real-IP": visiteur})


# 1. Jusqu'à la limite, l'API répond comme etape5.py
for _ in range(LIMITES["/verify"]):
    reponse = verifier("visiteur-1")
    assert reponse.status_code == 422, reponse.text
assert "JPEG" in reponse.json()["detail"]["message"]
print("Sous la limite : OK")

# 2. Un essai de plus est refusé, avec un message clair
reponse = verifier("visiteur-1")
assert reponse.status_code == 429, f"429 attendu, {reponse.status_code} obtenu"
print("Limite dépassée : OK,", reponse.json()["detail"]["message"])

# 3. Les autres visiteurs et les autres routes ne sont pas bloqués
assert verifier("visiteur-2").status_code == 422
detection = client.post("/detect", files={"image": b"x"}, headers={"X-Real-IP": "visiteur-1"})
assert detection.status_code == 422
assert client.get("/openapi.json").status_code == 200
print("Autres visiteurs et autres routes : OK")

print("Étape 12 réussie !")
