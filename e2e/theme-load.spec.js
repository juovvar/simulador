// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test } from './helpers.js';

/**
 * Tema guardado aplicado antes del primer pintado: con el oscuro, la pagina nunca se pinta en blanco
 * ni anima el fondo al cargar; con el claro o sin nada guardado, sigue igual. Al cambiar de tema con el
 * boton, la transicion se mantiene.
 */

const DARK = 'rgb(18, 18, 18)';
const LIGHT = 'rgb(255, 255, 255)';

// Antes de cargar: guarda el tema (o nada) y registra el fondo de body en el primer cuadro en que existe
async function openWithSavedTheme(page, saved) {
    await page.addInitScript(value => {
        if (value === null) localStorage.removeItem('theme');
        else localStorage.setItem('theme', value);
        window.__firstFrame = null;
        const probe = () => {
            if (document.body) {
                window.__firstFrame = {
                    background: getComputedStyle(document.body).backgroundColor,
                    dark: document.body.classList.contains('dark-mode'),
                };
            } else {
                requestAnimationFrame(probe);
            }
        };
        requestAnimationFrame(probe);
    }, saved);
    await page.goto('./');
    await expect(page.locator('#expressionInput')).toBeVisible();
    await page.waitForFunction(() => window.__firstFrame !== null);
}

// Transiciones o animaciones activas sobre body
function bodyAnimations(page) {
    return page.evaluate(() => document.getAnimations().filter(a => a.effect?.target === document.body).map(a => a.transitionProperty || a.animationName));
}

test('con el tema oscuro guardado, el primer pintado ya es oscuro y sin transicion', async ({ page }) => {
    await openWithSavedTheme(page, 'dark');
    const first = await page.evaluate(() => window.__firstFrame);
    expect(first.dark, 'dark-mode antes del primer cuadro').toBe(true);
    expect(first.background, 'fondo en el primer cuadro').toBe(DARK);
    expect(await bodyAnimations(page), 'el fondo no debe animarse al cargar').toEqual([]);
    await expect(page.locator('body')).toHaveCSS('background-color', DARK);
    await expect(page.locator('#themeIcon')).toHaveText('🔌');
});

for (const [label, saved] of [['claro guardado', 'light'], ['sin tema guardado', null]]) {
    test(`${label}: la pagina carga en claro, igual que antes`, async ({ page }) => {
        await openWithSavedTheme(page, saved);
        const first = await page.evaluate(() => window.__firstFrame);
        expect(first.dark).toBe(false);
        expect(first.background).toBe(LIGHT);
        expect(await bodyAnimations(page)).toEqual([]);
        await expect(page.locator('#themeIcon')).toHaveText('💡');
    });
}

test('el boton de tema sigue cambiando con transicion y guarda la eleccion', async ({ page }) => {
    await openWithSavedTheme(page, null);
    await page.locator('#themeToggleBtn').click();
    await expect(page.locator('body')).toHaveClass(/dark-mode/);
    expect(await bodyAnimations(page), 'transicion del fondo al cambiar de tema').toContain('background-color');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK);
});
