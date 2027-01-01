# L'image de l'API : Python, PyTorch, FaceNet et nos fichiers etape*.py
FROM python:3.12-slim

WORKDIR /app
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 TORCH_HOME=/modele MPLCONFIGDIR=/tmp

# PyTorch sans carte graphique : plusieurs Go de moins que la version par défaut sous Linux
RUN pip install --no-cache-dir --no-deps \
    --index-url https://download.pytorch.org/whl/cpu \
    torch==2.2.2 torchvision==0.17.2

# Le reste vient de requirements.txt, sauf ce qui ne sert qu'à l'évaluation et aux tests
COPY requirements.txt .
RUN grep -vE '^(scipy|scikit-learn|httpx)==' requirements.txt > api.txt \
    && pip install --no-cache-dir -r api.txt

# Les poids de FaceNet sont téléchargés maintenant, une fois pour toutes.
# chmod : le compte « visage », créé plus bas, doit pouvoir les lire
RUN python -c "from facenet_pytorch import InceptionResnetV1; InceptionResnetV1(pretrained='vggface2')" \
    && chmod -R a+rX /modele

# --chmod : sur un Mac, ces fichiers peuvent être lisibles par toi seul, et pas par « visage »
COPY --chmod=644 etape1.py etape2.py etape3.py etape4.py etape5.py etape12.py ./

# Un compte sans droits : l'API n'a pas besoin d'être administrateur
RUN useradd --system visage
USER visage

# --no-access-log : les adresses des visiteurs ne sont pas écrites dans les journaux
CMD ["uvicorn", "etape12:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log"]
