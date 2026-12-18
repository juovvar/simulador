// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { findWords } from './language-words.js';
import { LANGS, PAGES, decode, readSite, visibleTexts } from './pages.js';

/**
 * Paginas de cada idioma: el mismo HTML con los textos traducidos (mismos ids, clases, teclado, ejemplos y scripts),
 * recursos que existen desde su carpeta, enlace a la otra version y ningun texto del otro idioma.
 */
const KINDS = ['index', 'privacy'];

// Secuencia de los atributos de un tipo (id, class, data-symbol...) en el <body>
const sequence = (html, attr) => [...html.slice(html.indexOf('<body')).matchAll(new RegExp(`\\s${attr}="([^"]*)"`, 'g'))].map(m => m[1]);

// Rutas locales (no http, mailto ni #) de src y href
const localRefs = html => [...html.matchAll(/\s(?:src|href)="([^"]*)"/g)].map(m => m[1])
    .filter(ref => !/^(https?:|mailto:|#)/.test(ref));

describe('Paginas por idioma', () => {
    const html = {};

    before(async () => {
        for (const lang of LANGS) {
            html[lang] = {};
            for (const kind of KINDS) html[lang][kind] = await readSite(PAGES[lang][kind].file);
        }
    });

    for (const kind of KINDS) {
        test(`${kind}: mismos ids, clases, simbolos del teclado y ejemplos en los dos idiomas`, () => {
            for (const attr of ['id', 'class', 'data-symbol', 'data-expr', 'role', 'aria-labelledby', 'aria-describedby']) {
                assert.deepEqual(sequence(html.en[kind], attr), sequence(html.es[kind], attr), attr);
            }
        });

        test(`${kind}: mismo script del tema guardado y mismos scripts (desde su carpeta)`, () => {
            const inline = page => page.match(/<script>(.*?)<\/script>/)[1];
            assert.equal(inline(html.en[kind]), inline(html.es[kind]));
            const scripts = page => [...page.matchAll(/<script\b[^>]*\bsrc="([^"]*)"/g)].map(m => m[1].replace(/^\.\.\//, ''));
            assert.deepEqual(scripts(html.en[kind]), scripts(html.es[kind]));
        });

        for (const lang of LANGS) {
            test(`${kind} · ${lang}: cada recurso local existe desde la carpeta de la pagina`, async () => {
                const file = PAGES[lang][kind].file;
                const base = new URL(`../site/${file}`, import.meta.url);
                for (const ref of localRefs(html[lang][kind])) {
                    let target = new URL(ref, base);
                    if (target.pathname.endsWith('/')) target = new URL('index.html', target);
                    await assert.doesNotReject(stat(target), `${file}: ${ref}`);
                }
            });

            test(`${kind} · ${lang}: ningun texto del otro idioma`, () => {
                const found = visibleTexts(html[lang][kind])
                    .map(text => [text, findWords(text, PAGES[lang].foreign)])
                    .filter(([, words]) => words.length)
                    .map(([text, words]) => `«${text.slice(0, 60)}»: ${words.join(', ')}`);
                assert.deepEqual(found, []);
            });

            test(`${kind} · ${lang}: enlace a la misma pagina en el otro idioma`, () => {
                const other = PAGES[LANGS.find(l => l !== lang)];
                const link = html[lang][kind].match(/<a class="lang-link" href="([^"]*)" hreflang="([^"]*)" lang="([^"]*)">([\s\S]*?)<\/a>/);
                assert.ok(link, 'enlace .lang-link');
                const [, href, hreflang, linkLang, content] = link;
                assert.equal(hreflang, other.lang);
                assert.equal(linkLang, other.lang);
                assert.equal(decode(content.replace(/<svg[\s\S]*?<\/svg>/, '')).trim(), other.lang === 'en' ? 'English' : 'Español');
                // El href lleva, desde la carpeta de esta pagina, a la pagina del otro idioma
                const from = new URL(`../site/${PAGES[lang][kind].file}`, import.meta.url);
                const to = new URL(href, from);
                const expected = new URL(`../site/${other[kind].file}`, import.meta.url);
                assert.equal(to.pathname.endsWith('/') ? `${to.pathname}index.html` : to.pathname, expected.pathname);
            });
        }
    }
});
