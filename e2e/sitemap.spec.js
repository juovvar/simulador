// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test } from './helpers.js';

/**
 * El sitemap se sirve como XML y el analizador del navegador (DOMParser) lo lee sin errores: es XML bien formado.
 * Su contenido (URL de cada idioma, hreflang y lastmod) lo revisa tests/sitemap.test.js.
 */
test('sitemap.xml se sirve y es XML bien formado', async ({ page }) => {
    const response = await page.request.get('sitemap.xml');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/^application\/xml/);
    const text = await response.text();

    await page.goto('./');
    const parsed = await page.evaluate(source => {
        const doc = new DOMParser().parseFromString(source, 'application/xml');
        const error = doc.getElementsByTagName('parsererror')[0];
        return {
            error: error ? error.textContent : null,
            root: doc.documentElement.localName,
            namespace: doc.documentElement.namespaceURI,
            locs: [...doc.getElementsByTagName('loc')].map(n => n.textContent),
            alternates: doc.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link').length,
            lastmods: [...doc.getElementsByTagName('lastmod')].map(n => n.textContent),
        };
    }, text);
    expect(parsed.error, 'error del analizador XML').toBeNull();
    expect(parsed.root).toBe('urlset');
    expect(parsed.namespace).toBe('http://www.sitemaps.org/schemas/sitemap/0.9');
    expect(parsed.locs).toEqual(['https://juovvar.github.io/simulador/', 'https://juovvar.github.io/simulador/en/']);
    expect(parsed.lastmods).toHaveLength(2);
    // es, en y x-default en cada URL, en el espacio de nombres XHTML
    expect(parsed.alternates).toBe(6);
});
