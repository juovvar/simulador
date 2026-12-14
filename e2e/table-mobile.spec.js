// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { EXPRESSIONS, THEMES, openApp, generate, scrollBox, measureTable, pageOverflow } from './helpers.js';

/**
 * Tabla de verdad en cada proyecto (escritorio, Android, iPhone, Android pequeño):
 * desborde de la pagina, desplazamiento, columna de resultado fija, encabezado fijo y celdas legibles.
 */

// Tolerancia en px para redondeos de subpixel
const EPS = 1.5;

for (const theme of THEMES) {
    for (const { slug, expr } of EXPRESSIONS) {
        test.describe(`${slug} · ${theme}`, () => {
            let box;
            test.beforeEach(async ({ page }) => {
                await openApp(page, theme);
                box = await generate(page, expr);
            });

            test('la pagina no se desplaza horizontalmente', async ({ page }) => {
                const o = await pageOverflow(page);
                expect(o.scrollWidth, `documento mas ancho que la pantalla; se salen: ${o.offenders.join(', ')}`)
                    .toBeLessThanOrEqual(o.innerWidth);
            });

            test('la tabla se desplaza horizontalmente dentro de su tarjeta', async ({ page }) => {
                const m = await measureTable(box);
                // El contenedor exterior no debe desplazarse: solo la tarjeta
                expect(m.wrapper.scrollWidth, 'el contenedor exterior se desplaza (doble barra)')
                    .toBeLessThanOrEqual(m.wrapper.clientWidth + EPS);
                // La tarjeta no se sale de la pantalla
                expect(m.box.right, 'la tarjeta se sale de la pantalla').toBeLessThanOrEqual(page.viewportSize().width + EPS);
                if (m.scrollWidth <= m.clientWidth + EPS) {
                    test.info().annotations.push({ type: 'nota', description: 'la tabla cabe: no hace falta desplazar' });
                    return;
                }
                await scrollBox(box, { left: 'max' });
                const after = await measureTable(box);
                expect(after.scrollLeft, 'la tarjeta no se desplaza').toBeGreaterThan(0);
            });

            test('la columna de resultado queda fija y visible a la derecha', async () => {
                for (const left of [0, 'max']) {
                    await scrollBox(box, { left });
                    const m = await measureTable(box);
                    for (const [name, rect] of [['encabezado', m.resTh], ['celda', m.resTd]]) {
                        expect(Math.abs(rect.right - m.view.right), `${name} de resultado no pegado a la derecha (scrollLeft=${left})`)
                            .toBeLessThanOrEqual(EPS);
                        expect(rect.left, `${name} de resultado se sale por la izquierda (scrollLeft=${left})`)
                            .toBeGreaterThanOrEqual(m.view.left - EPS);
                    }
                }
            });

            test('el encabezado queda fijo al desplazar verticalmente', async () => {
                const m0 = await measureTable(box);
                if (m0.scrollHeight <= m0.clientHeight + EPS) {
                    test.info().annotations.push({ type: 'nota', description: 'la tabla cabe en alto: no hace falta desplazar' });
                    return;
                }
                await scrollBox(box, { top: Math.round((m0.scrollHeight - m0.clientHeight) / 2) });
                const m = await measureTable(box);
                expect(m.scrollTop, 'la tarjeta no se desplaza en vertical').toBeGreaterThan(0);
                for (const h of m.headers) {
                    expect(Math.abs(h.rect.top - m.view.top), `encabezado "${h.text}" no queda arriba`).toBeLessThanOrEqual(EPS);
                }
            });

            test('ninguna celda queda cortada, encimada o tapada por la columna fija', async ({ page }) => {
                const m = await measureTable(box);
                const viewWidth = m.view.right - m.view.left;

                // Texto de los encabezados completo dentro de su celda
                const clipped = m.headers.filter(h => h.clipped).map(h => h.text);
                expect(clipped, 'encabezados con el texto cortado').toEqual([]);

                // La columna fija cabe en la tarjeta
                expect(m.resTh.width, `la columna de resultado (${Math.round(m.resTh.width)} px) no cabe en la tarjeta (${Math.round(viewWidth)} px)`)
                    .toBeLessThanOrEqual(viewWidth + EPS);

                // Cada columna se puede ver completa a la izquierda de la columna fija
                const free = viewWidth - m.resTh.width;
                const tooWide = m.headers
                    .filter(h => !h.cls.includes('res') && h.rect.width > free + EPS)
                    .map(h => `"${h.text}" (${Math.round(h.rect.width)} px > ${Math.round(free)} px libres)`);
                expect(tooWide, 'columnas que nunca se ven completas junto a la columna fija').toEqual([]);

                for (const left of [0, 'max']) {
                    await scrollBox(box, { left });
                    const s = await measureTable(box);
                    // Los encabezados no se enciman entre si (salvo los que pasan debajo de la columna fija)
                    const flow = s.headers.filter(h => !h.cls.includes('res')).sort((a, b) => a.rect.left - b.rect.left);
                    for (let i = 1; i < flow.length; i++) {
                        expect(flow[i].rect.left, `"${flow[i].text}" encima de "${flow[i - 1].text}"`)
                            .toBeGreaterThanOrEqual(flow[i - 1].rect.right - EPS);
                    }
                    // Lo que se ve a la izquierda de la columna fija es lo que debe verse
                    const hidden = await box.evaluate((el, resLeft) => {
                        const out = [];
                        const viewLeft = el.getBoundingClientRect().left + el.clientLeft;
                        for (const th of el.querySelectorAll('thead th:not(.res)')) {
                            const b = th.getBoundingClientRect();
                            if (b.left < viewLeft || b.right > resLeft) continue;
                            const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
                            if (!hit || !th.contains(hit)) out.push(th.textContent);
                        }
                        return out;
                    }, s.resTh.left);
                    expect(hidden, `encabezados visibles tapados por otro elemento (scrollLeft=${left})`).toEqual([]);
                }

                // Pagina sin texto fuera de la pantalla
                const o = await pageOverflow(page);
                expect(o.offenders, 'elementos fuera de la pantalla').toEqual([]);
            });
        });
    }
}

