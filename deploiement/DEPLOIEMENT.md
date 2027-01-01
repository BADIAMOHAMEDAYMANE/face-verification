# Mettre l'application en ligne

L'application s'installe sur la machine Azure de Coach Kiné, à côté de Coach Kiné, avec la même
méthode : Docker Compose et Caddy. Elle aura cette adresse :

`https://<domaine>/face-verification/`

`<domaine>` est le nom de la machine, déjà utilisé par l'API de Coach Kiné. Il n'est pas écrit ici,
car ce dépôt est public.

```
navigateur ──HTTPS──> Caddy de Coach Kiné ──> page (Caddy, mot de passe) ──> api (FaceNet)
                              └──> API de Coach Kiné, comme aujourd'hui
```

La page et l'API ont la même adresse : il n'y a donc rien à régler pour CORS. Le HTTPS est déjà en
place, et il est obligatoire pour la caméra.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `etape12.py` | L'API de `etape5.py`, avec une limite d'utilisation |
| `deploiement/api.Dockerfile` | Recette de l'image de l'API : Python, PyTorch sans carte graphique, FaceNet |
| `deploiement/page.Dockerfile` | Recette de l'image de la page : React compilé, servi par Caddy |
| `deploiement/Caddyfile` | Demande le mot de passe, sert la page, transmet les photos à l'API |
| `deploiement/compose.yaml` | Décrit les deux conteneurs et leurs limites de mémoire |
| `deploiement/compose.local.yaml` | En plus, pour un essai sur ton Mac |
| `deploiement/compose.vm.yaml` | En plus, pour la machine Azure |
| `deploiement/exemple.env` | Modèle des réglages. Le vrai `.env` n'est jamais publié |
| `.dockerignore` | Empêche `photos/` et `.env` d'entrer dans les images |

Sur ton Mac, `uvicorn etape5:app` et `npm run dev` marchent comme avant.

## 1. Essayer sur ton Mac

Il faut Docker Desktop, ouvert. À la racine du projet :

```bash
cp deploiement/exemple.env .env
docker run --rm -it caddy:2-alpine caddy hash-password
```

La deuxième commande demande un mot de passe et affiche sa version hachée. Choisis un mot de passe
long, que tu n'utilises nulle part ailleurs. Dans `.env` :

- `CHEMIN=/` pour cet essai ; avec une autre valeur, la page reste blanche sur ton Mac. Après un changement
  de `CHEMIN`, relance la commande avec `--build` ;
- `CONTACT=` l'adresse e-mail à montrer aux visiteurs ;
- `MOT_DE_PASSE_HACHE='...'` la version hachée, **entre apostrophes**.

Puis :

```bash
docker compose --env-file .env -f deploiement/compose.yaml -f deploiement/compose.local.yaml up -d --build --wait
```

La première construction est longue. Ouvre ensuite <http://localhost:8090>. Pour arrêter :

```bash
docker compose --env-file .env -f deploiement/compose.yaml -f deploiement/compose.local.yaml down
```

## 2. Installer sur la machine Azure

Envoie d'abord ces fichiers sur GitHub. Démarre ensuite la machine depuis le portail Azure,
connecte-toi en SSH et vérifie la place libre :

```bash
free -h
df -h /
```

Il faut au moins 2 Go de mémoire « available » et 8 Go de disque « Avail ». Sinon, arrête-toi là.

```bash
sudo git clone https://github.com/BADIAMOHAMEDAYMANE/face-verification.git /opt/face-verification
cd /opt/face-verification
sudo cp deploiement/exemple.env .env
sudo chmod 600 .env
sudo nano .env
```

Remplis `.env` comme sur ton Mac, mais garde `CHEMIN=/face-verification/`. Puis :

```bash
sudo docker compose --env-file .env -f deploiement/compose.yaml -f deploiement/compose.vm.yaml up -d --build --wait
```

À ce stade, l'application tourne, mais personne ne peut encore la voir.

## 3. Ouvrir l'adresse dans le Caddy de Coach Kiné

Cette étape modifie Coach Kiné : préviens ton équipe avant. Dans `infra/Caddyfile` du dépôt
Coach-Kine, ajoute ces lignes juste avant `reverse_proxy backend:8000` :

```
	# Prototype Face Verification, sur la même machine (/opt/face-verification)
	redir /face-verification /face-verification/
	handle_path /face-verification/* {
		reverse_proxy face-verification-page:80
	}
```

Passe par une pull request, comme d'habitude. Ne modifie pas le fichier directement sur la machine :
le prochain déploiement de Coach Kiné l'effacerait. Après la fusion, le déploiement automatique
relance Caddy, avec une coupure de quelques secondes.

## 4. Vérifier

1. L'adresse de l'application demande un identifiant et un mot de passe.
2. Dans « Confidentialité », la page dit que les photos quittent l'appareil, avec ton contact.
3. Dans « Vérification », rien n'est possible avant d'avoir coché la case.
4. Une comparaison donne un score, et la caméra s'ouvre.
5. Coach Kiné marche toujours : `https://<domaine>/health`

## Mettre à jour, arrêter, retirer

À lancer sur la machine, dans `/opt/face-verification`.

```bash
# Mettre à jour après un push
sudo git pull
sudo docker compose --env-file .env -f deploiement/compose.yaml -f deploiement/compose.vm.yaml up -d --build --wait

# Lire les derniers messages
sudo docker compose --env-file .env -f deploiement/compose.yaml -f deploiement/compose.vm.yaml logs --tail 50

# Arrêter : l'adresse répond alors « 502 », Coach Kiné continue
sudo docker compose --env-file .env -f deploiement/compose.yaml -f deploiement/compose.vm.yaml down
```

Pour tout retirer, enlève aussi le bloc du `Caddyfile` de Coach Kiné.

## À savoir

- **Horaires.** La machine n'est pas allumée en permanence. Démarre-la avant chaque démonstration.
  L'application repart toute seule avec elle.
- **Coût.** L'application n'ajoute pas de machine. Elle consomme le même crédit étudiant, tant que la
  machine est allumée.
- **Limites.** 20 comparaisons et 300 détections par minute et par visiteur, un calcul à la fois.
- **Photos.** Elles ne sont pas enregistrées : le disque du conteneur de l'API est en lecture seule.
- **Mot de passe.** Donne-le seulement aux personnes invitées. Pour le changer, modifie `.env` et
  relance la commande de mise à jour.
- **Données biométriques.** La case d'accord et le mot de passe réduisent les risques, mais ne
  suffisent pas à garantir la conformité à la loi. Pour un usage au-delà d'une démonstration, demande
  l'avis de ton école.
