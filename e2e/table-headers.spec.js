// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { test, expect } from '@playwright/test';
import { EXPRESSIONS, THEMES, openApp, generate } from './helpers.js';

/**
 * Encabezados largos: en celular respetan su ancho maximo y la linea solo se parte despues de un conectivo;
 * en escritorio siguen en una sola linea. El del resultado tiene el mismo formato que los pasos.
 */

const EPS = 1.5;
// Anchos maximos en celular (site/style.css, @media (max-width: 650px))
const MAX = { sub: 120, res: 128 };
const LONG = EXPRESSIONS.filter(e => e.slug === 'anidada' || e.slug === 'limite');

// Lineas visuales del texto de cada encabezado (pasos y resultado), medidas caracter a caracter
function headerLines(page) {
    return page.locator('#tableContainer thead th.sub, #tableContainer thead th.res').evaluateAll(ths => ths.map(th => {
        const node = th.firstChild;
        const text = node.textContent;
        const range = document.createRange();
        const lines = [];
        let lastTop = null;
        for (let i = 0; i < text.length; i++) {
            if (text[i] === '⁠') continue;
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const rect = range.getClientRects()[0];
            if (!rect || rect.width === 0) continue;
            if (lastTop === null || Math.abs(rect.top - lastTop) > 3) {
                lines.push('');
                lastTop = rect.top;
            }
            lines[lines.length - 1] += text[i];
        }
        return {
            cls: th.className,
            text: text.replace(/⁠/g, '').replace(/ /g, ' '),
            width: th.getBoundingClientRect().width,
            lines: lines.map(l => l.replace(/ /g, ' ').trim()),
        };
    }));
}

for (const theme of THEMES) {
    for (const { slug, expr } of LONG) {
        test(`encabezados largos · ${slug} · ${theme}`, async ({ page }, testInfo) => {
            await openApp(page, theme);
            await generate(page, expr);
            const headers = await headerLines(page);
            const mobile = page.viewportSize().width <= 650;

            // El resultado tiene espacios alrededor de los conectivos, como los pasos
            const res = headers.find(h => h.cls.includes('res'));
            expect(res.text).not.toMatch(/[^ ][∧∨→↔Δ]|[∧∨→↔Δ][^ ]/);

            for (const h of headers) {
                if (!mobile) {
                    // Escritorio: sin cambios de diseño, una sola linea
                    expect(h.lines, `"${h.text}" en escritorio`).toHaveLength(1);
                    continue;
                }
                const max = h.cls.includes('res') ? MAX.res : MAX.sub;
                expect(h.width, `"${h.text}" supera su ancho maximo`).toBeLessThanOrEqual(max + EPS);
                h.lines.forEach((line, i) => {
                    expect(line, `"${h.text}": linea que empieza con conectivo o cierre`).not.toMatch(/^[∧∨→↔Δ)\]}]/);
                    expect(line, `"${h.text}": linea que termina en apertura o negacion`).not.toMatch(/[([{~]$/);
                    if (i < h.lines.length - 1) {
                        expect(line, `"${h.text}": la linea se parte fuera de un conectivo`).toMatch(/[∧∨→↔Δ]$/);
                    }
                });
            }
            testInfo.annotations.push({ type: 'lineas', description: headers.map(h => h.lines.join(' / ')).join(' | ') });
        });
    }
}
