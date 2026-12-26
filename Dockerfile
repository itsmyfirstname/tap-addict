FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm test && npm run build

FROM node:24-alpine
WORKDIR /app
COPY server/server.mjs server/_login.html ./server/
COPY --from=build /app/dist ./dist
EXPOSE 8080
# Starts as root only to take ownership of the volume, then runs as "node".
CMD ["node", "server/server.mjs"]
