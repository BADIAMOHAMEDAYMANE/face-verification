import numpy as np
from facenet_pytorch import MTCNN

from etape1 import lire_image
from etape2 import trouver_visage

detecteur = MTCNN(keep_all=True, min_face_size=40)
photo = lire_image("photos/moi.jpeg")

boite, reperes = trouver_visage(photo, detecteur)
assert boite.shape == (4,) and reperes.shape == (5, 2)
print("Un visage : OK")

cas = {
    "Aucun visage": np.full((300, 300, 3), 128, np.uint8),  # image grise
    "Deux visages": np.hstack([photo, photo]),  # ta photo en double
}
for nom, image in cas.items():
    try:
        trouver_visage(image, detecteur)
    except ValueError as erreur:
        print(nom, ": OK,", erreur)
    else:
        raise AssertionError(f"{nom} : une ValueError était attendue")

print("Étape 2 réussie !")