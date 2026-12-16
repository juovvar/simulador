// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

/**
 * site/privacidad.html: pagina indexable con su URL canonica (fuera del sitemap), mismo tema guardado, iconos y
 * analitica que index.html, enlaces a las politicas oficiales, contacto y fecha de actualizacion.
 */
const site = name => new URL(`../site/${name}`, import.meta.url);
const CANONICAL = 'https://juovvar.github.io/simulador/privacidad.html';

describe('Pagina de privacidad', () => {
    let page;
    let index;
    let sitemap;

    before(async () => {
        page = await readFile(site('privacidad.html'), 'utf8');
        index = await readFile(site('index.html'), 'utf8');
        sitemap = await readFile(site('sitemap.xml'), 'utf8');
    });

    test('Indexable, con su URL canonica y fuera del sitemap', () => {
        assert.match(page, /<html lang="es">/);
        assert.ok(page.includes(`<link rel="canonical" href="${CANONICAL}">`));
        assert.doesNotMatch(page, /noindex/);
        assert.ok(!sitemap.includes('privacidad'), 'privacidad.html no va en sitemap.xml');
    });

    test('Titulo y descripcion propios', () => {
        assert.match(page, /<title>Privacidad · Calculadora de tablas de verdad<\/title>/);
        const description = page.match(/<meta name="description" content="([^"]*)">/)[1];
        assert.ok(description.length >= 120 && description.length <= 160, `${description.length} caracteres`);
    });

    test('Mismo script de tema, iconos y analitica que index.html', () => {
        const inline = html => html.match(/<script>(.*?)<\/script>/)[1];
        assert.equal(inline(page), inline(index), 'script del tema guardado');
        for (const tag of [...index.matchAll(/<link rel="(?:icon|apple-touch-icon)"[^>]*>/g)].map(m => m[0])) {
            assert.ok(page.includes(tag), tag);
        }
        const analytics = index.match(/<script data-goatcounter[^>]*><\/script>/)[0];
        assert.ok(page.includes(analytics), 'script de GoatCounter');
        assert.ok(page.includes('<script type="module" src="js/privacy.js"></script>'));
    });

    test('Enlaza las politicas oficiales de GoatCounter y GitHub', () => {
        assert.ok(page.includes('href="https://www.goatcounter.com/help/privacy"'));
        assert.match(page, /href="https:\/\/docs\.github\.com\/[a-z]{2}\/site-policy\/privacy-policies\/github-general-privacy-statement"/);
        assert.match(page, /href="https:\/\/docs\.github\.com\/[a-z]{2}\/pages\/getting-started-with-github-pages\/about-github-pages"/);
    });

    test('Fecha de ultima actualizacion', () => {
        assert.match(page, /Última actualización: \d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) de \d{4}/);
    });

    test('Contacto: un correo real, igual en el enlace y en el texto', () => {
        const contact = page.match(/<a href="mailto:([^"]*)">([^<]*)<\/a>/);
        assert.ok(contact, 'enlace mailto:');
        assert.equal(contact[1], contact[2]);
        assert.match(contact[1], /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i, 'direccion de correo valida (sin el marcador)');
    });

    test('El pie de index.html enlaza la pagina, y el de privacidad.html la marca como actual', () => {
        assert.ok(index.includes('<a href="privacidad.html">Privacidad</a>'));
        assert.ok(page.includes('<a href="privacidad.html" aria-current="page">Privacidad</a>'));
    });
});
