# Imagen base - Node.js oficial
FROM node:18-slim


# Metadata
LABEL maintainer="tu-email@ejemplo.com"
LABEL description="TikTok Downloader con Node.js"


# Instalar yt-dlp y python (requerido por yt-dlp)
RUN apt-get update && apt-get install -y \
    python3 \
    curl \
    && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*


# Establecer directorio de trabajo
WORKDIR /app


# Copiar package.json
COPY package.json .


# Instalar dependencias Node
RUN npm install


# Copiar código de la aplicación
COPY server.js .


# Exponer el puerto
EXPOSE 3500


# Comando por defecto
CMD ["node", "server.js"]
