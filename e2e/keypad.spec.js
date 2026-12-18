// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, THEMES, openApp, device } from './helpers.js';

/**
 * Teclado de 20 botones: dentro de la pantalla, filas 6 · 6 · 4 · 4 en celular y botones de al menos 40 × 40 px.
 */

const MIN_TOUCH = 40;

for (const theme of THEMES) {
    test(`teclado dentro de la pantalla y facil de tocar · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        const keys = page.locator('.keypad-container .btn-symbol');
        await expect(keys).toHaveCount(20);

        const rects = await keys.evaluateAll(els => els.map(el => {
            const b = el.getBoundingClientRect();
            return { text: el.textContent, left: b.left, right: b.right, top: b.top, width: b.width, height: b.height };
        }));
        const width = page.viewportSize().width;

        const outside = rects.filter(r => r.left < 0 || r.right > width).map(r => r.text);
        expect(outside, 'botones fuera de la pantalla').toEqual([]);

        const small = rects.filter(r => r.width < MIN_TOUCH || r.height < MIN_TOUCH)
            .map(r => `${r.text} (${r.width}×${r.height})`);
        expect(small, `botones menores de ${MIN_TOUCH}×${MIN_TOUCH} px`).toEqual([]);

        // Agrupa por fila visual
        const rows = [];
        for (const r of [...rects].sort((a, b) => a.top - b.top)) {
            const row = rows.find(x => Math.abs(x.top - r.top) < 4);
            if (row) row.count++;
            else rows.push({ top: r.top, count: 1 });
        }
        const layout = rows.map(r => r.count);
        testInfo.annotations.push({ type: 'filas', description: layout.join(' · ') });

        if (device(testInfo) !== 'desktop') {
            expect(layout, 'distribucion de filas del teclado en celular').toEqual([6, 6, 4, 4]);
        }
    });
}
