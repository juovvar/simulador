// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test, EXPRESSIONS, THEMES, openApp, generate, scrollBox, measureTable, pageOverflow } from './helpers.js';

/**
 * Tabla de verdad en cada proyecto (escritorio, Android, iPhone, Android pequeño):
 * desborde de la pagina, desplazamiento, columna de resultado normal (se desplaza con la tabla y sus filas estan
 * alineadas con las demas), encabezado fijo arriba y celdas legibles.
 * Hasta la 3.2.0 el resultado era una columna fija a la derecha; la decision 1 del mockup 3.3.0 la quito.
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

            test('el resultado es una columna normal: se desplaza con la tabla y sus filas estan alineadas', async () => {
                // Sin posicion fija a los lados: solo el encabezado queda fijo arriba
                const positions = await box.evaluate(el => ['thead th.res', 'tbody td.res'].map(sel => {
                    const cs = getComputedStyle(el.querySelector(sel));
                    return { sel, position: cs.position, left: cs.left, right: cs.right };
                }));
                for (const p of positions) {
                    expect(p.left, `${p.sel}: left`).toBe('auto');
                    expect(p.right, `${p.sel}: right`).toBe('auto');
                }
                expect(positions[1].position, 'td.res fija').toBe('static');

                // Bordes de arriba y de abajo de cada fila iguales en todas sus celdas (encabezado incluido)
                const rows = await box.evaluate(el => [...el.querySelectorAll('tr')].map(tr => [...tr.cells]
                    .filter(c => c.getClientRects().length > 0)
                    .map(c => { const b = c.getBoundingClientRect(); return [b.top, b.bottom]; })));
                // Se juntan primero y se comprueban de una vez (miles de expect por separado tardan segundos)
                const misaligned = rows.flatMap((cells, i) => cells
                    .map(([top, bottom], j) => ({ j, top: top - cells[0][0], bottom: bottom - cells[0][1] }))
                    .filter(c => Math.abs(c.top) > EPS || Math.abs(c.bottom) > EPS)
                    .map(c => `fila ${i}, celda ${c.j}: arriba ${c.top.toFixed(1)} px, abajo ${c.bottom.toFixed(1)} px`));
                expect(rows.length).toBeGreaterThan(1);
                expect(misaligned, 'celdas desalineadas con su fila').toEqual([]);

                // Al desplazar la tarjeta, el resultado se mueve lo mismo que el resto de la tabla
                const m0 = await measureTable(box);
                if (m0.scrollWidth <= m0.clientWidth + EPS) {
                    test.info().annotations.push({ type: 'nota', description: 'la tabla cabe: no hace falta desplazar' });
                    return;
                }
                await scrollBox(box, { left: 'max' });
                const m1 = await measureTable(box);
                const moved = m1.scrollLeft - m0.scrollLeft;
                for (const [name, a, b] of [['encabezado', m0.resTh, m1.resTh], ['celda', m0.resTd, m1.resTd], ['tabla', m0.table, m1.table]]) {
                    expect(Math.abs((a.left - b.left) - moved), `${name}: no se movio con el desplazamiento`).toBeLessThanOrEqual(EPS);
                }
                // Desplazada al maximo, el resultado queda a la vista, pegado al borde derecho
                expect(Math.abs(m1.resTh.right - m1.view.right), 'el resultado no llega al borde derecho').toBeLessThanOrEqual(EPS);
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

            test('ninguna celda queda cortada, encimada o tapada', async ({ page }) => {
                const m = await measureTable(box);

                // Texto de los encabezados completo dentro de su celda
                const clipped = m.headers.filter(h => h.clipped).map(h => h.text);
                expect(clipped, 'encabezados con el texto cortado').toEqual([]);

                for (const left of [0, 'max']) {
                    await scrollBox(box, { left });
                    const s = await measureTable(box);
                    // Los encabezados no se enciman entre si (el del resultado tampoco)
                    const flow = [...s.headers].sort((a, b) => a.rect.left - b.rect.left);
                    for (let i = 1; i < flow.length; i++) {
                        expect(flow[i].rect.left, `"${flow[i].text}" encima de "${flow[i - 1].text}"`)
                            .toBeGreaterThanOrEqual(flow[i - 1].rect.right - EPS);
                    }
                    // Lo que se ve completo dentro de la tarjeta no lo tapa ningun otro elemento
                    const hidden = await box.evaluate(el => {
                        const out = [];
                        const b0 = el.getBoundingClientRect();
                        const viewLeft = b0.left + el.clientLeft;
                        const viewRight = viewLeft + el.clientWidth;
                        for (const th of el.querySelectorAll('thead th')) {
                            const b = th.getBoundingClientRect();
                            if (b.left < viewLeft || b.right > viewRight) continue;
                            const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
                            if (!hit || !th.contains(hit)) out.push(th.textContent);
                        }
                        return out;
                    });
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
        const visibleCols = m.headers.filter(h => h.rect.left >= m.view.left - EPS && h.rect.right <= m.view.right + EPS).length;
        const metrics = {
            proyecto: testInfo.project.name,
            expresion: expr,
            pantalla: page.viewportSize().width,
            anchoTarjeta: Math.round(viewWidth),
            anchoTabla: Math.round(m.table.width),
            anchoResultado: Math.round(m.resTh.width),
            // Cuanto hay que desplazar para ver el resultado completo (0: se ve al inicio)
            desplazamientoHastaResultado: Math.max(0, Math.round(m.resTh.right - m.view.right)),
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
