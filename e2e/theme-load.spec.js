// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, texts } from './helpers.js';

/**
 * Tema guardado aplicado antes del primer pintado: con el oscuro, la pagina nunca se pinta en blanco
 * ni hace un fundido al cargar; con el claro o sin nada guardado, sigue igual. La transicion de colores
 * solo ocurre al cambiar de tema con el boton, y no ocurre con movimiento reducido.
 *
 * Con la CPU lenta, el navegador puede dar a body su estilo claro antes de que el script en linea agregue
 * dark-mode; si body tuviera la transicion siempre, se veria un fundido de claro a oscuro en los primeros
 * cuadros. Por eso la prueba compara con el primer pintado real (Paint Timing) y anota cuando aparece
 * dark-mode (MutationObserver) y cualquier transicion sobre body (transitionrun), en vez de usar el primer
 * requestAnimationFrame, que puede correr sin que el script se haya ejecutado y sin pintar nada.
 */

const DARK = 'rgb(18, 18, 18)';
const LIGHT = 'rgb(255, 255, 255)';

// Antes de cargar: guarda el tema (o nada) e instala los observadores de la carga en window.__load
async function openWithSavedTheme(page, saved) {
    await page.addInitScript(value => {
        if (value === null) localStorage.removeItem('theme');
        else localStorage.setItem('theme', value);
        const load = window.__load = { darkAt: null, darkBackground: null, paint: null, transitions: [] };
        // Cuando aparece dark-mode en body: el callback corre como microtarea, antes de cualquier pintado
        new MutationObserver((records, observer) => {
            if (document.body?.classList.contains('dark-mode')) {
                load.darkAt = performance.now();
                load.darkBackground = getComputedStyle(document.body).backgroundColor;
                observer.disconnect();
            }
        }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        // Primer pintado real (first-paint o, si es lo unico que hay, first-contentful-paint)
        new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
                if (load.paint === null || entry.startTime < load.paint) load.paint = entry.startTime;
            }
        }).observe({ type: 'paint', buffered: true });
        // Cualquier transicion que se cree sobre body durante la carga
        window.addEventListener('transitionrun', e => {
            if (e.target === document.body) load.transitions.push(e.propertyName);
        }, true);
    }, saved);
    await page.goto(texts().app);
    await expect(page.locator('#expressionInput')).toBeVisible();
    await page.waitForFunction(() => window.__load.paint !== null);
    // Dos cuadros mas: los eventos de transicion pendientes ya se despacharon
    await nextFrames(page);
    return page.evaluate(() => window.__load);
}

function nextFrames(page) {
    return page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// Transiciones o animaciones activas sobre body
function bodyAnimations(page) {
    return page.evaluate(() => document.body.getAnimations().map(a => a.transitionProperty || a.animationName));
}

// Antes del clic: anota en window.__runs cada transicion que se crea sobre body
function listenBodyTransitions(page) {
    return page.evaluate(() => {
        window.__runs = [];
        document.body.addEventListener('transitionrun', e => {
            if (e.target === document.body) window.__runs.push(e.propertyName);
        });
    });
}

test('con el tema oscuro guardado, el primer pintado ya es oscuro y sin transicion', async ({ page }) => {
    const load = await openWithSavedTheme(page, 'dark');
    expect(load.darkAt, 'dark-mode se agrega al cargar').not.toBeNull();
    expect(load.darkAt, 'dark-mode antes del primer pintado').toBeLessThan(load.paint);
    expect(load.darkBackground, 'fondo al agregar dark-mode').toBe(DARK);
    expect(load.transitions, 'el fondo no debe animarse al cargar').toEqual([]);
    expect(await bodyAnimations(page)).toEqual([]);
    await expect(page.locator('body')).toHaveCSS('background-color', DARK);
    await expect(page.locator('#themeIcon')).toHaveText('🔌');
});

for (const [label, saved] of [['claro guardado', 'light'], ['sin tema guardado', null]]) {
    test(`${label}: la pagina carga en claro, igual que antes`, async ({ page }) => {
        const load = await openWithSavedTheme(page, saved);
        expect(load.darkAt, 'dark-mode no se agrega').toBeNull();
        expect(load.transitions).toEqual([]);
        expect(await bodyAnimations(page)).toEqual([]);
        await expect(page.locator('body')).toHaveCSS('background-color', LIGHT);
        await expect(page.locator('#themeIcon')).toHaveText('💡');
    });
}

test('el boton de tema sigue cambiando con transicion y guarda la eleccion', async ({ page }) => {
    await openWithSavedTheme(page, null);
    await listenBodyTransitions(page);
    await page.locator('#themeToggleBtn').click();
    await expect(page.locator('body')).toHaveClass(/dark-mode/);
    await expect.poll(() => page.evaluate(() => window.__runs), { message: 'transicion del fondo al cambiar de tema' })
        .toContain('background-color');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK);
});

test('con movimiento reducido, el boton cambia el tema sin transicion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openWithSavedTheme(page, null);
    await listenBodyTransitions(page);
    await page.locator('#themeToggleBtn').click();
    await expect(page.locator('body')).toHaveClass(/dark-mode/);
    await expect(page.locator('body')).toHaveCSS('background-color', DARK);
    await nextFrames(page);
    expect(await page.evaluate(() => window.__runs), 'sin transicion con movimiento reducido').toEqual([]);
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
});
