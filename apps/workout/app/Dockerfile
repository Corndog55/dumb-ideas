FROM node:22-alpine
WORKDIR /srv
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
# Workout history lives in the workout_data volume mounted here.
RUN mkdir -p /data && chown node:node /data
ENV DATA_DIR=/data
EXPOSE 3000
USER node
CMD ["node", "server.js"]
