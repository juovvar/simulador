// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { currentLang, openApp, pageOverflow, test, texts } from './helpers.js';

/**
 * Titulo visible: no desborda con ninguna fuente. En el CI (Ubuntu) system-ui es otra fuente que en Windows,
 * asi que la prueba fuerza una fuente ancha (Verdana). Si el titulo no cabe en una linea, se parte solo
 * despues de "Calculadora" en español y de "Table" en ingles (espacios de no separacion en el HTML).
 */
const WIDE_FONT = '*{font-family:Verdana,"DejaVu Sans",sans-serif!important;transition:none!important}';

// Texto de cada linea del titulo, agrupando sus caracteres por la posicion vertical
function titleLines(page) {
    return page.locator('.main-header h1').evaluate(h1 => {
        const node = h1.firstChild;
        const range = document.createRange();
        const lines = new Map();
        for (let i = 0; i < node.length; i++) {
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const rect = range.getClientRects()[0];
            if (!rect) continue;
            const top = Math.round(rect.top);
            lines.set(top, (lines.get(top) || '') + node.data[i]);
        }
        range.selectNodeContents(h1);
        return {
            lines: [...lines.keys()].sort((a, b) => a - b).map(k => lines.get(k).replace(/ /g, ' ').trim()),
            right: range.getBoundingClientRect().right,
            fontFamily: getComputedStyle(h1).fontFamily,
        };
    });
}

async function checkTitle(page, testInfo, { mustSplit = false } = {}) {
    await page.addStyleTag({ content: WIDE_FONT });
    const t = await titleLines(page);
    const o = await pageOverflow(page);
    testInfo.annotations.push({ type: 'titulo', description: JSON.stringify({ ancho: o.innerWidth, lineas: t.lines, derecha: Math.round(t.right) }) });

    expect(t.fontFamily, 'fuente ancha forzada').toMatch(/^Verdana/);
    expect(o.scrollWidth, `documento mas ancho que la pantalla; se salen: ${o.offenders.join(', ')}`).toBeLessThanOrEqual(o.innerWidth);
    expect(t.right, 'el titulo se sale por la derecha').toBeLessThanOrEqual(o.innerWidth);
    if (mustSplit || t.lines.length > 1) {
        expect(t.lines, `el titulo solo se parte en "${texts().titleSplit[0]}"`).toEqual(texts().titleSplit);
    } else {
        expect(t.lines).toEqual([texts().title]);
    }
}

test('el titulo no desborda con una fuente ancha', async ({ page }, testInfo) => {
    await openApp(page);
    await checkTitle(page, testInfo);
});

// Celulares pequenos: 320 px de ancho. El titulo en español no cabe en una linea; el ingles, mas corto, puede caber
test('el titulo no desborda a 320 px y solo se parte donde debe', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await openApp(page);
    await checkTitle(page, testInfo, { mustSplit: currentLang() === 'es' });
});
