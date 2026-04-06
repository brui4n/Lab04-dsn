const http = require('http');
const url = require('url');
const { spawn } = require('child_process');
const os = require('os');

const PORT = 3500;

const HTML = `
<!DOCTYPE html>
<html>
<head>
  <title>TikTok Downloader</title>
  <meta charset="UTF-8">
</head>
<body style="font-family: Arial; text-align: center; padding: 50px;">
  <h1 style="color: #028090;">🎵 TikTok Video Downloader</h1>
  <p><strong>Hostname:</strong> ${os.hostname()}</p>
  <hr>
  <form action="/download" method="GET">
    <input
      type="text"
      name="link"
      placeholder="Pega el link de TikTok aquí"
      style="width: 400px; padding: 10px; font-size: 16px;"
      required
    />
    <br><br>
    <button
      type="submit"
      style="padding: 10px 30px; font-size: 16px; background: #028090; color: white; border: none; cursor: pointer; border-radius: 5px;"
    >
      Descargar
    </button>
  </form>
  <hr>
  <p>Aplicación containerizada con éxito 🐳</p>
</body>
</html>
`;

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);

  if (parsedUrl.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML);
    return;
  }

  if (parsedUrl.pathname === '/download') {
    const videoUrl = parsedUrl.query.link;

    if (!videoUrl) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h2>Error: debes proporcionar un link. <a href="/">Volver</a></h2>');
      return;
    }

    console.log(`Descargando: ${videoUrl}`);

    // yt-dlp descarga el video y lo escribe en stdout (pipe)
    // -o - indica que la salida es stdout
    const ytdlp = spawn('yt-dlp', [
      '--no-warnings',
      '-f', 'mp4',          // forzar formato mp4
      '-o', '-',            // salida a stdout
      videoUrl
    ]);

    let headersSent = false;

    ytdlp.stdout.once('data', () => {
      if (!headersSent) {
        headersSent = true;
        res.writeHead(200, {
          'Content-Type': 'video/mp4',
          'Content-Disposition': 'attachment; filename="tiktok_video.mp4"',
        });
      }
    });

    // Pipe del video directamente al cliente
    ytdlp.stdout.pipe(res);

    ytdlp.stderr.on('data', (data) => {
      console.error(`yt-dlp: ${data}`);
    });

    ytdlp.on('error', (err) => {
      console.error('Error al ejecutar yt-dlp:', err);
      if (!headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<h2>❌ yt-dlp no disponible</h2><a href="/">← Volver</a>`);
      }
    });

    ytdlp.on('close', (code) => {
      console.log(`yt-dlp terminó con código: ${code}`);
      if (code !== 0 && !headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<h2 style="color:red;">❌ Error al descargar el video</h2><a href="/">← Volver</a>`);
      }
    });

    // Si el cliente cancela la descarga
    req.on('close', () => ytdlp.kill());

    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor corriendo en http://0.0.0.0:${PORT}`);
});
