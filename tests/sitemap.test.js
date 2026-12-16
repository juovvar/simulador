// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

/**
 * site/sitemap.xml: una sola URL, la canonica de index.html, con lastmod en formato ISO (AAAA-MM-DD) y una fecha
 * que existe. Que el XML este bien formado lo comprueba e2e/sitemap.spec.js con el analizador del navegador.
 * Sin robots.txt: en un sitio de proyecto de GitHub Pages solo se lee el de la raiz del dominio.
 */
const NAMESPACE = 'http://www.sitemaps.org/schemas/sitemap/0.9';

// Fecha ISO AAAA-MM-DD que existe en el calendario (rechaza, por ejemplo, 2026-02-30)
function isIsoDate(text) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
    const date = new Date(`${text}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

describe('Sitemap', () => {
    let xml;
    let canonical;

    before(async () => {
        xml = await readFile(new URL('../site/sitemap.xml', import.meta.url), 'utf8');
        const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
        canonical = html.match(/<link rel="canonical" href="([^"]*)">/)[1];
    });

    test('Declaracion XML y espacio de nombres de sitemaps.org', () => {
        assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
        assert.match(xml, new RegExp(`<urlset xmlns="${NAMESPACE.replace(/[./]/g, '\\$&')}">`));
    });

    test('Una sola URL: la canonica de index.html', () => {
        const locs = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
        assert.deepEqual(locs, [canonical]);
        assert.equal(xml.match(/<url>/g)?.length, 1);
    });

    test('lastmod es una fecha ISO valida', () => {
        const dates = [...xml.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map(m => m[1]);
        assert.equal(dates.length, 1, 'un solo lastmod');
        assert.ok(isIsoDate(dates[0]), `fecha invalida: ${dates[0]}`);
    });

    test('isIsoDate rechaza fechas mal escritas o inexistentes', () => {
        for (const ok of ['2026-12-16', '2028-02-29']) assert.ok(isIsoDate(ok), ok);
        for (const bad of ['2026-02-30', '2026-13-01', '2026-12-1', '16/12/2026', '2026-12-16T10:00:00Z', '']) {
            assert.ok(!isIsoDate(bad), bad);
        }
    });

    test('Sin robots.txt en site/', async () => {
        await assert.rejects(stat(new URL('../site/robots.txt', import.meta.url)), { code: 'ENOENT' });
    });
});
