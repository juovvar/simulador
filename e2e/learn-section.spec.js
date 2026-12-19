// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, THEMES, device, openApp, pageOverflow, textContrasts, texts } from './helpers.js';

/**
 * Seccion explicativa: debajo de la herramienta y antes del pie, tabla de conectivos que no desborda la pagina
 * (se desplaza dentro de su contenedor, tambien con el teclado) y textos grises legibles (4,5:1).
 * Ejemplos: cargan la expresion, generan la tabla y suben la pagina hasta el campo; se usan con el teclado.
 */

const EXAMPLES = [
    { expr: 'p∨~p', kind: 'tautologia' },
    { expr: 'p∧~p', kind: 'contradiccion' },
    { expr: '(p∧q)→r', kind: 'contingencia' },
];

// Espera a que termine el desplazamiento suave de la pagina
function scrollSettled(page) {
    return page.waitForFunction(() => new Promise(resolve => {
        let last = -1;
        let still = 0;
        const tick = () => {
            if (window.scrollY === last && ++still > 5) return resolve(true);
            if (window.scrollY !== last) still = 0;
            last = window.scrollY;
            requestAnimationFrame(tick);
        };
        tick();
    }));
}

const EPS = 1.5;
const MIN_CONTRAST = 4.5;

for (const theme of THEMES) {
    test(`seccion explicativa ubicada y sin desbordar · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        const section = page.locator('section.learn');
        //await expect(section.locator('h2')).toHaveText(texts().learnTitles);
        await expect(section.locator('h2[id]')).toHaveText(texts().learnTitles);
        // Bloques de precedencia y de variables: encabezados sin id, entre «Conectivos» y «Ejemplos»
        await expect(section.locator('h2:not([id])')).toHaveCount(2);
        await expect(section.locator('table.connectives tbody tr')).toHaveCount(6);

        // Debajo de la herramienta y antes del pie
        const [actions, learn, footer] = await Promise.all(['.actions-container', 'section.learn', 'footer']
            .map(sel => page.locator(sel).boundingBox()));
        expect(learn.y, 'la seccion queda debajo de los botones').toBeGreaterThan(actions.y + actions.height);
        expect(footer.y, 'el pie queda debajo de la seccion').toBeGreaterThanOrEqual(learn.y + learn.height - EPS);

        // La pagina no se desplaza en horizontal y el contenedor de la tabla cabe en la pantalla
        const o = await pageOverflow(page);
        expect(o.scrollWidth, `se salen: ${o.offenders.join(', ')}`).toBeLessThanOrEqual(o.innerWidth);
        expect(o.offenders, 'elementos fuera de la pantalla').toEqual([]);
        const scroller = page.locator('.learn-scroll');
        const box = await scroller.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(-EPS);
        expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width + EPS);

        // Region con nombre que se puede enfocar para desplazarla con el teclado
        await expect(page.getByRole('region', { name: texts().connectives })).toHaveAttribute('tabindex', '0');

        // Si la tabla no cabe, se desplaza dentro de su contenedor
        const { scrollWidth, clientWidth } = await scroller.evaluate(el => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
        testInfo.annotations.push({ type: 'tabla de conectivos', description: `${scrollWidth} px de tabla en ${clientWidth} px` });
        if (device(testInfo) === 'android-small') {
            expect(scrollWidth, 'en 360 px la tabla es mas ancha que su contenedor').toBeGreaterThan(clientWidth);
        }
        if (scrollWidth > clientWidth + EPS) {
            await scroller.evaluate(el => { el.scrollLeft = el.scrollWidth; });
            expect(await scroller.evaluate(el => el.scrollLeft), 'la tabla no se desplaza').toBeGreaterThan(0);
            const after = await pageOverflow(page);
            expect(after.scrollWidth).toBeLessThanOrEqual(after.innerWidth);
        }
    });

    test(`textos de la seccion legibles · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await page.addStyleTag({ content: '*{transition:none!important}' });
        const groups = {
            'encabezados de la tabla': page.locator('table.connectives th'),
            'teclas (kbd)': page.locator('table.connectives kbd'),
            'simbolos': page.locator('table.connectives td.connective-symbol'),
            'subtitulos': page.locator('section.learn h2'),
            'texto': page.locator('section.learn p:not(.examples-hint)'),
            'chips de ejemplo': page.locator('.example-chip'),
            'pista de los ejemplos': page.locator('.examples-hint'),
        };
        const summary = {};
        for (const [name, locator] of Object.entries(groups)) {
            const values = await textContrasts(locator);
            expect(values.length, name).toBeGreaterThan(0);
            const low = values.filter(v => v.contrast < MIN_CONTRAST).map(v => `"${v.text}" ${v.contrast.toFixed(2)}`);
            expect(low, `${name} con contraste menor de ${MIN_CONTRAST}`).toEqual([]);
            summary[name] = +Math.min(...values.map(v => v.contrast)).toFixed(2);
        }
        testInfo.annotations.push({ type: 'contraste minimo', description: JSON.stringify(summary) });
    });
}

