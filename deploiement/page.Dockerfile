# 1. Node transforme la page React en simples fichiers HTML, CSS et JavaScript
FROM node:24-alpine AS construction
WORKDIR /interface
COPY interface/package.json interface/package-lock.json ./
RUN npm ci
COPY interface/ ./
# Ces réglages viennent de .env, par compose.yaml
ARG CHEMIN
ARG CONTACT
RUN VITE_EN_LIGNE=oui VITE_CONTACT="$CONTACT" npm run build -- --base="$CHEMIN"

# 2. Caddy sert ces fichiers : Node n'est plus dans l'image finale
FROM caddy:2-alpine
COPY deploiement/Caddyfile /etc/caddy/Caddyfile
COPY --from=construction /interface/dist /page
