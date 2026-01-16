FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# Sync service is a background worker, no port exposed usually, 
# but we might want status check. For now, just run.
CMD ["node", "index.js"]