for (const { expr, kind } of EXAMPLES) {
    test(`el ejemplo ${expr} carga, genera y deja a la vista el campo y la pildora`, async ({ page }, testInfo) => {
        await openApp(page);
        await page.locator(`.example-chip[data-expr="${expr}"]`).click();
        await expect(page.locator('#expressionInput')).toHaveValue(expr);
        await expect(page.locator('#tableContainer .tt-box')).toBeVisible();
        await expect(page.locator('#tableContainer .tt-class')).toHaveAttribute('data-kind', kind);
        await scrollSettled(page);
        // La tarjeta del resultado queda en pantalla, tambien en el celular mas pequeño
        await expect(page.locator('#tableContainer .tt-box')).toBeInViewport();

        const where = await page.evaluate(() => {
            const rect = sel => document.querySelector(sel).getBoundingClientRect();
            const pill = rect('#tableContainer .tt-class');
            return {
                scrollY: Math.round(window.scrollY),
                campoArriba: Math.round(rect('#expressionInput').top),
                pildoraArriba: pill.top,
                margenPildora: window.innerHeight - pill.bottom,
            };
        });
        testInfo.annotations.push({ type: 'desplazamiento', description: JSON.stringify(where) });
        // La pildora queda entera en pantalla, con al menos 16 px debajo
        expect(where.pildoraArriba, 'la pildora se sale por arriba').toBeGreaterThanOrEqual(0);
        expect(where.margenPildora, 'margen debajo de la pildora').toBeGreaterThanOrEqual(16 - EPS);
        // O el campo queda arriba, o la pagina bajo lo justo: la pildora con 16 px de margen
        const fieldOnTop = Math.abs(where.campoArriba) <= 1;
        const justEnough = Math.abs(where.margenPildora - 16) <= EPS;
        expect(fieldOnTop || justEnough, 'desplazamiento: campo arriba o pildora con 16 px de margen').toBe(true);
    });
}

test('los ejemplos caben en la pantalla, en filas', async ({ page }) => {
    await openApp(page);
    const rects = await page.locator('.example-chip').evaluateAll(els => els.map(el => {
        const b = el.getBoundingClientRect();
        return { left: b.left, right: b.right, height: b.height };
    }));
    const width = page.viewportSize().width;
    for (const r of rects) {
        expect(r.left).toBeGreaterThanOrEqual(0);
        expect(r.right).toBeLessThanOrEqual(width);
        expect(r.height).toBeGreaterThanOrEqual(40);
    }
});

for (const theme of THEMES) {
    test(`ejemplos con el teclado: foco visible, Enter y Espacio · ${theme}`, async ({ page }) => {
        await openApp(page, theme);
        const chips = page.locator('.example-chip');

        // Desde la tabla de conectivos (lo anterior que recibe el foco), Tab llega al primer ejemplo
        await page.locator('.learn-scroll').focus();
        await page.keyboard.press('Tab');
        await expect(chips.nth(0)).toBeFocused();
        const ring = await chips.nth(0).evaluate(el => ({
            visible: el.matches(':focus-visible'),
            style: getComputedStyle(el).outlineStyle,
            width: parseFloat(getComputedStyle(el).outlineWidth),
        }));
        expect(ring.visible, 'el foco por teclado es visible (:focus-visible)').toBe(true);
        expect(ring.style).not.toBe('none');
        expect(ring.width).toBeGreaterThanOrEqual(2);

        await page.keyboard.press('Enter');
        await expect(page.locator('#expressionInput')).toHaveValue('p∨~p');
        await expect(page.locator('#tableContainer .tt-class')).toHaveAttribute('data-kind', 'tautologia');

        await chips.nth(1).focus();
        await page.keyboard.press('Space');
        await expect(page.locator('#expressionInput')).toHaveValue('p∧~p');
        await expect(page.locator('#tableContainer .tt-class')).toHaveAttribute('data-kind', 'contradiccion');
    });
}
