FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY server ./server
COPY src/dashboard/utils/auditEngine.js ./src/dashboard/utils/auditEngine.js

RUN mkdir -p /app/server/data

ENV NODE_ENV=production
ENV PORT=4500
ENV DATA_DIR=/app/server/data

EXPOSE 4500

CMD ["node", "server/index.js"]
