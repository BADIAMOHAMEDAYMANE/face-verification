from io import BytesIO

import cv2
import numpy as np
from facenet_pytorch import MTCNN, InceptionResnetV1
from fastapi import FastAPI, HTTPException, UploadFile
from PIL import Image
from starlette.formparsers import MultiPartParser

from etape2 import CONFIANCE_MIN, trouver_visage
from etape3 import aligner_visage
from etape4 import SEUIL, calculer_embedding, similarite_cosinus

MAX_OCTETS = 10 * 1024 * 1024  # 10 Mo par photo
MAX_PIXELS = 50_000_000  # 50 mégapixels
MAX_COTE = 1600  # les grandes photos sont réduites, pour aller plus vite

# Par défaut, un envoi de plus de 1 Mo passe par un fichier temporaire sur le disque.
# On relève cette limite pour que les photos restent en mémoire.
MultiPartParser.spool_max_size = 2 * MAX_OCTETS

app = FastAPI(title="Vérification faciale")

# Chargés une seule fois, au démarrage : c'est l'opération la plus lente
detecteur = MTCNN(keep_all=True, min_face_size=40)
modele = InceptionResnetV1(pretrained="vggface2").eval()


def decoder_image(octets):
    """Comme lire_image, mais à partir des octets reçus au lieu d'un chemin."""
    if len(octets) > MAX_OCTETS:
        raise ValueError("La photo dépasse 10 Mo")

    # Pillow lit seulement l'en-tête du fichier : le format et les dimensions
    try:
        with Image.open(BytesIO(octets), formats=["JPEG", "PNG", "WEBP"]) as entete:
            largeur, hauteur = entete.size
    except (OSError, Image.DecompressionBombError):
        raise ValueError("Le fichier n'est pas une photo JPEG, PNG ou WebP valide")

    # À TOI (1) : si l'image a plus de MAX_PIXELS pixels, lève une ValueError
    if largeur * hauteur > MAX_PIXELS:
        raise ValueError("La photo dépasse 50 mégapixels")

    image = cv2.imdecode(np.frombuffer(octets, np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("La photo est endommagée")

    echelle = MAX_COTE / max(image.shape[:2])
    if echelle < 1:
        image = cv2.resize(
            image, None, fx=echelle, fy=echelle, interpolation=cv2.INTER_AREA
        )
    return cv2.cvtColor(image, cv2.COLOR_BGR2RGB)


def octets_vers_embedding(octets):
    image = decoder_image(octets)
    boite, reperes = trouver_visage(image, detecteur)
    visage = aligner_visage(image, boite, reperes)
    return calculer_embedding(visage, modele)


@app.post("/verify")
def verify(image1: UploadFile, image2: UploadFile):
    embeddings = []
    for nom, photo in [("image1", image1), ("image2", image2)]:
        try:
            embeddings.append(octets_vers_embedding(photo.file.read()))
        except ValueError as erreur:
            detail = {"code": "invalid_photo", "message": str(erreur), "image": nom}
            raise HTTPException(status_code=422, detail=detail)

    score = float(similarite_cosinus(embeddings[0], embeddings[1]))
    return {
        "similarity": score,
        "threshold": SEUIL,
        "same_person": score >= SEUIL
    }


@app.post("/detect")
def detect(image: UploadFile):
    """Dit où sont les visages, pour guider la personne dans l'interface.

    Rien n'est comparé ici : même détecteur et même confiance minimale que /verify,
    mais aucun embedding n'est calculé et la photo n'est pas gardée.
    """
    try:
        pixels = decoder_image(image.file.read())
    except ValueError as erreur:
        detail = {"code": "invalid_photo", "message": str(erreur), "image": "image"}
        raise HTTPException(status_code=422, detail=detail)

    hauteur, largeur = pixels.shape[:2]
    boites, scores = detecteur.detect(pixels)
    visages = []
    if boites is not None:
        for boite, confiance in zip(boites, scores):
            if confiance < CONFIANCE_MIN:
                continue
            # Positions entre 0 et 1 : elles restent justes quelle que soit la taille affichée
            x1, x2 = np.clip(boite[[0, 2]] / largeur, 0, 1)
            y1, y2 = np.clip(boite[[1, 3]] / hauteur, 0, 1)
            visages.append(
                {
                    "x": float(x1),
                    "y": float(y1),
                    "width": float(x2 - x1),
                    "height": float(y2 - y1),
                    "confidence": float(confiance),
                }
            )
    return {"width": largeur, "height": hauteur, "faces": visages}
