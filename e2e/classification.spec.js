// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test, EXPRESSIONS, THEMES, openApp, generate, messages, scrollBox, textContrasts } from './helpers.js';

/**
 * Pildora de clasificacion: texto y color correctos, centrada debajo de la tarjeta (fuera del area desplazable),
 * anunciada con role="status", con contraste de al menos 4,5:1, una sola a la vez y que desaparece con el error,
 * la papelera o el campo vacio.
 */

const EPS = 1.5;
// Contraste minimo del texto normal (WCAG AA); 15 px en negrita no cuenta como texto grande
const MIN_CONTRAST = 4.5;
const CASES = [
    { expr: 'p∨~p', kind: 'tautologia', color: { claro: 'rgb(22, 101, 52)', oscuro: 'rgb(74, 222, 128)' } },
    { expr: 'p∧~p', kind: 'contradiccion', color: { claro: 'rgb(168, 45, 36)', oscuro: 'rgb(251, 125, 114)' } },
    { expr: '(p∧q)→r', kind: 'contingencia', color: { claro: 'rgb(27, 69, 145)', oscuro: 'rgb(77, 163, 255)' } },
];
const LONG = EXPRESSIONS.find(e => e.slug === 'limite').expr;

const pill = page => page.locator('#tableContainer .tt-class');

// El texto de cada clasificacion sale del catalogo del idioma (Tautología / Tautology...)

// Posicion de la pildora respecto a la tarjeta
function measurePill(page) {
    return page.evaluate(() => {
        const el = document.querySelector('#tableContainer .tt-class');
        const box = document.querySelector('#tableContainer .tt-box').getBoundingClientRect();
        const p = el.getBoundingClientRect();
        return {
            insideBox: !!el.closest('.tt-box'),
            gap: p.top - box.bottom,
            centerOffset: (p.left + p.width / 2) - (box.left + box.width / 2),
            right: p.right,
            left: p.left,
        };
    });
}

for (const theme of THEMES) {
    for (const c of CASES) {
        test(`${c.kind} · ${theme}`, async ({ page }, testInfo) => {
            await openApp(page, theme);
            await generate(page, c.expr);
            await expect(pill(page)).toHaveCount(1);
            await expect(pill(page)).toBeVisible();
            await expect(pill(page)).toHaveText(messages().classification[c.kind]);
            await expect(pill(page)).toHaveAttribute('data-kind', c.kind);
            await expect(pill(page)).toHaveAttribute('role', 'status');
            await expect(pill(page)).toHaveCSS('color', c.color[theme]);

            const m = await measurePill(page);
            expect(m.insideBox, 'la pildora no debe estar dentro del area desplazable').toBe(false);
            expect(m.gap, 'la pildora no queda debajo de la tarjeta').toBeGreaterThanOrEqual(-EPS);
            expect(Math.abs(m.centerOffset), 'la pildora no queda centrada bajo la tarjeta').toBeLessThanOrEqual(EPS);
            const [{ contrast }] = await textContrasts(pill(page));
            expect(contrast, 'contraste del texto de la pildora').toBeGreaterThanOrEqual(MIN_CONTRAST);

            // Metricas para el informe (no fallan)
            const metrics = {
                proyecto: testInfo.project.name, tema: theme, clasificacion: c.kind,
                distanciaTarjeta: +m.gap.toFixed(1), desviacionCentro: +m.centerOffset.toFixed(2), contraste: +contrast.toFixed(2),
            };
            const dir = path.join(process.env.SHOTS_DIR || 'e2e-screenshots', testInfo.project.name);
            await mkdir(dir, { recursive: true });
            await writeFile(path.join(dir, `metricas-pildora-${c.kind}-${theme}.json`), JSON.stringify(metrics, null, 2));
            testInfo.annotations.push({ type: 'metricas', description: JSON.stringify(metrics) });
        });
    }

    test(`la pildora sigue visible al desplazar una tabla ancha · ${theme}`, async ({ page }) => {
        await openApp(page, theme);
        const box = await generate(page, LONG);
        await scrollBox(box, { left: 'max', top: 'max' });
        await expect(pill(page)).toBeVisible();
        const m = await measurePill(page);
        expect(m.insideBox).toBe(false);
        expect(Math.abs(m.centerOffset)).toBeLessThanOrEqual(EPS);
        expect(m.left).toBeGreaterThanOrEqual(0);
        expect(m.right).toBeLessThanOrEqual(page.viewportSize().width);
    });
}

test('generar otra expresion actualiza la pildora (siempre una sola)', async ({ page }) => {
    await openApp(page);
    for (const c of [...CASES, CASES[0]]) {
        await generate(page, c.expr);
        await expect(pill(page)).toHaveCount(1);
        await expect(pill(page)).toHaveAttribute('data-kind', c.kind);
    }
});

test.describe('la pildora desaparece', () => {
    test.beforeEach(async ({ page }) => {
        await openApp(page);
        await generate(page, 'p∨~p');
        await expect(pill(page)).toBeVisible();
    });

    test('con un error', async ({ page }) => {
        await page.locator('#expressionInput').fill('p∧');
        await page.locator('#btnGenerate').click();
        await expect(page.locator('#expressionError')).toBeVisible();
        await expect(pill(page)).toHaveCount(0);
    });

    test('con la papelera', async ({ page }) => {
        await page.locator('#btnClear').click();
        await expect(pill(page)).toHaveCount(0);
    });

    test('al vaciar el campo', async ({ page }) => {
        await page.locator('#expressionInput').fill('');
        await expect(pill(page)).toHaveCount(0);
    });

    test('al generar con el campo vacio', async ({ page }) => {
        await page.locator('#expressionInput').evaluate(el => { el.value = ''; });
        await page.locator('#btnGenerate').click();
        await expect(pill(page)).toHaveCount(0);
    });
});