// Metricas de legibilidad (no fallan): se guardan para el informe
for (const { slug, expr } of EXPRESSIONS) {
    test(`metricas de legibilidad · ${slug}`, async ({ page }, testInfo) => {
        await openApp(page, 'claro');
        const box = await generate(page, expr);
        const m = await measureTable(box);
        const viewWidth = m.view.right - m.view.left;
        const nonRes = m.headers.filter(h => !h.cls.includes('res'));
        const visibleCols = nonRes.filter(h => h.rect.left >= m.view.left - EPS && h.rect.right <= m.resTh.left + EPS).length;
        const metrics = {
            proyecto: testInfo.project.name,
            expresion: expr,
            pantalla: page.viewportSize().width,
            anchoTarjeta: Math.round(viewWidth),
            anchoTabla: Math.round(m.table.width),
            anchoResultado: Math.round(m.resTh.width),
            porcentajeResultado: Math.round((m.resTh.width / viewWidth) * 100),
            columnas: m.headers.length,
            columnasVisiblesAlInicio: visibleCols,
            encabezadoMasAncho: Math.round(Math.max(...nonRes.map(h => h.rect.width))),
            pantallasDeAncho: +(m.scrollWidth / m.clientWidth).toFixed(1),
        };
        const dir = path.join(process.env.SHOTS_DIR || 'e2e-screenshots', testInfo.project.name);
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, `metricas-${slug}.json`), JSON.stringify(metrics, null, 2));
        await testInfo.attach('metricas', { body: JSON.stringify(metrics, null, 2), contentType: 'application/json' });
    });
}
