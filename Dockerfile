# --- build stage ---
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY public ./public
COPY src ./src

RUN npm run build

# --- runtime stage ---
FROM node:20-alpine AS runtime
WORKDIR /app

RUN npm install -g serve@14

COPY --from=build /app/build ./build

ENV PORT=10000
EXPOSE 10000

CMD ["sh", "-c", "serve -s build -l tcp://0.0.0.0:$PORT"]
