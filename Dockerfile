FROM node:24-alpine AS build
WORKDIR /usr/app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /usr/app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server/package*.json ./server/
RUN npm ci --prefix server --omit=dev
COPY --from=build /usr/app/www ./www
COPY index.js ./
COPY server/index.js server/server.db server/v1.txt ./server/
USER node
EXPOSE 4200 8080
CMD ["sh", "-c", "node index.js & exec node server/index.js"]
