// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test, THEMES, device, openApp, textContrasts, texts } from './helpers.js';

/**
 * Iconos de papelera y retroceso: SVG en linea que toman el color del texto del boton, visibles y con
 * contraste de al menos 3:1 contra el fondo del boton en reposo, con foco y (en escritorio) con el mouse encima.
 */

// Contraste minimo de un componente grafico (WCAG 1.4.11)
const MIN_CONTRAST = 3;
// Nombre accesible de cada boton en el idioma de la pagina
const buttons = () => [
    { id: '#btnClear', name: texts().clear },
    { id: '#btnBackspace', name: texts().backspace },
];

for (const theme of THEMES) {
    test(`iconos SVG visibles y con contraste · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        // Sin transiciones: se mide el color final de cada estado
        await page.addStyleTag({ content: '*{transition:none!important}' });
        const desktop = device(testInfo) === 'desktop';
        const rows = [];

        for (const { id, name } of buttons()) {
            const button = page.locator(id);
            const icon = button.locator('svg');

            // Nombre accesible en el boton; el icono es decorativo
            await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('id', id.slice(1));
            await expect(button.locator('img')).toHaveCount(0);
            await expect(icon).toHaveCount(1);
            await expect(icon).toBeVisible();
            await expect(icon).toHaveAttribute('aria-hidden', 'true');
            const size = await icon.boundingBox();
            expect(Math.round(size.width), `ancho del icono de ${name}`).toBe(20);
            expect(Math.round(size.height), `alto del icono de ${name}`).toBe(20);

            const states = [['reposo', async () => page.mouse.move(0, 0)]];
            states.push(['foco', async () => { await page.mouse.move(0, 0); await button.focus(); }]);
            if (desktop) states.push(['hover', async () => { await page.locator('#expressionInput').focus(); await button.hover(); }]);

            for (const [state, enter] of states) {
                await enter();
                // El trazo es el color del texto del boton (currentColor)
                const { stroke, color } = await icon.evaluate(svg => ({
                    stroke: getComputedStyle(svg.querySelector('path')).stroke,
                    color: getComputedStyle(svg.closest('button')).color,
                }));
                expect(stroke, `${name} (${state}): el trazo no sigue el color del boton`).toBe(color);
                const [{ contrast }] = await textContrasts(icon);
                rows.push({ boton: name, estado: state, color, contraste: +contrast.toFixed(2) });
                expect(contrast, `${name} (${state}): contraste del icono`).toBeGreaterThanOrEqual(MIN_CONTRAST);
                await page.locator('#expressionInput').focus();
            }
        }

        const dir = path.join(process.env.SHOTS_DIR || 'e2e-screenshots', testInfo.project.name);
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, `metricas-iconos-${theme}.json`), JSON.stringify(rows, null, 2));
        testInfo.annotations.push({ type: 'contraste', description: JSON.stringify(rows) });
    });
}
