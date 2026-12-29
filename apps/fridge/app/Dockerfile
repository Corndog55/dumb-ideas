FROM node:22-alpine
WORKDIR /srv
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
# Games, drawings and profiles live in the fridge_data volume mounted here.
RUN mkdir -p /data && chown node:node /data
ENV DATA_DIR=/data
EXPOSE 3000
USER node
CMD ["node", "server.js"]
