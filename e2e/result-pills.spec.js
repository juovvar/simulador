// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, THEMES, device, openApp, generate, messages, textContrasts } from './helpers.js';

/**
 * Pildoras V/F de la columna de resultado: contraste de al menos 4,5:1 sobre su fondo, en los 2 temas
 * (tambien con la fila resaltada en escritorio). Las celdas V/F sin pildora conservan sus colores.
 */

const MIN_CONTRAST = 4.5;
const CELL_COLORS = {
    claro: { V: 'rgb(21, 128, 61)', F: 'rgb(192, 53, 43)' },
    oscuro: { V: 'rgb(74, 222, 128)', F: 'rgb(251, 125, 114)' },
};

for (const theme of THEMES) {
    test(`pildoras V/F legibles · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        // (p∧q)→r tiene filas V y F en el resultado
        await generate(page, '(p∧q)→r');
        const pills = page.locator('#tableContainer td.res .pill');
        await expect(pills).toHaveCount(8);

        // Letras del idioma: V/F en español, T/F en ingles (las clases .V / .F son internas)
        const { trueLetter, falseLetter } = messages();
        const check = async label => {
            const values = await textContrasts(pills);
            expect(new Set(values.map(v => v.text))).toEqual(new Set([trueLetter, falseLetter]));
            const low = values.filter(v => v.contrast < MIN_CONTRAST).map(v => `${v.text} ${v.contrast.toFixed(2)}`);
            expect(low, `pildoras con contraste menor de ${MIN_CONTRAST} (${label})`).toEqual([]);
            const min = side => Math.min(...values.filter(v => v.text === side).map(v => v.contrast)).toFixed(2);
            testInfo.annotations.push({ type: `contraste ${label}`, description: `${trueLetter} ${min(trueLetter)} · ${falseLetter} ${min(falseLetter)}` });
        };
        await check('normal');

        if (device(testInfo) === 'desktop') {
            // Fila resaltada al pasar el mouse: cambia el fondo de la celda
            await page.locator('#tableContainer tbody tr').nth(1).hover();
            const hovered = page.locator('#tableContainer tbody tr:nth-child(2) td.res .pill');
            const [{ contrast }] = await textContrasts(hovered);
            expect(contrast, 'pildora de la fila resaltada').toBeGreaterThanOrEqual(MIN_CONTRAST);
            testInfo.annotations.push({ type: 'contraste resaltada', description: contrast.toFixed(2) });
        }

        // Las celdas sin pildora no cambian de color
        await expect(page.locator('#tableContainer td.var.V').first()).toHaveCSS('color', CELL_COLORS[theme].V);
        await expect(page.locator('#tableContainer td.var.F').first()).toHaveCSS('color', CELL_COLORS[theme].F);
    });
}
