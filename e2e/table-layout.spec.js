// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, EXPRESSIONS, THEMES, generate, openApp, pageOverflow, texts } from './helpers.js';

/**
 * Diseño de la tabla y tamaños fluidos (decisiones 2 a 4 del mockup 3.3.0):
 * - Cuadricula 2-B: lineas verticales del mismo gris en el encabezado y el cuerpo, y separadores gruesos entre
 *   numero de fila | variables | pasos | resultado, tambien con los pasos ocultos.
 * - Encabezado sin escalon: --hh (de donde empieza la barra vertical y la franja azul) mide lo mismo que el encabezado.
 * - Interruptor de los pasos centrado en su celda.
 * - La tarjeta toma el ancho de su tabla y queda centrada; si la tabla no cabe, ocupa el ancho y se desplaza.
 * - Recorrido de 320 a 1440 px: el campo, la letra de la tabla y el titulo crecen de forma continua, sin saltos.
 * - Contraste: la barra de desplazamiento llega a 3:1 contra su pista (y mas con el puntero encima); el de las
 *   lineas de la cuadricula se informa, no hace fallar.
 */
const EPS = 1.5;
const box = page => page.locator('#tableContainer .tt-box');

// Bordes izquierdos (ancho y color) de las celdas visibles del encabezado y de la primera fila
function verticalLines(page) {
    return page.locator('#tableContainer table').evaluate(table => {
        const row = tr => [...tr.cells].filter(c => c.getClientRects().length > 0).map(c => {
            const cs = getComputedStyle(c);
            return { cls: c.className, width: parseFloat(cs.borderLeftWidth), color: cs.borderLeftColor };
        });
        return { head: row(table.tHead.rows[0]), body: row(table.tBodies[0].rows[0]) };
    });
}

// Ancho esperado de cada linea vertical: 2 px entre grupos (fila | variables | pasos | resultado), 1 px dentro
function expectedWidths(cells) {
    return cells.map((c, i) => {
        if (i === 0) return 0;
        if (i === 1 || /\bsub-first\b/.test(c.cls) || /\bres\b/.test(c.cls)) return 2;
        return 1;
    });
}

for (const theme of THEMES) {
    for (const { slug, expr } of EXPRESSIONS.filter(e => ['corta', 'demorgan', 'limite'].includes(e.slug))) {
        test(`cuadricula 2-B con separadores de grupo, con y sin pasos · ${slug} · ${theme}`, async ({ page }) => {
            await openApp(page, theme);
            await generate(page, expr);
            for (const steps of [true, false]) {
                if (!steps) await page.locator('#tableContainer .tt-steps').click();
                const { head, body } = await verticalLines(page);
                const state = steps ? 'con pasos' : 'sin pasos';
                expect(head.map(c => c.width), `encabezado ${state}`).toEqual(expectedWidths(head));
                expect(body.map(c => c.width), `cuerpo ${state}`).toEqual(expectedWidths(body));
                // Un solo gris, igual en el encabezado y en el cuerpo
                const colors = new Set([...head, ...body].slice(1).filter(c => c.width > 0).map(c => c.color));
                expect([...colors], `lineas verticales de mas de un color (${state})`).toHaveLength(1);
            }
        });
    }

    test(`encabezado sin escalon e interruptor centrado · ${theme}`, async ({ page }) => {
        await openApp(page, theme);
        await generate(page, '~(p∨q)↔(~p∧~q)');
        // --hh medido con una sonda dentro de la tabla, contra la altura real del encabezado
        const { hh, thead } = await page.locator('#tableContainer .tt').evaluate(tt => {
            const probe = document.createElement('div');
            probe.style.cssText = 'position:absolute;visibility:hidden;height:var(--hh)';
            tt.appendChild(probe);
            const hh = probe.getBoundingClientRect().height;
            probe.remove();
            return { hh, thead: tt.querySelector('thead').getBoundingClientRect().height };
        });
        expect(hh, '--hh no definido').toBeGreaterThan(0);
        expect(Math.abs(hh - thead), `--hh (${hh}) distinto de la altura del encabezado (${thead})`).toBeLessThanOrEqual(EPS);

        for (const pressed of ['true', 'false']) {
            const toggle = page.locator('#tableContainer .tt-steps');
            if (await toggle.getAttribute('aria-pressed') !== pressed) await toggle.click();
            const offset = await page.locator('#tableContainer th.idx').evaluate(th => {
                const c = th.getBoundingClientRect();
                const s = th.querySelector('.tt-sw').getBoundingClientRect();
                return { x: (s.left + s.width / 2) - (c.left + c.width / 2), y: (s.top + s.height / 2) - (c.top + c.height / 2) };
            });
            expect(Math.abs(offset.x), `interruptor descentrado en horizontal (aria-pressed=${pressed})`).toBeLessThanOrEqual(EPS);
            expect(Math.abs(offset.y), `interruptor descentrado en vertical (aria-pressed=${pressed})`).toBeLessThanOrEqual(EPS);
        }
    });
}

