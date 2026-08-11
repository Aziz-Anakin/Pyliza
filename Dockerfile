FROM node:20-alpine

WORKDIR /app

# npm ci s'appuie sur le lockfile : installs reproductibles, contrairement à npm install.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src/ ./src/

# L'image node fournit déjà un utilisateur non-root : pas de raison de tourner en root.
USER node

# Déploie les commandes puis démarre le bot.
CMD ["sh", "-c", "npm run deploy && npm start"]
