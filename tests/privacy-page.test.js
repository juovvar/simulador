// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, PAGES, alternates, hreflangs, readSite } from './pages.js';

/**
 * Privacidad en cada idioma (site/privacidad.html y site/en/privacy.html): pagina indexable con su URL canonica y
 * sus versiones por idioma (fuera del sitemap), mismo tema guardado, iconos y analitica que la calculadora, enlaces
 * a las politicas oficiales, contacto y fecha de actualizacion.
 */
for (const lang of LANGS) {
    const info = PAGES[lang];
    // Carpeta de la pagina: las rutas de los recursos son relativas a ella
    const prefix = info.privacy.file.includes('/') ? '../' : '';

    describe(`Pagina de privacidad · ${lang}`, () => {
        let page;
        let index;
        let sitemap;

        before(async () => {
            page = await readSite(info.privacy.file);
            index = await readSite(info.index.file);
            sitemap = await readSite('sitemap.xml');
        });

        test('Indexable, con su URL canonica y fuera del sitemap', () => {
            assert.match(page, new RegExp(`<html lang="${lang}">`));
            assert.ok(page.includes(`<link rel="canonical" href="${info.privacy.url}">`));
            assert.doesNotMatch(page, /noindex/);
            assert.ok(!sitemap.includes(info.privacy.url), 'la privacidad no va en sitemap.xml');
        });

        test('hreflang: la privacidad de cada idioma, x-default en ingles', () => {
            assert.deepEqual(hreflangs(page), alternates('privacy'));
        });

        test('Titulo y descripcion propios', () => {
            assert.equal(page.match(/<title>([^<]*)<\/title>/)[1], info.privacyTitle);
            const description = page.match(/<meta name="description" content="([^"]*)">/)[1];
            assert.ok(description.length >= 120 && description.length <= 160, `${description.length} caracteres`);
        });

        test('Mismo script de tema, iconos y analitica que la calculadora de su idioma', () => {
            const inline = html => html.match(/<script>(.*?)<\/script>/)[1];
            assert.equal(inline(page), inline(index), 'script del tema guardado');
            for (const tag of [...index.matchAll(/<link rel="(?:icon|apple-touch-icon)"[^>]*>/g)].map(m => m[0])) {
                assert.ok(page.includes(tag), tag);
            }
            const analytics = index.match(/<script data-goatcounter[^>]*><\/script>/)[0];
            assert.ok(page.includes(analytics), 'script de GoatCounter');
            assert.ok(page.includes(`<script type="module" src="${prefix}js/privacy.js"></script>`));
        });

        test('Enlaza las politicas oficiales de GoatCounter y GitHub, en su idioma', () => {
            assert.ok(page.includes('href="https://www.goatcounter.com/help/privacy"'));
            assert.ok(page.includes(`href="https://docs.github.com/${lang}/site-policy/privacy-policies/github-general-privacy-statement"`));
            assert.ok(page.includes(`href="https://docs.github.com/${lang}/pages/getting-started-with-github-pages/about-github-pages"`));
        });

        test('Explica que la expresion de un enlace compartido va en el fragmento (#expr=) y no sale del navegador', () => {
            assert.match(page, /<code>…\/simulador\/(en\/)?#expr=[^<]*<\/code>/);
            assert.ok(page.includes('GitHub Pages') && page.includes('GoatCounter'));
        });

        test('Fecha de ultima actualizacion', () => {
            assert.match(page, info.updated);
        });

        test('Contacto: un correo real, igual en el enlace y en el texto', () => {
            const contact = page.match(/<a href="mailto:([^"]*)">([^<]*)<\/a>/);
            assert.ok(contact, 'enlace mailto:');
            assert.equal(contact[1], contact[2]);
            assert.match(contact[1], /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i, 'direccion de correo valida (sin el marcador)');
        });

        test('El mismo correo de contacto en los dos idiomas', async () => {
            const mail = html => html.match(/<a href="mailto:([^"]*)">/)?.[1];
            const all = await Promise.all(LANGS.map(l => readSite(PAGES[l].privacy.file)));
            assert.equal(new Set(all.map(mail)).size, 1);
        });

        test('El pie de la calculadora enlaza la pagina, y el de la privacidad la marca como actual', () => {
            const href = info.privacy.file.split('/').pop();
            const label = page.match(/<h1 id="privacyTitle">([^<]*)<\/h1>/)[1];
            assert.ok(index.includes(`<a href="${href}">${label}</a>`));
            assert.ok(page.includes(`<a href="${href}" aria-current="page">${label}</a>`));
        });
    });
}
