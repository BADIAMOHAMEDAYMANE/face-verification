import numpy as np
import torch
from facenet_pytorch import InceptionResnetV1

from etape4 import calculer_embedding, similarite_cosinus

# 1. Le cosinus, sur des vecteurs dont on connaît la réponse
cas = [
    ([1, 0], [5, 0], 1, "même direction"),
    ([1, 0], [0, 3], 0, "angle droit"),
    ([2, 0], [-1, 0], -1, "directions opposées"),
]
for a, b, attendu, nom in cas:
    score = similarite_cosinus(np.array(a), np.array(b))
    assert abs(score - attendu) < 1e-6, f"{nom} : {attendu} attendu, {score} obtenu"
print("Similarité cosinus : OK")


# 2. La normalisation : un faux modèle montre ce que FaceNet recevrait
def faux_modele(lot):
    assert lot.shape == (1, 3, 160, 160), "Mauvaise forme de tableau"
    return torch.tensor([[lot.min(), lot.max()]])


visage = np.zeros((160, 160, 3), np.uint8)  # moitié noire (0), moitié blanche (255)
visage[80:] = 255
mini, maxi = calculer_embedding(visage, faux_modele)
assert abs(mini + 0.996) < 0.01 and abs(maxi - 0.996) < 0.01, "Normalisation incorrecte"
print("Normalisation : OK")

# 3. Le vrai FaceNet
modele = InceptionResnetV1(pretrained="vggface2").eval()
embedding = calculer_embedding(visage, modele)
assert embedding.shape == (512,), "L'embedding doit contenir 512 nombres"
assert abs(np.linalg.norm(embedding) - 1) < 1e-4
print("Embedding de 512 nombres : OK")

print("Étape 4 réussie !")