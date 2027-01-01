import numpy as np

import etape6

# 1. La lecture des paires
paires = etape6.lire_paires("1\nAnne_A\t1\t2\nAnne_A\t1\tBob_B\t3\n")
assert [paire[0] for paire in paires] == [1, 0]
assert paires[1][2].endswith("Bob_B_0003.jpg")
print("Lecture des paires : OK")

# 2. Les scores, avec de faux embeddings dont on connaît la réponse
faux = {"a": np.array([1.0, 0.0]), "b": np.array([1.0, 0.0]), "c": np.array([0.0, 1.0])}


def faux_embedding(chemin, detecteur, modele):
    if chemin not in faux:
        raise ValueError("Aucun visage trouvé")
    return faux[chemin]


etape6.photo_vers_embedding = faux_embedding
essai = [(1, "a", "b"), (0, "a", "c"), (1, "a", "sans visage")]
labels, scores, refus = etape6.calculer_scores(essai, None, None)
assert len(labels) == len(scores) == 2, "Ajoute un label et un score par paire"
assert labels.tolist() == [1, 0], "Les labels ne sont pas dans le bon ordre"
assert np.allclose(scores, [1, 0]), "Les scores sont incorrects"
assert refus == 1
print("Calcul des scores : OK")

# 3. Les erreurs, comptées à la main au seuil 0,6
labels = np.array([1, 1, 1, 1, 0, 0, 0, 0])
scores = np.array([0.9, 0.6, 0.5, 0.3, 0.7, 0.2, 0.1, 0.0])
fausses_acceptations, faux_rejets = etape6.compter_erreurs(labels, scores, 0.6)
assert fausses_acceptations == 1, f"1 fausse acceptation attendue, {fausses_acceptations} obtenue(s)"
assert faux_rejets == 2, f"2 faux rejets attendus, {faux_rejets} obtenu(s)"
print("Comptage des erreurs : OK")

print("Étape 6 réussie !")