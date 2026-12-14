// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { test, expect } from '@playwright/test';
import { openApp, pageOverflow } from './helpers.js';

/**
 * Mensaje de error: colores de la hoja de ruta (#c0352b claro, #fb7d72 oscuro) y sin desborde.
 */

const COLORS = { claro: 'rgb(192, 53, 43)', oscuro: 'rgb(251, 125, 114)' };

for (const [theme, color] of Object.entries(COLORS)) {
    test(`mensaje de error legible · ${theme}`, async ({ page }) => {
        await openApp(page, theme);
        await page.locator('#expressionInput').fill('p∧');
        await page.locator('#btnGenerate').click();
        const warning = page.locator('#tableContainer .Txwarning');
        await expect(warning).toBeVisible();
        await expect(warning).toHaveCSS('color', color);
        const o = await pageOverflow(page);
        expect(o.scrollWidth).toBeLessThanOrEqual(o.innerWidth);
    });
}
