// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { EXPRESSIONS, THEMES, openApp, generate, scrollBox } from './helpers.js';

/**
 * Pildora de clasificacion: texto y color correctos, centrada debajo de la tarjeta (fuera del area desplazable),
 * anunciada con role="status", una sola a la vez y que desaparece con el error, la papelera o el campo vacio.
 */

const EPS = 1.5;
const CASES = [
    { expr: 'p∨~p', kind: 'tautologia', text: 'Tautología', color: { claro: 'rgb(21, 128, 61)', oscuro: 'rgb(74, 222, 128)' } },
    { expr: 'p∧~p', kind: 'contradiccion', text: 'Contradicción', color: { claro: 'rgb(192, 53, 43)', oscuro: 'rgb(251, 125, 114)' } },
    { expr: '(p∧q)→r', kind: 'contingencia', text: 'Contingencia', color: { claro: 'rgb(27, 69, 145)', oscuro: 'rgb(77, 163, 255)' } },
];
const LONG = EXPRESSIONS.find(e => e.slug === 'limite').expr;

const pill = page => page.locator('#tableContainer .tt-class');

// Posicion de la pildora respecto a la tarjeta y contraste del texto sobre su fondo (mezclado con el de la pagina)
function measurePill(page) {
    return page.evaluate(() => {
        const parse = s => {
            const n = s.match(/[\d.]+/g).map(Number);
            return { r: n[0], g: n[1], b: n[2], a: n.length > 3 ? n[3] : 1 };
        };
        const over = (fg, bg) => ({
            r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1,
        });
        const lum = c => {
            const ch = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
            return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
        };
        const el = document.querySelector('#tableContainer .tt-class');
        const box = document.querySelector('#tableContainer .tt-box').getBoundingClientRect();
        const p = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const pageBg = parse(getComputedStyle(document.body).backgroundColor);
        const bg = over(parse(cs.backgroundColor), pageBg);
        const [hi, lo] = [lum(parse(cs.color)), lum(bg)].sort((a, b) => b - a);
        return {
            insideBox: !!el.closest('.tt-box'),
            gap: p.top - box.bottom,
            centerOffset: (p.left + p.width / 2) - (box.left + box.width / 2),
            contrast: (hi + 0.05) / (lo + 0.05),
            right: p.right,
            left: p.left,
        };
    });
}

for (const theme of THEMES) {
    for (const c of CASES) {
        test(`${c.text} · ${theme}`, async ({ page }, testInfo) => {
            await openApp(page, theme);
            await generate(page, c.expr);
            await expect(pill(page)).toHaveCount(1);
            await expect(pill(page)).toBeVisible();
            await expect(pill(page)).toHaveText(c.text);
            await expect(pill(page)).toHaveAttribute('data-kind', c.kind);
            await expect(pill(page)).toHaveAttribute('role', 'status');
            await expect(pill(page)).toHaveCSS('color', c.color[theme]);

            const m = await measurePill(page);
            expect(m.insideBox, 'la pildora no debe estar dentro del area desplazable').toBe(false);
            expect(m.gap, 'la pildora no queda debajo de la tarjeta').toBeGreaterThanOrEqual(-EPS);
            expect(Math.abs(m.centerOffset), 'la pildora no queda centrada bajo la tarjeta').toBeLessThanOrEqual(EPS);

            // Metricas para el informe (no fallan)
            const metrics = {
                proyecto: testInfo.project.name, tema: theme, clasificacion: c.kind,
                distanciaTarjeta: +m.gap.toFixed(1), desviacionCentro: +m.centerOffset.toFixed(2), contraste: +m.contrast.toFixed(2),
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
