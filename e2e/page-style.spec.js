// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test, THEMES, openApp } from './helpers.js';

/**
 * Fuente del sistema en toda la pagina, campo vacio con texto de ayuda legible (4,5:1), borde del campo
 * visible (3:1 contra la pagina y contra el campo) y boton de tema solo con el icono.
 */

const PLACEHOLDER = 'Ingrese la proposición lógica...';
const MIN_TEXT = 4.5;
const MIN_BORDER = 3;
const COLORS = {
    claro: { placeholder: 'rgb(107, 114, 128)', border: 'rgb(134, 142, 150)' },
    oscuro: { placeholder: 'rgb(138, 144, 153)', border: 'rgb(107, 114, 128)' },
};

// Colores del campo y de la pagina, y contrastes calculados en el navegador
function measureField(page) {
    return page.evaluate(() => {
        const parse = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);
        const lum = c => c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
            .reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
        const ratio = (a, b) => { const [hi, lo] = [lum(parse(a)), lum(parse(b))].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
        const input = document.getElementById('expressionInput');
        const cs = getComputedStyle(input);
        // Chromium y WebKit devuelven el estilo calculado del pseudoelemento
        const placeholder = getComputedStyle(input, '::placeholder').color;
        const fieldBg = cs.backgroundColor;
        const pageBg = getComputedStyle(document.body).backgroundColor;
        return {
            placeholder, border: cs.borderTopColor, fieldBg, pageBg, textAlign: cs.textAlign,
            placeholderContrast: ratio(placeholder, fieldBg),
            borderPage: ratio(cs.borderTopColor, pageBg),
            borderField: ratio(cs.borderTopColor, fieldBg),
        };
    });
}

for (const theme of THEMES) {
    test(`fuente del sistema en toda la pagina · ${theme}`, async ({ page }) => {
        await openApp(page, theme);
        const fonts = await page.evaluate(() => Object.fromEntries(
            [['body', 'body'], ['titulo', 'h1'], ['campo', '#expressionInput'], ['teclado', '.btn-symbol'],
                ['generar', '#btnGenerate'], ['pie', '.footer-credits']]
                .map(([name, sel]) => [name, getComputedStyle(document.querySelector(sel)).fontFamily])));
        for (const [name, family] of Object.entries(fonts)) {
            expect(family, `fuente de ${name}`).toMatch(/^system-ui\b/);
            expect(family, `fuente de ${name}`).not.toMatch(/Montserrat|Work Sans/);
        }
    });

    test(`campo vacio: texto de ayuda y borde legibles · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        // Sin transiciones: el fondo de la pagina cambia de tema con una animacion
        await page.addStyleTag({ content: '*{transition:none!important}' });
        const input = page.locator('#expressionInput');
        await expect(input).toHaveValue('');
        await expect(input).toHaveAttribute('placeholder', PLACEHOLDER);

        const m = await measureField(page);
        expect(m.textAlign, 'texto del campo y de ayuda centrado').toBe('center');
        expect(m.placeholder, 'color del texto de ayuda').toBe(COLORS[theme].placeholder);
        expect(m.border, 'color del borde del campo').toBe(COLORS[theme].border);
        expect(m.placeholderContrast, 'contraste del texto de ayuda contra el campo').toBeGreaterThanOrEqual(MIN_TEXT);
        expect(m.borderPage, 'contraste del borde contra la pagina').toBeGreaterThanOrEqual(MIN_BORDER);
        expect(m.borderField, 'contraste del borde contra el campo').toBeGreaterThanOrEqual(MIN_BORDER);

        const metrics = {
            proyecto: testInfo.project.name, tema: theme,
            ayuda: +m.placeholderContrast.toFixed(2), bordePagina: +m.borderPage.toFixed(2), bordeCampo: +m.borderField.toFixed(2),
        };
        const dir = path.join(process.env.SHOTS_DIR || 'e2e-screenshots', testInfo.project.name);
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, `metricas-campo-${theme}.json`), JSON.stringify(metrics, null, 2));
        testInfo.annotations.push({ type: 'contraste', description: JSON.stringify(metrics) });
    });

    test(`boton de tema solo con el icono · ${theme}`, async ({ page }) => {
        await openApp(page, theme);
        const btn = page.locator('#themeToggleBtn');
        await expect(btn).toBeVisible();
        await expect(btn).toHaveText(theme === 'oscuro' ? '🔌' : '💡');
        await expect(btn).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await expect(btn).toHaveCSS('border-top-style', 'none');
        await expect(btn).toHaveCSS('box-shadow', 'none');
    });
}
