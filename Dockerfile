# -------- Build --------
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# -------- Runtime --------
FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

# installer curl en root AVANT USER
RUN apk add --no-cache curl

COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist

COPY docker/entrypoint.sh /entrypoint.sh
# normaliser fin de ligne + droits
RUN sed -i 's/\r$//' /entrypoint.sh && chmod +x /entrypoint.sh

# créer l’utilisateur non-root et donner les droits
RUN adduser -D app && chown -R app:app /app
USER app

EXPOSE 3000
CMD ["/entrypoint.sh"]
