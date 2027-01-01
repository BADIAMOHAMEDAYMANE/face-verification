"""L'API en ligne : celle de etape5.py, avec une limite d'utilisation.

Sur ton Mac, rien ne change : « uvicorn etape5:app ».
Sur le serveur, Docker lance « uvicorn etape12:app » (voir deploiement/).
"""

import asyncio
import time
from collections import defaultdict, deque

from starlette.responses import JSONResponse

from etape5 import app

FENETRE = 60  # secondes
# Nombre de requêtes acceptées par visiteur et par minute.
# La caméra appelle /detect plusieurs fois par seconde : sa limite est donc plus haute.
LIMITES = {"/verify": 20, "/detect": 300}
MAX_ATTENTE = 8  # requêtes présentes en même temps, calcul en cours compris


def refuser(statut, code, message):
    detail = {"code": code, "message": message}
    return JSONResponse({"detail": detail}, statut, headers={"Retry-After": "60"})


class LimiteUtilisation:
    """Se place devant l'API : compte les requêtes, et n'en laisse calculer qu'une à la fois."""

    def __init__(self, app):
        self.app = app
        self.passages = defaultdict(deque)  # (visiteur, route) -> heures de passage
        self.calcul = asyncio.Semaphore(1)  # le serveur a peu de processeurs
        self.presentes = 0

    def depasse(self, visiteur, route):
        maintenant = time.monotonic()
        # Oublie tout ce qui a plus d'une minute, adresses des visiteurs comprises
        for cle, heures in list(self.passages.items()):
            while heures and maintenant - heures[0] >= FENETRE:
                heures.popleft()
            if not heures:
                del self.passages[cle]

        heures = self.passages[visiteur, route]
        if len(heures) >= LIMITES[route]:
            return True
        heures.append(maintenant)
        return False

    async def __call__(self, scope, receive, send):
        route = scope.get("path")
        if scope["type"] != "http" or route not in LIMITES:
            return await self.app(scope, receive, send)

        # Caddy écrit l'adresse du visiteur dans cet en-tête (voir deploiement/Caddyfile)
        visiteur = dict(scope["headers"]).get(b"x-real-ip", b"inconnu")
        if self.depasse(visiteur, route):
            reponse = refuser(429, "too_many_requests", "Trop d'essais. Réessaie dans une minute.")
            return await reponse(scope, receive, send)
        if self.presentes >= MAX_ATTENTE:
            reponse = refuser(503, "busy", "Le serveur est occupé. Réessaie dans un instant.")
            return await reponse(scope, receive, send)

        self.presentes += 1
        try:
            async with self.calcul:
                await self.app(scope, receive, send)
        finally:
            self.presentes -= 1


app.add_middleware(LimiteUtilisation)
