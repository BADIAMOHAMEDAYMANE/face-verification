import struct
import zlib
from pathlib import Path

import cv2
import numpy as np
from fastapi.testclient import TestClient

from etape5 import app

client = TestClient(app, raise_server_exceptions=False)  # un faux navigateur


def comparer(octets1, octets2):
    return client.post("/verify", files={"image1": octets1, "image2": octets2})


def png_geant(cote):
    """Tout petit fichier qui annonce une image de cote x cote pixels."""

    def bloc(nom, contenu):
        somme = struct.pack(">I", zlib.crc32(nom + contenu))
        return struct.pack(">I", len(contenu)) + nom + contenu + somme

    entete = struct.pack(">IIBBBBB", cote, cote, 8, 2, 0, 0, 0)
    blocs = bloc(b"IHDR", entete) + bloc(b"IDAT", zlib.compress(b"")) + bloc(b"IEND", b"")
    return b"\x89PNG\r\n\x1a\n" + blocs


moi = Path("photos/moi.jpeg").read_bytes()
moi2 = Path("photos/moi2.jpeg").read_bytes()

# 1. Deux bonnes photos
reponse = comparer(moi, moi2)
assert reponse.status_code == 200, reponse.text
resultat = reponse.json()
assert set(resultat) == {"similarity", "threshold", "same_person"}, resultat
assert resultat["same_person"] == (resultat["similarity"] >= resultat["threshold"])
print("Comparaison : OK,", resultat)

# 2. De mauvaises photos : l'API doit dire laquelle et pourquoi
grise = cv2.imencode(".png", np.full((300, 300, 3), 128, np.uint8))[1].tobytes()
cas = {
    "Sans visage": (grise, "visage"),
    "Pas une photo": (b"bonjour", "JPEG"),
    "Plus de 10 Mo": (b"x" * (10 * 1024 * 1024 + 1), "10 Mo"),
    "Trop de pixels": (png_geant(7200), ""),
}
for nom, (octets, extrait) in cas.items():
    reponse = comparer(moi, octets)
    assert reponse.status_code == 422, f"{nom} : 422 attendu, {reponse.status_code} obtenu"
    detail = reponse.json()["detail"]
    assert detail["image"] == "image2" and extrait in detail["message"], detail
    if nom == "Trop de pixels":
        assert "endommagée" not in detail["message"], "La limite MAX_PIXELS manque"
    print(nom, ": OK,", detail["message"])

# 3. Une photo oubliée : FastAPI répond tout seul
assert client.post("/verify", files={"image1": moi}).status_code == 422
print("Photo manquante : OK")

print("Étape 5 réussie !")