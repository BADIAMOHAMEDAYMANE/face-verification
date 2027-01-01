# Vérification faciale avec FaceNet

Cette application compare deux photos de visages, fournies volontairement, et indique si
elles montrent **probablement** la même personne. Elle n'identifie personne : elle ne
cherche pas un visage dans une base.

C'est un prototype réalisé pour apprendre la vision par ordinateur et le Deep Learning.
Il n'est pas prévu pour contrôler un accès réel.

**En bref :** pendant le test, aucune des 400 paires de personnes différentes n'a été
acceptée, et 357 des 373 paires de la même personne ont été reconnues. 227 autres paires
n'ont pas eu de score ([résultats](#résultats), [limites](#limites)).

**Technologies :** Python, OpenCV, PyTorch, FaceNet, FastAPI, scikit-learn et React.

## Démonstration

**Application en ligne :** <https://coach-kine.francecentral.cloudapp.azure.com/face-verification/>

L'accès est protégé par un mot de passe, à demander à l'auteur. Le serveur n'est pas allumé en
permanence : si la page ne répond pas, regarde la vidéo ci-dessous.

[![Démonstration animée : deux photos de la même personne obtiennent 0,805, deux personnes différentes 0,099, et une image de la Terre est refusée faute de visage](video/demo-face-verification.gif)](video/demo-face-verification.mp4)

[Voir la vidéo en meilleure qualité](video/demo-face-verification.mp4) (39 secondes, sans son).

La vidéo montre trois essais : deux photos de la même personne (score 0,805), deux personnes
différentes (0,099) et une image sans visage, refusée.

*Photos : NASA, NASA / Bill Stafford, NASA / Bill Ingalls. La NASA n'a ni approuvé ni soutenu
ce projet.*

## Fonctionnement

1. **Lecture** : OpenCV et Pillow vérifient et décodent la photo.
2. **Détection** : MTCNN cherche le visage. Une photo où il trouve zéro ou plusieurs
   visages est refusée.
3. **Alignement** : le visage est redressé selon les yeux, puis recadré en 160 x 160.
4. **Embedding** : FaceNet, pré-entraîné sur VGGFace2, résume le visage en 512 nombres.
5. **Comparaison** : la similarité cosinus mesure si les deux listes de nombres se
   ressemblent. À partir de **0,59**, la réponse est « probablement la même personne ».

La page React envoie les photos à l'API FastAPI, qui fait tous les calculs.

L'interface propose un tableau de bord, la vérification (photo importée ou prise avec la
caméra), l'historique, la fiabilité mesurée et une page de confidentialité. Devant la
caméra, le cadre cyan montre le visage réellement trouvé par MTCNN. Un thème clair, un thème
sombre et une version mobile sont inclus.

## Installation

Il faut Python 3.11 ou 3.12 et Node.js 22.12 ou plus récent. Le projet a été développé sur
un MacBook, avec Python 3.12 et Node.js 24.

Récupère le projet, puis installe la partie Python :

