"""Vérifie /detect, la route qui guide la personne devant la caméra."""

from pathlib import Path

import cv2
import numpy as np
from fastapi.testclient import TestClient

from etape5 import app

client = TestClient(app, raise_server_exceptions=False)


def detecter(octets):
    return client.post("/detect", files={"image": octets})


# 1. Une photo avec un seul visage
reponse = detecter(Path("photos/moi.jpeg").read_bytes())
assert reponse.status_code == 200, reponse.text
visages = reponse.json()["faces"]
assert len(visages) == 1, f"1 visage attendu, {len(visages)} obtenu"
v = visages[0]
assert 0 <= v["x"] < v["x"] + v["width"] <= 1.0001, v
assert 0 <= v["y"] < v["y"] + v["height"] <= 1.0001, v
print("Un visage : OK, confiance", round(v["confidence"], 3))

# 2. Une image sans visage : ce n'est pas une erreur, la liste est vide
grise = cv2.imencode(".png", np.full((300, 300, 3), 128, np.uint8))[1].tobytes()
reponse = detecter(grise)
assert reponse.status_code == 200 and reponse.json()["faces"] == [], reponse.text
print("Aucun visage : OK")

# 3. Un fichier qui n'est pas une photo
reponse = detecter(b"bonjour")
assert reponse.status_code == 422 and "JPEG" in reponse.json()["detail"]["message"]
print("Pas une photo : OK")

print("Étape 11 (API) réussie !")
