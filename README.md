# 🎵 TikTok Video Downloader — Node.js + Docker

Aplicación web simple hecha con **Node.js puro** (sin frameworks) que permite descargar videos de TikTok usando [`yt-dlp`](https://github.com/yt-dlp/yt-dlp).

Se presentan **3 variantes de Dockerfile** para comparar enfoques de containerización.

---

## 📁 Estructura del proyecto

```
sem04-2/
├── server.js              # Servidor HTTP Node.js
├── package.json
├── .dockerignore
├── Dockerfile             # Imagen básica (node:18-slim)
├── Dockerfile.optimizado  # Alpine + usuario no-root + healthcheck
└── Dockerfile.multistage  # Multi-stage: builder separa yt-dlp de la app
```

---

## ✅ Requisitos previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y corriendo

---

## 🚀 Pasos para ejecutar

### 1. Clonar el repositorio

```bash
git clone https://github.com/brui4n/Lab04-dsn
cd sem04-2
```

---

### 2. Dockerfile básico → puerto 3500

```bash
docker build -t tiktok-basico:1.0.0 .
```

```bash
docker run -d -p 3500:3500 --name tiktok-basico tiktok-basico:1.0.0
```

🌐 Abrir: http://localhost:3500

---

### 3. Dockerfile optimizado → puerto 3501

```bash
docker build -f Dockerfile.optimizado -t tiktok-optimizado:1.1.0 .
```

```bash
docker run -d -p 3501:3500 --name tiktok-optimizado tiktok-optimizado:1.1.0
```

🌐 Abrir: http://localhost:3501

---

### 4. Dockerfile multistage → puerto 3502

```bash
docker build -f Dockerfile.multistage -t tiktok-multistage:1.2.0 .
```

```bash
docker run -d -p 3502:3500 --name tiktok-multistage tiktok-multistage:1.2.0
```

🌐 Abrir: http://localhost:3502

---

### 5. Verificar que los 3 contenedores estén corriendo

```bash
docker ps
```

Deberías ver algo como:

```
NAMES               PORTS                   IMAGE
tiktok-multistage   0.0.0.0:3502->3500/tcp  tiktok-multistage:1.2.0
tiktok-optimizado   0.0.0.0:3501->3500/tcp  tiktok-optimizado:1.1.0
tiktok-basico       0.0.0.0:3500->3500/tcp  tiktok-basico:1.0.0
```

---

### 6. Comparar tamaño de imágenes

```bash
docker images | grep tiktok
```

| Imagen | Tag | Tamaño aprox. |
|---|---|---|
| tiktok-basico | 1.0.0 | ~384 MB |
| tiktok-optimizado | 1.1.0 | ~252 MB |
| tiktok-multistage | 1.2.0 | ~244 MB |

---

## 🧹 Limpieza (al terminar)

```bash
docker stop tiktok-basico tiktok-optimizado tiktok-multistage
docker rm tiktok-basico tiktok-optimizado tiktok-multistage
docker rmi tiktok-basico:1.0.0 tiktok-optimizado:1.1.0 tiktok-multistage:1.2.0
```
