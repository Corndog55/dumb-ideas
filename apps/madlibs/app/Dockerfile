# Stage 1: download the Piper TTS engine and voices. Cached until voices.json changes.
FROM node:22-bookworm-slim AS voices
ARG TARGETARCH
ARG PIPER_VERSION=2023.11.14-2
# Optional override for the Piper download (for a local mirror).
ARG PIPER_URL
WORKDIR /build
RUN arch=$([ "$TARGETARCH" = "arm64" ] && echo aarch64 || echo x86_64) \
 && node -e "fetch(process.argv[1]).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>require('fs').writeFileSync('piper.tgz',Buffer.from(b)))" \
      "${PIPER_URL:-https://github.com/rhasspy/piper/releases/download/${PIPER_VERSION}/piper_linux_${arch}.tar.gz}" \
 && tar xzf piper.tgz -C /opt && rm piper.tgz
# Optional mirror for voices; defaults to the rhasspy/piper-voices repo on Hugging Face.
ARG VOICE_BASE_URL
COPY voices.json tools/fetch-voices.mjs ./
RUN node fetch-voices.mjs voices.json /opt/voices

# Stage 2: the app.
FROM node:22-bookworm-slim
COPY --from=voices /opt/piper /opt/piper
COPY --from=voices /opt/voices /opt/voices
WORKDIR /srv
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
ENV PIPER_BIN=/opt/piper/piper VOICES_DIR=/opt/voices
EXPOSE 3000
USER node
CMD ["node", "server.js"]
