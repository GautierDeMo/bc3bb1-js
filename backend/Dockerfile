FROM node:20-alpine

WORKDIR /app

# Copie des fichiers de dépendances
COPY package*.json ./

# Installation des dépendances
RUN npm install --omit=dev

# Copie de tout le code source
COPY . .

# Exposition du port de l'API
EXPOSE 5000

# Commande de démarrage
CMD ["node", "server.js"]
