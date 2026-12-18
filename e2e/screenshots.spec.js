// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, EXPRESSIONS, THEMES, device, openApp, generate, recordClipboard, scrollBox, shot, shotPath } from './helpers.js';

/**
 * Capturas para revision manual (no comparan contra imagenes de referencia).
 * Se guardan en e2e-screenshots/<proyecto>/, carpeta ignorada por Git.
 */

// La pagina justo al cargar con el tema oscuro guardado, sin esperar transiciones
test('captura carga en oscuro', async ({ page }, testInfo) => {
    await openApp(page, 'oscuro');
    await page.screenshot({ path: shotPath(testInfo, 'oscuro-carga'), fullPage: true });
});

for (const theme of THEMES) {
    test(`captura inicio · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await shot(page, testInfo, `${theme}-inicio`, { fullPage: true });
    });

    test(`captura error · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await page.locator('#expressionInput').fill('p∧');
        await page.locator('#btnGenerate').click();
        await expect(page.locator('#expressionError')).toBeVisible();
        await shot(page, testInfo, `${theme}-error`, { fullPage: true });
    });

    // Botones de accion de cerca: en reposo y, en escritorio, con el mouse encima de cada uno
    test(`captura botones de accion · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await page.addStyleTag({ content: '*{transition:none!important}' });
        const actions = page.locator('.actions-container');
        await actions.screenshot({ path: shotPath(testInfo, `${theme}-acciones-reposo`) });
        if (device(testInfo) !== 'desktop') return;
        for (const [id, name] of [['#btnClear', 'papelera'], ['#btnBackspace', 'retroceso']]) {
            await page.locator(id).hover();
            await actions.screenshot({ path: shotPath(testInfo, `${theme}-acciones-hover-${name}`) });
        }
    });

    // Lo que se ve despues de elegir un ejemplo en la seccion explicativa (la pagina sube hasta el campo)
    test(`captura ejemplo elegido · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await page.locator('.example-chip[data-expr="(p∧q)→r"]').click();
        await expect(page.locator('#tableContainer .tt-class')).toBeVisible();
        await page.waitForFunction(() => new Promise(r => setTimeout(() => r(true), 800)));
        await shot(page, testInfo, `${theme}-ejemplo-elegido`);
    });

    // Pildora, botones de la tabla y la confirmacion despues de copiar el enlace
    test(`captura enlace copiado · ${theme}`, async ({ page }, testInfo) => {
        await recordClipboard(page);
        await openApp(page, theme);
        await page.addStyleTag({ content: '*{transition:none!important}' });
        await generate(page, '(p∧q)→r');
        await page.locator('#tableContainer .tt-action[data-action="link"]').click();
        await expect(page.locator('#tableContainer .tt-status')).not.toHaveText('');
        const area = page.locator('#tableContainer .tt-actions-area');
        await area.scrollIntoViewIfNeeded();
        await page.locator('#tableContainer').screenshot({ path: shotPath(testInfo, `${theme}-enlace-copiado`) });
    });

    // Menu de LaTeX abierto (cubre lo que hay debajo de los botones)
    test(`captura menu latex · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await page.addStyleTag({ content: '*{transition:none!important}' });
        await generate(page, '(p∧q)→r');
        await page.locator('#tableContainer .tt-action[data-action="latex"]').click();
        await expect(page.locator('#tableContainer .tt-menu')).toBeVisible();
        const area = await page.locator('#tableContainer .tt-actions-area').boundingBox();
        const top = Math.max(0, area.y - 60);
        await page.screenshot({ path: shotPath(testInfo, `${theme}-menu-latex`), clip: { x: 0, y: top, width: page.viewportSize().width, height: Math.min(260, page.viewportSize().height - top) } });
    });

    // Pie de pagina de cerca
    test(`captura pie · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await page.addStyleTag({ content: '*{transition:none!important}' });
        const footer = page.locator('footer');
        await footer.scrollIntoViewIfNeeded();
        await footer.screenshot({ path: shotPath(testInfo, `${theme}-pie`) });
    });

    // Estados C1, C2 y C3 del mockup: tabla con su pildora de clasificacion
    for (const [slug, expr] of [['tautologia', 'p∨~p'], ['contradiccion', 'p∧~p'], ['contingencia', '(p∧q)→r']]) {
        test(`captura clasificacion ${slug} · ${theme}`, async ({ page }, testInfo) => {
            await openApp(page, theme);
            await generate(page, expr);
            await page.locator('#tableContainer .tt-class').scrollIntoViewIfNeeded();
            await shot(page, testInfo, `${theme}-clasificacion-${slug}`);
        });
    }

    for (const { slug, expr } of EXPRESSIONS) {
        test(`captura tabla ${slug} · ${theme}`, async ({ page }, testInfo) => {
            await openApp(page, theme);
            const box = await generate(page, expr);
            // La tabla tal como aparece al generarla, centrada en la pantalla
            await box.scrollIntoViewIfNeeded();
            await shot(page, testInfo, `${theme}-${slug}-tabla`);
            // Desplazada al final a la derecha y a la mitad hacia abajo
            await scrollBox(box, { left: 'max', top: 120 });
            await shot(page, testInfo, `${theme}-${slug}-desplazada`);
        });
    }
}
