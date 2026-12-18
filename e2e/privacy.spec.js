// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, THEMES, currentLang, pageOverflow, shot, textContrasts, texts } from './helpers.js';

/**
 * Pagina de privacidad: carga sin errores, respeta el tema guardado (sin destello), no desborda en celular,
 * todo su texto es legible (4,5:1) en los 2 temas y la cabecera vuelve a la calculadora.
 */
const MIN_CONTRAST = 4.5;
const BACKGROUND = { claro: 'rgb(255, 255, 255)', oscuro: 'rgb(18, 18, 18)' };

// Abre la pagina con el tema indicado (guardado antes de cargar) y anota los errores de la consola y de JavaScript
async function openPrivacy(page, theme) {
    const errors = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(t => localStorage.setItem('theme', t), theme === 'oscuro' ? 'dark' : 'light');
    await page.goto(texts().privacy);
    await expect(page.locator('html')).toHaveAttribute('lang', currentLang());
    await expect(page.locator('h1')).toHaveText(texts().privacyLink);
    await page.addStyleTag({ content: '*{transition:none!important}' });
    return errors;
}

for (const theme of THEMES) {
    test(`privacidad: carga sin errores y con el tema guardado · ${theme}`, async ({ page }) => {
        const errors = await openPrivacy(page, theme);
        await expect(page.locator('body')).toHaveClass(theme === 'oscuro' ? /dark-mode/ : /^(?!.*dark-mode)/);
        await expect(page.locator('body')).toHaveCSS('background-color', BACKGROUND[theme]);
        await expect(page.locator('#themeIcon')).toHaveText(theme === 'oscuro' ? '🔌' : '💡');
        await expect(page).toHaveTitle(texts().privacyTitle);
        // El enlace de la pagina actual en el pie
        await expect(page.locator('footer a[aria-current="page"]')).toHaveAttribute('href', texts().privacyHref);
        expect(errors, 'errores en la consola').toEqual([]);
    });

    test(`privacidad: sin desborde y todo el texto legible · ${theme}`, async ({ page }, testInfo) => {
        await openPrivacy(page, theme);
        const o = await pageOverflow(page);
        expect(o.scrollWidth, `se salen: ${o.offenders.join(', ')}`).toBeLessThanOrEqual(o.innerWidth);

        const selectors = ['.site-title', 'h1', '.privacy-updated', '.privacy h2', '.privacy p', '.privacy li',
            '.privacy a', '.privacy code', 'footer p', 'footer a'];
        const low = [];
        let min = Infinity;
        for (const selector of selectors) {
            for (const { text, contrast } of await textContrasts(page.locator(selector))) {
                min = Math.min(min, contrast);
                if (contrast < MIN_CONTRAST) low.push(`${selector} «${text.trim().slice(0, 40)}» ${contrast.toFixed(2)}`);
            }
        }
        testInfo.annotations.push({ type: 'contraste minimo', description: min.toFixed(2) });
        expect(low, 'textos con contraste menor a 4,5:1').toEqual([]);
        // Los enlaces del texto se ven como enlaces
        for (const link of await page.locator('.privacy a').all()) {
            await expect(link).toHaveCSS('text-decoration-line', 'underline');
        }
        await shot(page, testInfo, `privacidad-${theme}`, { fullPage: true });
    });
}

test('privacidad: el nombre del sitio en la cabecera vuelve a la calculadora', async ({ page }) => {
    await openPrivacy(page, 'claro');
    await page.locator('.main-header .site-title').click();
    await expect(page).toHaveURL(texts().appUrl);
    await expect(page.locator('#expressionInput')).toBeVisible();
});
