// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, openApp, generate, messages, texts } from './helpers.js';

/**
 * Analitica sin cookies (GoatCounter). El test de helpers.js intercepta sus peticiones en todas las pruebas,
 * asi que aqui nunca se contacta a GoatCounter: se comprueba que el script esta, que la pagina lo pide (y la
 * intercepcion lo contesta) y que todo funciona igual si el script no carga.
 */
const SCRIPT_SRC = 'https://gc.zgo.at/count.js';
const ENDPOINT = 'https://juovvar.goatcounter.com/count';

test('el script de GoatCounter esta en la pagina, asincrono, y su peticion se intercepta', async ({ page, analytics }) => {
    // La respuesta falsa no se guarda en la cache (cada peticion pasa por la intercepcion) y lleva la marca que la
    // distingue de una respuesta de la red
    const response = page.waitForResponse(SCRIPT_SRC);
    await openApp(page);
    const headers = (await response).headers();
    expect(headers['cache-control']).toBe('no-store');
    expect(headers['x-e2e-intercepted']).toBe('1');
    expect(analytics.outcomes.find(o => o.url === SCRIPT_SRC)).toMatchObject({ routed: true, marked: true });
    const script = page.locator(`script[src="${SCRIPT_SRC}"]`);
    await expect(script).toHaveCount(1);
    await expect(script).toHaveAttribute('data-goatcounter', ENDPOINT);
    expect(await script.evaluate(s => s.async), 'async').toBe(true);
    // Sin cookies: ni el sitio ni la analitica (interceptada) crean ninguna
    expect(await page.context().cookies()).toEqual([]);
    await expect.poll(() => analytics.requests, { message: 'la pagina pide el script' }).toContain(SCRIPT_SRC);
    expect(analytics.handled).toBe(analytics.requests.length);
});

test('si el script de GoatCounter no carga, la pagina funciona igual', async ({ page, analytics }) => {
    analytics.abort = true;
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const failed = page.waitForEvent('requestfailed', request => request.url() === SCRIPT_SRC);
    await openApp(page);
    await failed;

    await generate(page, '(p∧q)→r');
    await expect(page.locator('#tableContainer tbody tr')).toHaveCount(8);
    await expect(page.locator('#tableContainer .tt-class')).toHaveText(messages().classification.contingencia);
    expect(errors, 'errores de JavaScript en la pagina').toEqual([]);
});

// La pagina de privacidad (de cada idioma) tambien lleva la analitica, interceptada y sin cookies
test('privacidad: el script de GoatCounter esta, se intercepta y no crea cookies', async ({ page, analytics }) => {
    await page.goto(texts().privacy);
    const script = page.locator(`script[src="${SCRIPT_SRC}"]`);
    await expect(script).toHaveCount(1);
    await expect(script).toHaveAttribute('data-goatcounter', ENDPOINT);
    expect(await script.evaluate(s => s.async), 'async').toBe(true);
    await expect.poll(() => analytics.requests, { message: 'la pagina pide el script' }).toContain(SCRIPT_SRC);
    expect(analytics.handled).toBe(analytics.requests.length);
    expect(await page.context().cookies()).toEqual([]);
});
