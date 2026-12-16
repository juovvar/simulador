// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

/**
 * Imagen para redes (site/img/og-image.png, generada con npm run og-image): PNG de 1200 × 630 px,
 * liviano, y declarada en index.html con sus medidas.
 */
const WIDTH = 1200;
const HEIGHT = 630;
const MAX_BYTES = 300 * 1024;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('Imagen para redes', () => {
    let png;
    let html;

    before(async () => {
        png = await readFile(new URL('../site/img/og-image.png', import.meta.url));
        html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
    });

    test('Es un PNG de 1200 × 630 px', () => {
        assert.deepEqual(png.subarray(0, 8), PNG_SIGNATURE, 'firma PNG');
        // El primer bloque es IHDR: ancho y alto en los bytes 16 a 23
        assert.equal(png.toString('ascii', 12, 16), 'IHDR');
        assert.equal(png.readUInt32BE(16), WIDTH, 'ancho');
        assert.equal(png.readUInt32BE(20), HEIGHT, 'alto');
    });

    test('Pesa 300 KB o menos', () => {
        assert.ok(png.length <= MAX_BYTES, `${(png.length / 1024).toFixed(1)} KB`);
    });

    test('index.html la declara con URL absoluta, sus medidas y texto alternativo', () => {
        const meta = name => html.match(new RegExp(`<meta property="${name}" content="([^"]*)">`))?.[1];
        assert.equal(meta('og:image'), 'https://juovvar.github.io/simulador/img/og-image.png');
        assert.equal(meta('og:image:width'), String(WIDTH));
        assert.equal(meta('og:image:height'), String(HEIGHT));
        assert.ok(meta('og:image:alt')?.length > 0, 'og:image:alt');
    });
});
