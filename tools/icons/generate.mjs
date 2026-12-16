// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { chromium } from '@playwright/test';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

/**
 * Genera los iconos cuadrados del sitio a partir de tools/icons/logo.png (npm run icons). Solo desarrollo: dibuja
 * en un canvas del Chromium de Playwright, asi que cada PNG mide exactamente lo pedido en pixeles.
 *
 * El logo se centra sin deformarlo (escala uniforme, ocupando el ancho del cuadrado) y el resto del cuadrado se
 * llena con su mismo azul: como el azul tiene un degradado, se estiran la primera y la ultima fila del logo hasta
 * los bordes, sin costuras. Asi el icono ocupa todo el cuadrado en la pestaña, en los resultados de busqueda y en
 * la pantalla de inicio de iOS (apple-touch-icon, que ademas debe ser opaco: iOS no usa transparencia).
 */
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(HERE, 'logo.png');
const IMG = path.resolve(HERE, '..', '..', 'site', 'img');
const ICONS = [
    { file: 'favicon-48.png', size: 48 },
    { file: 'favicon-192.png', size: 192 },
    { file: 'apple-touch-icon.png', size: 180, opaque: true },
];

const logo = `data:image/png;base64,${(await readFile(SOURCE)).toString('base64')}`;
const browser = await chromium.launch();
try {
    const page = await browser.newPage();
    for (const { file, size, opaque = false } of ICONS) {
        const dataUrl = await page.evaluate(async ({ src, size, opaque }) => {
            const img = new Image();
            img.src = src;
            await img.decode();
            const W = img.naturalWidth;
            const H = img.naturalHeight;
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            // Opaco: debajo de todo, el azul del borde del logo (si quedara algun pixel sin cubrir, no seria blanco)
            if (opaque) {
                ctx.drawImage(img, 0, Math.floor(H / 2), 1, 1, 0, 0, size, size);
            }
            // Escala uniforme: el lado mas largo del logo ocupa el cuadrado y el otro queda centrado
            const scale = Math.min(size / W, size / H);
            const w = W * scale;
            const h = H * scale;
            const x = (size - w) / 2;
            const y = (size - h) / 2;
            ctx.drawImage(img, x, y, w, h);
            // Relleno: la primera y la ultima fila (o columna) del logo se estiran hasta los bordes del cuadrado,
            // solapando 1 px con el logo para que no quede costura
            if (y > 0) {
                ctx.drawImage(img, 0, 0, W, 1, x, 0, w, Math.ceil(y) + 1);
                ctx.drawImage(img, 0, H - 1, W, 1, x, Math.floor(y + h) - 1, w, size - Math.floor(y + h) + 1);
            }
            if (x > 0) {
                ctx.drawImage(img, 0, 0, 1, H, 0, y, Math.ceil(x) + 1, h);
                ctx.drawImage(img, W - 1, 0, 1, H, Math.floor(x + w) - 1, y, size - Math.floor(x + w) + 1, h);
            }
            return canvas.toDataURL('image/png');
        }, { src: logo, size, opaque });
        const out = path.join(IMG, file);
        await writeFile(out, Buffer.from(dataUrl.split(',')[1], 'base64'));
        const { size: bytes } = await stat(out);
        console.log(`site/img/${file}: ${size} × ${size} px, ${(bytes / 1024).toFixed(1)} KB${opaque ? ', opaco' : ''}`);
    }
} finally {
    await browser.close();
}
