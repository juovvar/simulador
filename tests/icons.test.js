// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

/**
 * Iconos cuadrados (npm run icons): cada PNG mide lo que declara y index.html los enlaza.
 */
const ICONS = [
    { file: 'favicon-48.png', size: 48, tag: '<link rel="icon" type="image/png" sizes="48x48" href="img/favicon-48.png">' },
    { file: 'favicon-192.png', size: 192, tag: '<link rel="icon" type="image/png" sizes="192x192" href="img/favicon-192.png">' },
    { file: 'apple-touch-icon.png', size: 180, tag: '<link rel="apple-touch-icon" href="img/apple-touch-icon.png">' },
];
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('Iconos del sitio', () => {
    let head;

    before(async () => {
        const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
        head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
    });

    for (const { file, size, tag } of ICONS) {
        test(`${file}: PNG de ${size} × ${size} px`, async () => {
            const png = await readFile(new URL(`../site/img/${file}`, import.meta.url));
            assert.deepEqual(png.subarray(0, 8), PNG_SIGNATURE, 'firma PNG');
            assert.equal(png.toString('ascii', 12, 16), 'IHDR');
            assert.equal(png.readUInt32BE(16), size, 'ancho');
            assert.equal(png.readUInt32BE(20), size, 'alto');
        });

        test(`${file}: enlazado en el <head> de index.html`, () => {
            assert.equal(head.split(tag).length - 1, 1, tag);
        });
    }

    test('Sin el favicon anterior (shortcut icon no cuadrado)', () => {
        assert.doesNotMatch(head, /rel="shortcut icon"/);
    });
});