```bash
git clone https://github.com/BADIAMOHAMEDAYMANE/face-verification.git
cd face-verification
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Installe ensuite l'interface :

```bash
cd interface
npm install
cd ..
```

## Lancement

Il faut deux terminaux, ouverts à la racine du projet.

Terminal 1, l'API :

```bash
source .venv/bin/activate
uvicorn etape5:app
```

Au premier lancement, les poids de FaceNet sont téléchargés : il faut donc Internet.

Terminal 2, la page :

```bash
cd interface
npm run dev
```

Ouvre ensuite <http://localhost:5173>. La documentation interactive de l'API est sur
<http://127.0.0.1:8000/docs>.

### Mise en ligne

L'application peut aussi tourner sur un serveur, avec Docker, derrière un mot de passe. La marche
à suivre est dans [deploiement/DEPLOIEMENT.md](deploiement/DEPLOIEMENT.md).

### Format de l'API

`POST /verify` reçoit deux fichiers, `image1` et `image2` : JPEG, PNG ou WebP, 10 Mo et
50 mégapixels au maximum par photo. Exemple de réponse :

```json
{"similarity": 0.806, "threshold": 0.59, "same_person": true}
```

Si une photo est refusée, l'API répond avec le code 422 et précise laquelle et pourquoi.

`POST /detect` reçoit une seule photo, `image`, et renvoie la position des visages trouvés,
entre 0 et 1. Il sert à guider la personne dans l'interface et ne compare rien.

## Tests

Chaque étape a son fichier de vérification. À la racine, avec `.venv` activé :

| Commande | Ce qui est vérifié | À préparer |
|---|---|---|
| `python verif1.py` | Lecture d'une image | Rien |
| `python verif2.py` | Détection du visage | `photos/moi.jpeg` |
| `python verif3.py` | Alignement | Rien |
| `python verif4.py` | Embedding et similarité | Rien |
| `python verif5.py` | API | `photos/moi.jpeg` et `photos/moi2.jpeg` |
| `python verif6.py` | Comptage des erreurs | Rien |
| `python verif7.py` | Choix du seuil | LFW (181 Mo), téléchargé par `python etape6.py` |
| `python verif8.py` | Mesures et rapport | LFW, puis les scores, calculés par `python etape7.py test` |
| `python verif11.py` | Détection pour l'interface | `photos/moi.jpeg` |
| `python verif12.py` | Limite d'utilisation de la version en ligne | Rien |

Le dépôt ne contient aucune photo de personne à utiliser pour les tests. Pour `verif2.py`, `verif5.py` et
`verif11.py`, crée le dossier `photos/` et places-y deux photos de toi, nommées
`moi.jpeg` et `moi2.jpeg`, avec un seul visage sur chacune. `etape6.py` et `etape7.py` affichent un graphique : ferme sa
fenêtre pour que le programme se termine.

Dans le dossier `interface`, sans lancer l'API :

```bash
npm run verif9
npm run verif10
npm run verif11
npm run verif12
```

## Résultats

Le seuil a été réglé sur 2 200 paires de photos de *Labeled Faces in the Wild* (LFW), puis
testé sur 1 000 autres paires, sans aucune personne en commun. La limite de 0,1 % de
fausses acceptations au réglage a été fixée avant le test.

| Mesure sur les paires de test, au seuil 0,59 | Résultat |
|---|---|
| Fausses acceptations | 0 sur 400 |
| Faux rejets | 16 sur 373 (4,29 %) |
| Précision | 100 % |
| Rappel | 95,71 % |
| AUC | 0,9988 |
| Paires sans score, non comptées ci-dessus | 227 sur 1 000 |

![Répartition des scores des paires de test](evaluation.png)

Zéro erreur sur 400 paires ne veut pas dire zéro erreur possible : le taux réel de fausses
acceptations pourrait aller jusqu'à environ 0,75 % (confiance de 95 %). La méthode complète
est dans [RAPPORT.md](RAPPORT.md).

## Limites

- **Photos de groupe.** Le refus dépend de ce que MTCNN détecte. Une photo de terrasse avec
  une foule a été acceptée, avec un score de -0,253, au lieu d'être refusée : un seul visage
  a été retenu. On ne sait pas si c'était une vraie personne ou une fausse détection.
- **Photos refusées.** Pendant le test, 22,7 % des paires n'ont pas eu de score, car une
  photo montrait zéro ou plusieurs visages.
- **Ressemblances.** Deux personnes différentes ont obtenu 0,489 lors d'un essai : le score
  peut être élevé sans qu'il s'agisse de la même personne.
- **Biais.** Aucun taux d'erreur n'a été mesuré par groupe (âge, genre, origine).
- **Pas de preuve d'identité.** Le score n'est pas un pourcentage de certitude, et rien ne
  vérifie qu'une vraie personne est devant l'appareil.

## Protection des photos

- Utilise seulement des photos fournies avec l'accord des personnes.
- L'API garde les photos et les embeddings en mémoire, le temps du calcul. Le code ne les
  enregistre pas sur le disque.
- Quand la caméra est ouverte, la page envoie régulièrement une petite image à l'API pour
  trouver le visage. Ces images ne sont pas gardées.
- L'historique reste dans le navigateur : date, décision et score, sans photo ni nom de
  fichier. Un bouton permet de l'effacer.
- Avec les commandes de la partie Lancement, l'API et la page tournent sur ton ordinateur et les
  photos n'en sortent pas.
- Dans la version en ligne, les photos sont envoyées à un serveur. La page demande donc un mot de
  passe, puis l'accord de la personne avant tout envoi.
- `.gitignore` exclut le dossier `photos/`, les scores, les embeddings, et toutes les images et
  vidéos sauf trois fichiers : le graphique `evaluation.png` et la démonstration (`.gif` et
  `.mp4`) du dossier `video/`, filmée avec des photos de la NASA.
- LFW est téléchargé hors du projet, dans `~/scikit_learn_data`, et n'est pas publié ici.

## Organisation

| Fichiers | Rôle |
|---|---|
| `etape1.py` à `etape4.py` | Lecture, détection, alignement, embedding et similarité |
| `etape5.py` | API FastAPI |
| `etape12.py` | La même API, avec une limite d'utilisation, pour la version en ligne |
| `etape6.py` à `etape8.py` | Évaluation, choix du seuil, mesures finales |
| `verif1.py` à `verif8.py`, `verif11.py`, `verif12.py` | Vérification de chaque étape |
| `interface/` | Page React et ses tests |
| `deploiement/` | Fichiers Docker et guide de mise en ligne |
| `video/` | Démonstration, en `.gif` et en `.mp4` |
| `RAPPORT.md` | Rapport d'évaluation |
