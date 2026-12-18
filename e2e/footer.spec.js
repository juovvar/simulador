// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, THEMES, openApp, pageOverflow, textContrasts, texts } from './helpers.js';

/**
 * Pie: enlace simple a Ko-fi (sin widget), con el emoji junto a "café" ("coffee" en ingles); todo el pie legible (4,5:1) en los 2 temas
 * y sus enlaces (repositorio, licencia, privacidad y Ko-fi) subrayados. El de privacidad lleva a la privacidad del idioma.
 */

const KOFI = 'https://ko-fi.com/juovvar';
const MIN_CONTRAST = 4.5;

for (const theme of THEMES) {
    test(`enlace de Ko-fi en el pie · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await page.addStyleTag({ content: '*{transition:none!important}' });
        const link = page.locator('footer a[href^="https://ko-fi.com"]');
        await expect(link).toHaveCount(1);
        await expect(link).toBeVisible();
        // El espacio antes del emoji es de no separacion
        expect((await link.textContent()).replace(/\u00a0/g, ' ')).toBe(texts().kofi);
        await expect(link).toHaveAttribute('href', KOFI);
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        await expect(link).toHaveCSS('text-decoration-line', 'underline');

        // Sin widget: ningun script, iframe ni imagen de Ko-fi en la pagina
        await expect(page.locator('script[src*="ko-fi"], iframe[src*="ko-fi"], img[src*="ko-fi"]')).toHaveCount(0);

        const [{ contrast }] = await textContrasts(link);
        testInfo.annotations.push({ type: 'contraste', description: contrast.toFixed(2) });
        expect(contrast, 'contraste del enlace de Ko-fi').toBeGreaterThanOrEqual(MIN_CONTRAST);

        // Dentro del pie, debajo de la licencia y sin desbordar
        const [license, kofi] = await Promise.all([
            page.locator('footer .copyright').boundingBox(),
            link.boundingBox(),
        ]);
        expect(kofi.y).toBeGreaterThan(license.y);
        const o = await pageOverflow(page);
        expect(o.scrollWidth, `se salen: ${o.offenders.join(', ')}`).toBeLessThanOrEqual(o.innerWidth);

        // El emoji queda en la misma linea que "café"
        const lines = await link.evaluate((a, word) => {
            const node = a.firstChild;
            const text = node.textContent;
            const range = document.createRange();
            const top = index => {
                range.setStart(node, index);
                range.setEnd(node, index + 1);
                return Math.round(range.getClientRects()[0].top);
            };
            const cafe = text.indexOf(word);
            const emoji = text.indexOf('☕');
            const tops = new Set();
            for (let i = 0; i < text.length; i++) if (text[i].trim()) tops.add(top(i));
            return { cafe: top(cafe + word.length - 1), emoji: top(emoji), lines: tops.size };
        }, texts().kofiWord);
        testInfo.annotations.push({ type: 'lineas', description: String(lines.lines) });
        expect(lines.emoji, `el emoji ☕ queda en otra linea que "${texts().kofiWord}"`).toBe(lines.cafe);
    });
}

for (const theme of THEMES) {
    test(`todo el pie es legible y sus enlaces se ven como enlaces · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await page.addStyleTag({ content: '*{transition:none!important}' });
        const parts = {
            'Creado por': page.locator('footer > p').first(),
            'enlace al repositorio': page.locator('footer .author-link'),
            'copyright': page.locator('footer .copyright'),
            'enlace de la licencia': page.locator('footer .copyright a[href*="LICENSE"]'),
            'enlace de privacidad': page.locator(`footer .copyright a[href="${texts().privacyHref}"]`),
            'enlace de Ko-fi': page.locator('footer .donate a'),
        };
        const measured = {};
        for (const [name, locator] of Object.entries(parts)) {
            const [{ contrast }] = await textContrasts(locator);
            measured[name] = Number(contrast.toFixed(2));
        }
        testInfo.annotations.push({ type: 'contraste', description: JSON.stringify(measured) });
        for (const [name, contrast] of Object.entries(measured)) {
            expect(contrast, `contraste de «${name}»`).toBeGreaterThanOrEqual(MIN_CONTRAST);
        }
        // Los 4 enlaces del pie, subrayados (desde la 3.2.0 se suma el de privacidad)
        for (const link of await page.locator('footer a').all()) {
            await expect(link).toHaveCSS('text-decoration-line', 'underline');
        }
        await expect(page.locator('footer a')).toHaveCount(4);
    });
}

test('el enlace «Privacidad» del pie lleva a la pagina de privacidad', async ({ page }) => {
    await openApp(page);
    const link = page.locator(`footer .copyright a[href="${texts().privacyHref}"]`);
    await expect(link).toHaveText(texts().privacyLink);
    // Abre en la misma pestaña: es una pagina del sitio
    await expect(link).not.toHaveAttribute('target', /.*/);
    await link.click();
    await expect(page).toHaveURL(texts().privacyUrl);
    await expect(page.locator('h1')).toHaveText(texts().privacyLink);
});
