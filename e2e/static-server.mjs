// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Servidor estatico SOLO para las pruebas de Playwright (sin dependencias).
 * Sirve site/ bajo /simulador/, igual que GitHub Pages, para detectar problemas de rutas.
 */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 4173;
const PREFIX = '/simulador/';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');

const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
};

function send(res, status, type, body) {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(body);
}

const server = http.createServer(async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        return send(res, 405, 'text/plain; charset=utf-8', 'Metodo no permitido');
    }
    let pathname;
    try {
        pathname = decodeURIComponent(new URL(req.url, `http://${HOST}`).pathname);
    } catch {
        return send(res, 400, 'text/plain; charset=utf-8', 'Ruta invalida');
    }

    // GitHub Pages redirige /simulador a /simulador/
    if (pathname === PREFIX.slice(0, -1)) {
        res.writeHead(301, { Location: PREFIX });
        return res.end();
    }
    if (!pathname.startsWith(PREFIX)) {
        return send(res, 404, 'text/plain; charset=utf-8', 'No encontrado (el sitio vive en /simulador/)');
    }

    // Resuelve dentro de site/ y bloquea cualquier salida con ..
    let file = path.resolve(ROOT, '.' + pathname.slice(PREFIX.length - 1));
    if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
        return send(res, 403, 'text/plain; charset=utf-8', 'Prohibido');
    }
    try {
        if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
        const body = await readFile(file);
        const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
        send(res, 200, type, req.method === 'HEAD' ? undefined : body);
    } catch {
        send(res, 404, 'text/plain; charset=utf-8', 'No encontrado');
    }
});

server.listen(PORT, HOST, () => {
    console.log(`Sitio de pruebas en http://${HOST}:${PORT}${PREFIX}`);
});
