// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, THEMES, device, openApp, generate, messages, pageOverflow } from './helpers.js';

/**
 * Mensaje de error debajo del campo: colores de la hoja de ruta (#c0352b claro, #fb7d72 oscuro), borde rojo
 * en el campo, accesible, sin desborde y sin tabla mientras se ve. Desaparece al editar, borrar o generar bien.
 */

const COLORS = { claro: 'rgb(192, 53, 43)', oscuro: 'rgb(251, 125, 114)' };
const EPS = 1.5;

// Escribe una expresion con error y la envia
async function showError(page, expr = 'p∧') {
    await page.locator('#expressionInput').fill(expr);
    await page.locator('#btnGenerate').click();
    await expect(page.locator('#expressionError')).toBeVisible();
}

// El campo y el mensaje vuelven al estado sin error
async function expectNoError(page) {
    const input = page.locator('#expressionInput');
    await expect(page.locator('#expressionError')).toBeHidden();
    await expect(input).not.toHaveAttribute('aria-invalid', /.*/);
    await expect(input).not.toHaveAttribute('aria-describedby', /.*/);
}

for (const [theme, color] of Object.entries(COLORS)) {
    test(`mensaje de error legible · ${theme}`, async ({ page }) => {
        await openApp(page, theme);
        await showError(page);
        const warning = page.locator('#expressionError');
        await expect(warning).toHaveCSS('color', color);
        const o = await pageOverflow(page);
        expect(o.scrollWidth).toBeLessThanOrEqual(o.innerWidth);
    });

    test(`mensaje debajo del campo, con borde rojo y accesible · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        const input = page.locator('#expressionInput');
        const warning = page.locator('#expressionError');
        await expect(warning).toBeHidden();

        // Con una tabla en pantalla, el error la quita
        await generate(page, '(p∧q)→r');
        await showError(page);
        await expect(page.locator('#tableContainer > *')).toHaveCount(0);

        // El mensaje del idioma de la pagina (los textos exactos los prueba tests/i18n.test.js)
        await expect(warning).toHaveText(messages().errors.endsWithoutOperandAfter({ symbol: '∧', position: 2 }));
        await expect(warning).toHaveAttribute('role', 'alert');
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(input).toHaveAttribute('aria-describedby', 'expressionError');

        // Borde rojo, tambien con el foco en el campo
        await expect(input).toHaveCSS('border-top-color', color);
        await input.focus();
        await expect(input).toHaveCSS('border-top-color', color);

        // Debajo del campo y dentro de su ancho
        const geo = await page.evaluate(() => {
            const field = document.getElementById('expressionInput').getBoundingClientRect();
            const msg = document.getElementById('expressionError');
            const box = msg.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(msg);
            const tops = new Set([...range.getClientRects()].filter(r => r.width > 0).map(r => Math.round(r.top)));
            return { field: { left: field.left, right: field.right, bottom: field.bottom },
                msg: { left: box.left, right: box.right, top: box.top }, lines: tops.size };
        });
        expect(geo.msg.top, 'el mensaje no queda debajo del campo').toBeGreaterThanOrEqual(geo.field.bottom - EPS);
        expect(geo.msg.left, 'el mensaje se sale del campo por la izquierda').toBeGreaterThanOrEqual(geo.field.left - EPS);
        expect(geo.msg.right, 'el mensaje se sale del campo por la derecha').toBeLessThanOrEqual(geo.field.right + EPS);
        testInfo.annotations.push({ type: 'lineas', description: String(geo.lines) });
        if (device(testInfo) === 'android-small') {
            expect(geo.lines, 'en 360 px el mensaje largo se parte en varias lineas').toBeGreaterThan(1);
        }
        const o = await pageOverflow(page);
        expect(o.scrollWidth, `se salen: ${o.offenders.join(', ')}`).toBeLessThanOrEqual(o.innerWidth);
    });
}

test('el aviso de campo vacio usa el mismo lugar', async ({ page }) => {
    await openApp(page);
    await page.locator('#btnGenerate').click();
    await expect(page.locator('#expressionError')).toHaveText(messages().emptyInput);
    await expect(page.locator('#expressionInput')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#tableContainer > *')).toHaveCount(0);
});

test.describe('el error desaparece', () => {
    test.beforeEach(async ({ page }) => {
        await openApp(page);
        await showError(page);
    });

    test('al escribir en el campo', async ({ page }) => {
        await page.locator('#expressionInput').press('End');
        await page.locator('#expressionInput').pressSequentially('q');
        await expect(page.locator('#expressionInput')).toHaveValue('p∧q');
        await expectNoError(page);
    });

    test('con el teclado de botones', async ({ page }) => {
        await page.locator('.btn-symbol[data-symbol="q"]').click();
        await expectNoError(page);
    });

    test('con el boton de retroceder', async ({ page }) => {
        await page.locator('#btnBackspace').click();
        await expectNoError(page);
    });

    test('con la papelera', async ({ page }) => {
        await page.locator('#btnClear').click();
        await expect(page.locator('#expressionInput')).toHaveValue('');
        await expectNoError(page);
    });

    test('al generar una tabla valida', async ({ page }) => {
        // El valor se cambia sin evento de entrada: solo la generacion puede quitar el error
        await page.locator('#expressionInput').evaluate(el => { el.value = 'p∧q'; });
        await expect(page.locator('#expressionError')).toBeVisible();
        await page.locator('#btnGenerate').click();
        await expect(page.locator('#tableContainer .tt-box')).toBeVisible();
        await expectNoError(page);
    });
});
