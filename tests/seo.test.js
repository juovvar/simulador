// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

/**
 * Metadatos de index.html para buscadores y redes: titulo, descripcion, URL canonica, Open Graph, Twitter/X
 * y datos estructurados (JSON-LD). Las medidas de og:image las revisa og-image.test.js.
 */
const CANONICAL = 'https://juovvar.github.io/simulador/';
const OG_IMAGE = `${CANONICAL}img/og-image.png`;
const NAME = 'Calculadora de tablas de verdad';

// Decodifica las entidades que pueden aparecer en los atributos
const decode = text => text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

describe('Metadatos SEO', () => {
    let html;
    let head;
    const meta = (attr, name) => {
        const found = [...head.matchAll(new RegExp(`<meta ${attr}="${name}" content="([^"]*)">`, 'g'))];
        assert.equal(found.length, 1, `una sola etiqueta ${attr}="${name}"`);
        return decode(found[0][1]);
    };

    before(async () => {
        html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
        head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
    });

    test('Idioma de la pagina: es', () => {
        assert.match(html, /<html lang="es">/);
    });

    test('Titulo de 60 caracteres o menos', () => {
        const title = head.match(/<title>([^<]*)<\/title>/)[1];
        assert.equal(title, 'Calculadora de tablas de verdad online, paso a paso');
        assert.ok(title.length <= 60, `${title.length} caracteres`);
    });

    test('Descripcion de 120 a 160 caracteres', () => {
        const description = meta('name', 'description');
        assert.ok(description.length >= 120 && description.length <= 160, `${description.length} caracteres`);
    });

    test('URL canonica absoluta, igual a og:url', () => {
        const links = [...head.matchAll(/<link rel="canonical" href="([^"]*)">/g)];
        assert.equal(links.length, 1);
        assert.equal(links[0][1], CANONICAL);
        assert.equal(meta('property', 'og:url'), CANONICAL);
    });

    test('Open Graph completo y con URL absolutas', () => {
        assert.equal(meta('property', 'og:type'), 'website');
        assert.equal(meta('property', 'og:title'), head.match(/<title>([^<]*)<\/title>/)[1]);
        assert.equal(meta('property', 'og:description'), meta('name', 'description'));
        assert.equal(meta('property', 'og:locale'), 'es_419');
        assert.equal(meta('property', 'og:site_name'), NAME);
        assert.equal(meta('property', 'og:image'), OG_IMAGE);
        for (const name of ['og:image:width', 'og:image:height', 'og:image:alt']) assert.ok(meta('property', name));
        // Toda URL de Open Graph es absoluta (https)
        for (const [, name, content] of head.matchAll(/<meta property="(og:[^"]*)" content="([^"]*)">/g)) {
            if (/url|image$/.test(name)) assert.match(content, /^https:\/\//, name);
        }
    });

    test('Twitter/X: tarjeta con imagen grande', () => {
        assert.equal(meta('name', 'twitter:card'), 'summary_large_image');
    });

    describe('Datos estructurados (JSON-LD)', () => {
        let data;
        let raw;

        before(() => {
            const blocks = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
            assert.equal(blocks.length, 1, 'un solo bloque JSON-LD');
            raw = blocks[0][1];
        });

        test('Es JSON valido', () => {
            data = JSON.parse(raw);
        });

        test('WebApplication con los campos del alcance', () => {
            data ??= JSON.parse(raw);
            assert.equal(data['@context'], 'https://schema.org');
            assert.equal(data['@type'], 'WebApplication');
            assert.equal(data.name, NAME);
            assert.equal(data.url, CANONICAL);
            assert.equal(data.description, meta('name', 'description'));
            assert.equal(data.image, OG_IMAGE);
            assert.equal(data.applicationCategory, 'EducationalApplication');
            assert.equal(data.operatingSystem, 'Any');
            assert.equal(data.inLanguage, 'es');
            assert.deepEqual(data.offers, { '@type': 'Offer', price: '0', priceCurrency: 'USD' });
            assert.equal(data.license, 'https://www.gnu.org/licenses/agpl-3.0.html');
        });

        test('Autor: la persona que lo creo, con su perfil de GitHub', () => {
            data ??= JSON.parse(raw);
            assert.deepEqual(data.creator, { '@type': 'Person', name: 'Juan José Oviedo Varona', url: 'https://github.com/juovvar' });
        });

        test('Sin calificaciones ni reseñas (no hay reales)', () => {
            for (const key of ['aggregateRating', 'review', 'reviews']) {
                assert.doesNotMatch(raw, new RegExp(`"${key}"`), key);
            }
        });
    });
});