for (const { slug, expr } of EXPRESSIONS) {
    test(`la tarjeta toma el ancho de su tabla y queda centrada · ${slug}`, async ({ page }, testInfo) => {
        await openApp(page);
        await generate(page, expr);
        const m = await box(page).evaluate(el => {
            const tableEl = el.querySelector('table');
            const t = tableEl.getBoundingClientRect();
            // Ancho natural de la tabla (sin estirarse): se mide un momento con width: max-content
            const before = tableEl.style.width;
            tableEl.style.width = 'max-content';
            const natural = tableEl.getBoundingClientRect().width;
            tableEl.style.width = before;
            const b = el.getBoundingClientRect();
            const c = el.closest('#tableContainer').getBoundingClientRect();
            return {
                table: t.width, natural, client: el.clientWidth, scrollWidth: el.scrollWidth, box: b.width,
                boxCenter: b.left + b.width / 2, containerCenter: c.left + c.width / 2, container: c.width,
            };
        });
        const fits = m.scrollWidth <= m.client + EPS;
        testInfo.annotations.push({ type: 'tarjeta', description: JSON.stringify({ cabe: fits, tabla: Math.round(m.table), tarjeta: Math.round(m.box), contenedor: Math.round(m.container) }) });
        if (fits) {
            expect(Math.abs(m.table - m.natural), `la tabla se estira (${Math.round(m.table)} px, natural ${Math.round(m.natural)} px)`).toBeLessThanOrEqual(EPS);
            expect(Math.abs(m.client - m.table), 'la tarjeta es mas ancha que su tabla').toBeLessThanOrEqual(EPS);
        } else {
            expect(Math.abs(m.box - m.container), 'la tabla no cabe: la tarjeta debe ocupar todo el ancho').toBeLessThanOrEqual(EPS);
        }
        expect(Math.abs(m.boxCenter - m.containerCenter), 'tarjeta descentrada').toBeLessThanOrEqual(EPS);
    });
}

// Medidas que deben crecer de forma continua con el ancho de la pantalla
function sizes(page) {
    return page.evaluate(() => {
        const px = (el, prop) => parseFloat(getComputedStyle(el)[prop]);
        const input = document.getElementById('expressionInput');
        const h1 = document.querySelector('.main-header h1');
        const table = document.querySelector('#tableContainer table');
        const cell = document.querySelector('#tableContainer tbody td.var');
        return {
            campoAncho: input.getBoundingClientRect().width,
            campoAlto: input.getBoundingClientRect().height,
            campoLetra: px(input, 'fontSize'),
            tablaLetra: px(table, 'fontSize'),
            celdaRelleno: px(cell, 'paddingLeft'),
            tarjetaRadio: px(document.querySelector('#tableContainer .tt-box'), 'borderTopLeftRadius'),
            tituloLetra: px(h1, 'fontSize'),
            tituloInterlineado: px(h1, 'lineHeight'),
        };
    });
}

// Cambio maximo de cada medida en un paso de 10 px
const MAX_STEP = { campoAncho: 10 + EPS, campoAlto: 1, campoLetra: 1, tablaLetra: 1, celdaRelleno: 1, tarjetaRadio: 1, tituloLetra: 1, tituloInterlineado: 1 };

