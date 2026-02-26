FROM node:24-alpine AS deps

WORKDIR /app

RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json ./
RUN npm ci


FROM deps AS build

COPY src/ ./src/
COPY public/ ./public/
COPY astro.config.mjs tsconfig.json ./
RUN npm run build


FROM node:24-alpine AS production

WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0

COPY package.json package-lock.json ./
RUN apk add --no-cache --virtual .build-deps python3 make g++ \
    && npm ci --omit=dev \
    && apk del .build-deps

COPY --from=build /app/dist ./dist
COPY src/db/migrations ./migrations
COPY docker/migrate.mjs docker/entrypoint.sh ./
RUN chmod +x entrypoint.sh

EXPOSE 4321

ENTRYPOINT ["./entrypoint.sh"]
