// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { LANGS, PAGES, alternates, hreflangs, readSite } from './pages.js';

/**
 * site/sitemap.xml: la calculadora en cada idioma (la URL canonica de cada index.html), con sus versiones por idioma
 * (las mismas hreflang de las paginas) y lastmod en formato ISO (AAAA-MM-DD) con una fecha que existe. Las paginas
 * de privacidad no van. Que el XML este bien formado lo comprueba e2e/sitemap.spec.js con el analizador del navegador.
 * Sin robots.txt: en un sitio de proyecto de GitHub Pages solo se lee el de la raiz del dominio.
 */
const NAMESPACE = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const XHTML = 'http://www.w3.org/1999/xhtml';

// Fecha ISO AAAA-MM-DD que existe en el calendario (rechaza, por ejemplo, 2026-02-30)
function isIsoDate(text) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
    const date = new Date(`${text}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

const escapeRe = text => text.replace(/[./]/g, '\\$&');

describe('Sitemap', () => {
    let xml;
    let urls;
    const canonicals = {};

    before(async () => {
        xml = await readFile(new URL('../site/sitemap.xml', import.meta.url), 'utf8');
        for (const lang of LANGS) {
            const html = await readSite(PAGES[lang].index.file);
            canonicals[lang] = html.match(/<link rel="canonical" href="([^"]*)">/)[1];
        }
        urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
            loc: block.match(/<loc>([^<]*)<\/loc>/)[1],
            lastmods: [...block.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map(m => m[1]),
            alternates: Object.fromEntries([...block.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]*)" href="([^"]*)"\/>/g)]
                .map(([, lang, href]) => [lang, href])),
        }));
    });

    test('Declaracion XML y espacios de nombres de sitemaps.org y XHTML', () => {
        assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
        assert.match(xml, new RegExp(`<urlset xmlns="${escapeRe(NAMESPACE)}" xmlns:xhtml="${escapeRe(XHTML)}">`));
    });

    test('Una URL por idioma: la canonica de cada index.html', () => {
        assert.deepEqual(urls.map(u => u.loc), LANGS.map(lang => canonicals[lang]));
        // Ni como pagina ni como alternativa
        const all = [...xml.matchAll(/(?:<loc>|href=")([^<"]*)/g)].map(m => m[1]);
        assert.deepEqual(all.filter(url => /privac/.test(url)), [], 'la privacidad no va en sitemap.xml');
    });

    test('Cada URL declara las versiones por idioma de las paginas (hreflang)', async () => {
        for (const lang of LANGS) {
            const html = await readSite(PAGES[lang].index.file);
            const url = urls.find(u => u.loc === canonicals[lang]);
            assert.deepEqual(url.alternates, alternates('index'), url.loc);
            assert.deepEqual(url.alternates, hreflangs(html), `${url.loc}: igual que en la pagina`);
        }
    });

    test('lastmod es una fecha ISO valida, una por URL', () => {
        for (const url of urls) {
            assert.equal(url.lastmods.length, 1, `${url.loc}: un solo lastmod`);
            assert.ok(isIsoDate(url.lastmods[0]), `fecha invalida: ${url.lastmods[0]}`);
        }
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