test('recorrido de 320 a 1440 px: tamaños continuos, sin saltos, y sin desborde', async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    await openApp(page);
    await generate(page, '(p∧q)→r');
    let prev = null;
    const samples = {};
    const jumps = [];
    for (let width = 320; width <= 1440; width += 10) {
        await page.setViewportSize({ width, height: 800 });
        const s = await sizes(page);
        if (width % 160 === 0 || width === 1440) samples[width] = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Math.round(v * 10) / 10]));
        expect(s.campoLetra, `letra del campo menor de 16 px a ${width} px`).toBeGreaterThanOrEqual(16);
        const o = await pageOverflow(page);
        expect(o.scrollWidth, `desborde a ${width} px: ${o.offenders.join(', ')}`).toBeLessThanOrEqual(o.innerWidth);
        if (prev) {
            for (const [key, value] of Object.entries(s)) {
                const delta = value - prev.s[key];
                if (delta < -0.5 || delta > MAX_STEP[key]) jumps.push(`${key}: ${prev.s[key].toFixed(1)} → ${value.toFixed(1)} entre ${prev.width} y ${width} px`);
            }
        }
        prev = { width, s };
    }
    testInfo.annotations.push({ type: 'tamaños', description: JSON.stringify(samples) });
    expect(jumps, 'saltos o retrocesos al crecer la pantalla').toEqual([]);
});

test('recorrido de 320 a 1440 px en la privacidad: titulos continuos y sin desborde', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto(texts().privacy);
    let prev = null;
    const jumps = [];
    for (let width = 320; width <= 1440; width += 10) {
        await page.setViewportSize({ width, height: 800 });
        const s = await page.evaluate(() => Object.fromEntries(['.main-header .site-title', '.learn h1'].map(sel => {
            const cs = getComputedStyle(document.querySelector(sel));
            return [[`${sel} letra`, parseFloat(cs.fontSize)], [`${sel} interlineado`, parseFloat(cs.lineHeight)]];
        }).flat()));
        const o = await pageOverflow(page);
        expect(o.scrollWidth, `desborde a ${width} px: ${o.offenders.join(', ')}`).toBeLessThanOrEqual(o.innerWidth);
        if (prev) {
            for (const [key, value] of Object.entries(s)) {
                const delta = value - prev.s[key];
                if (delta < -0.5 || delta > 1) jumps.push(`${key}: ${prev.s[key]} → ${value} entre ${prev.width} y ${width} px`);
            }
        }
        prev = { width, s };
    }
    expect(jumps, 'saltos o retrocesos al crecer la pantalla').toEqual([]);
});

// Contraste (WCAG) de dos colores; el primero puede tener transparencia y se mezcla sobre el segundo
function contrastScript() {
    return () => {
        const parse = c => (c.match(/[\d.]+/g) || []).map(Number);
        const lum = ([r, g, b]) => {
            const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
            return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const blend = (fg, bg) => { const a = fg[3] ?? 1; return [0, 1, 2].map(i => fg[i] * a + bg[i] * (1 - a)); };
        const ratio = (fg, bg) => { const [l1, l2] = [lum(blend(parse(fg), parse(bg))), lum(parse(bg))].sort((a, b) => b - a); return (l1 + 0.05) / (l2 + 0.05); };
        const tt = document.querySelector('#tableContainer .tt');
        const probe = (prop, value) => {
            const el = document.createElement('div');
            el.style[prop] = value;
            tt.appendChild(el);
            const out = getComputedStyle(el)[prop];
            el.remove();
            return out;
        };
        const surface = probe('backgroundColor', 'var(--surface)');
        const td = document.querySelector('#tableContainer tbody td.var + td.var') || document.querySelector('#tableContainer tbody td.res');
        const cs = getComputedStyle(td);
        const r = v => Math.round(v * 100) / 100;
        return {
            lineaVertical: r(ratio(cs.borderLeftColor, surface)),
            lineaHorizontal: r(ratio(probe('backgroundColor', 'var(--grid)'), surface)),
            separador: r(ratio(probe('backgroundColor', 'var(--vline)'), surface)),
            barra: r(ratio(probe('backgroundColor', 'var(--sb)'), surface)),
            barraHover: r(ratio(probe('backgroundColor', 'var(--sb-hover)'), surface)),
        };
    };
}

for (const theme of THEMES) {
    test(`contraste de la barra (3:1) y de la cuadricula (se informa) · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await generate(page, '(p∧q)→r');
        const contrast = await page.evaluate(contrastScript());
        testInfo.annotations.push({ type: 'contraste', description: JSON.stringify(contrast) });
        // Lineas: solo que existan (un valor de 1 seria una linea invisible). Barra: 3:1 contra su pista
        for (const [name, value] of Object.entries(contrast)) {
            expect(value, `${name}: color sin definir o invisible`).toBeGreaterThan(1);
        }
        expect(contrast.barra, 'barra en reposo contra su pista').toBeGreaterThanOrEqual(3);
        expect(contrast.barraHover, 'la barra con el puntero encima no se destaca').toBeGreaterThan(contrast.barra);
    });
}
