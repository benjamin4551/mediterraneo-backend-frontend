// Server más robusto para el frontend
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 8000;
const BASE_DIR = __dirname;

// Función para obtener content-type
function getContentType(filepath) {
  const ext = path.extname(filepath).toLowerCase();
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2'
  };
  return types[ext] || 'application/octet-stream';
}

// Crear servidor HTTP
const server = http.createServer((req, res) => {
  // Parsear la URL
  const parsedUrl = url.parse(req.url, true);
  let pathname = decodeURIComponent(parsedUrl.pathname);
  
  // Si es la raíz, servir catalogo.html
  if (pathname === '/' || pathname === '') {
    pathname = '/catalogo.html';
  }

  // Construir ruta del archivo
  let filePath = path.join(BASE_DIR, pathname);

  // Evitar directory traversal
  const realPath = path.resolve(filePath);
  if (!realPath.startsWith(path.resolve(BASE_DIR))) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  // Leer y servir archivo
  fs.readFile(filePath, (err, data) => {
    if (err) {
      // Si no existe, intentar con .html
      if (err.code === 'ENOENT' && !pathname.endsWith('.html')) {
        const htmlPath = filePath + '.html';
        fs.readFile(htmlPath, (err2, data2) => {
          if (err2) {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end('<h1>404 - Página no encontrada</h1>', 'utf-8');
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(data2);
          }
        });
      } else {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 - Página no encontrada</h1>', 'utf-8');
      }
    } else {
      // Determinar tipo de contenido
      const contentType = getContentType(filePath);

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      });
      res.end(data);
    }
  });
});

// Manejo de errores
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Puerto ${PORT} en uso. Intentando puerto ${PORT + 1}...`);
    server.listen(PORT + 1);
  } else {
    console.error('Error del servidor:', err);
  }
});

// Iniciar servidor
server.listen(PORT, () => {
  console.log(`✅ Servidor Frontend iniciado en puerto ${PORT}`);
  console.log(`📱 Acceso: http://localhost:${PORT}`);
  console.log(`🔗 Catálogo: http://localhost:${PORT}/catalogo.html`);
});

// Manejar cierre graceful
process.on('SIGINT', () => {
  console.log('\n✋ Apagando servidor...');
  server.close(() => {
    console.log('✓ Servidor cerrado');
    process.exit(0);
  });
});

// Manejar errores no capturados
process.on('uncaughtException', (err) => {
  console.error('Error no capturado:', err);
  process.exit(1);
});
