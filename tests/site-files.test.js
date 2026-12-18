// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { LANGS, PAGES, readSite } from './pages.js';

/**
 * Archivos del sitio publicado: sin imagenes sueltas que nadie usa, sin fuentes externas y donaciones sin widget.
 */
const site = name => new URL(`../site/${name}`, import.meta.url);

describe('Archivos del sitio', () => {
    let html;
    let css;
    // Las 4 paginas publicadas (calculadora y privacidad en cada idioma): { archivo: html }
    const pages = {};

    before(async () => {
        html = await readFile(site('index.html'), 'utf8');
        css = await readFile(site('style.css'), 'utf8');
        for (const lang of LANGS) {
            for (const kind of ['index', 'privacy']) pages[PAGES[lang][kind].file] = await readSite(PAGES[lang][kind].file);
        }
    });

    test('Cada imagen de site/img/ se usa en alguna pagina o en style.css', async () => {
        const images = await readdir(site('img/'));
        const all = Object.values(pages).join('\n');
        for (const name of images) {
            assert.ok(all.includes(`img/${name}`) || css.includes(`img/${name}`), `site/img/${name} no se usa`);
        }
    });

    test('Sin fuentes externas: ni Montserrat, ni Work Sans, ni @import, @font-face o Google Fonts', () => {
        for (const [name, text] of [...Object.entries(pages), ['style.css', css]]) {
            assert.doesNotMatch(text, /Montserrat|Work Sans|@import|@font-face|fonts\.googleapis|fonts\.gstatic/i, name);
        }
    });

    test('La pagina usa la fuente del sistema', () => {
        assert.match(css, /body\s*\{[^}]*font-family:\s*system-ui\b/);
    });

    test('Donaciones: FUNDING.yml apunta a Ko-fi y la pagina usa un enlace simple, sin widget', async () => {
        const funding = await readFile(new URL('../.github/FUNDING.yml', import.meta.url), 'utf8');
        assert.equal(funding.trim(), 'ko_fi: juovvar');
        assert.match(html, /<a href="https:\/\/ko-fi\.com\/juovvar" target="_blank" rel="noopener noreferrer">/);
        assert.doesNotMatch(html, /<(script|iframe|img)\b[^>]*ko-fi/i);
    });

    test('Los botones de accion usan iconos SVG en linea, no imagenes', () => {
        const actions = html.match(/<div class="[^"]*\bactions-container\b[^"]*">([\s\S]*?)<\/div>/)[1];
        assert.doesNotMatch(actions, /<img\b/i);
        assert.equal(actions.match(/<svg\b[^>]*stroke="currentColor"/g)?.length, 2);
    });
});
