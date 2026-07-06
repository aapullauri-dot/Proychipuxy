# ── Etapa 1: Build del frontend React ─────────────────────────────────────
FROM node:22-alpine AS frontend-build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# ── Etapa 2: Compilar servidor Go ─────────────────────────────────────────
FROM golang:1.23-alpine AS go-build
WORKDIR /server
COPY server/ .
RUN go mod tidy && go build -o plastex-server .

# ── Etapa 3: Imagen final mínima ───────────────────────────────────────────
FROM alpine:3.20
RUN apk add --no-cache ca-certificates tzdata
WORKDIR /app
COPY --from=go-build /server/plastex-server .
COPY --from=frontend-build /app/dist ./dist
EXPOSE 8080
ENV TZ=America/Guayaquil
CMD ["./plastex-server"]
