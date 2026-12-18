// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, EXPRESSIONS, openApp, generate } from './helpers.js';

/**
 * Encabezado de la tabla (decision 1 del mockup 3.3.0): una sola barra azul continua. Ningun encabezado se parte
 * en varias lineas, con ninguna expresion y en ningun ancho; todos tienen la misma altura y posicion, ninguno queda
 * cortado y el del resultado muestra la expresion completa, con el mismo formato que los pasos.
 * (Hasta la 3.2.0, en el celular los encabezados largos se partian despues de un conectivo.)
 */
const EPS = 1.5;
const WIDTHS = [320, 360, 390, 480, 576, 650, 651, 768, 1024, 1440];

// Por encabezado: texto visible, lineas (caracteres agrupados por su posicion vertical), caja y si se corta
function headers(page) {
    return page.locator('#tableContainer thead th').evaluateAll(ths => ths.map(th => {
        const range = document.createRange();
        const tops = new Set();
        const walker = document.createTreeWalker(th, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            for (let i = 0; i < node.length; i++) {
                if (/[\s\u2060]/.test(node.data[i])) continue;
                range.setStart(node, i);
                range.setEnd(node, i + 1);
                const rect = range.getClientRects()[0];
                if (rect && rect.width > 0) tops.add(Math.round(rect.top / 4));
            }
        }
        const b = th.getBoundingClientRect();
        return {
            cls: th.className,
            text: th.textContent.replace(/\u2060/g, '').replace(/\u00a0/g, ' '),
            lines: tops.size,
            top: b.top,
            height: b.height,
            clipped: th.scrollWidth > th.clientWidth + 1,
        };
    }));
}

for (const { slug, expr } of EXPRESSIONS) {
    test(`encabezados en una sola linea y una sola barra, de 320 a 1440 px · ${slug}`, async ({ page }, testInfo) => {
        await openApp(page);
        await generate(page, expr);
        const heights = {};
        for (const width of WIDTHS) {
            await page.setViewportSize({ width, height: 800 });
            const hs = await headers(page);
            const where = `${width} px`;
            for (const h of hs.filter(h => !h.cls.includes('idx'))) {
                expect(h.lines, `"${h.text}" en ${h.lines} lineas a ${where}`).toBe(1);
                expect(h.clipped, `"${h.text}" cortado a ${where}`).toBe(false);
            }
            // Una sola barra: misma posicion y altura en todas las celdas
            for (const h of hs) {
                expect(Math.abs(h.top - hs[0].top), `"${h.text}" desplazado a ${where}`).toBeLessThanOrEqual(EPS);
                expect(Math.abs(h.height - hs[0].height), `"${h.text}" de otra altura a ${where}`).toBeLessThanOrEqual(EPS);
            }
            heights[width] = Math.round(hs[0].height * 10) / 10;

            // El resultado: la expresion completa, con espacios alrededor de los conectivos, como los pasos
            const res = hs.find(h => h.cls.includes('res'));
            expect(res.text.replace(/ /g, '')).toBe(expr);
            expect(res.text).not.toMatch(/[^ ][∧∨→↔Δ]|[∧∨→↔Δ][^ ]/);
            expect(res.text).not.toContain('…');
        }
        testInfo.annotations.push({ type: 'altura del encabezado', description: JSON.stringify(heights) });
    });
}
