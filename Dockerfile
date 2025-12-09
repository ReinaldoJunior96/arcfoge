# --- base ---
FROM node:20-alpine AS base
WORKDIR /app
ENV NODE_ENV=development


# --- dev ---
FROM base AS dev
# Dependências para hot-reload
RUN npm i -g tsx
COPY package*.json ./
RUN npm ci || npm i
COPY . .
EXPOSE 3000
CMD ["npm","run","dev"]


# --- builder ---
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build


# --- prod ---
FROM node:20-alpine AS prod
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node","dist/index.js"]