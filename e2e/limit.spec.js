// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { test, THEMES, generate, messages, openApp, pageOverflow, recordClipboard, textContrasts } from './helpers.js';
import { MAX_VARIABLES } from '../site/js/logic/operators.js';

/**
 * Limite de variables distintas (10 = 1.024 filas, sin virtualizacion ni paginacion): con 10 variables la tabla se
 * dibuja completa y se clasifica bien; con 11 aparece el error del limite en el idioma de la pagina.
 * Con 9 o 10 variables, «Generando tabla…» aparece y se pinta antes de dibujar la tabla, con «Generar tabla»
 * deshabilitado, y desaparece al terminar; con 8 o menos no aparece. Igual desde el boton, Enter, los ejemplos y #expr.
 * Los tiempos (generar y exportar la tabla mas pesada que cabe en 50 caracteres) se anotan para el informe; no hacen
 * fallar la prueba porque dependen de la maquina.
 */
const vars = n => 'abcdefghijk'.slice(0, n).split('').join('∧');
const TEN = vars(10);
const ELEVEN = vars(11);
// La mas pesada con 10 variables: 47 caracteres, 15 pasos, 26 columnas + numero de fila
const HEAVY = '((a∧b)∨(c∧d))↔((e→f)Δ(~g∨h))∧(~(i→j)∨(a↔~b))∨~c';

// Registra, desde antes de cargar, cada cambio del aviso, del boton y de la tabla, y los cuadros pintados con el
// aviso a la vista: asi se ve el orden (aviso → cuadro → tabla → aviso vacio)
async function recordNotice(page) {
    await page.addInitScript(() => {
        window.__log = [];
        const snapshot = () => ({
            text: document.getElementById('generateStatus')?.textContent ?? '',
            disabled: !!document.getElementById('btnGenerate')?.disabled,
            rows: document.querySelectorAll('#tableContainer tbody tr').length,
        });
        const same = (a, b) => a && a.text === b.text && a.disabled === b.disabled && a.rows === b.rows;
        new MutationObserver(() => {
            const entry = snapshot();
            const last = window.__log.filter(e => !e.frame).at(-1);
            if (same(last, entry)) return;
            window.__log.push(entry);
            if (entry.text) requestAnimationFrame(() => window.__log.push({ frame: true, rows: snapshot().rows }));
        }).observe(document, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled'] });
    });
}

// Comprueba el registro: con aviso (aviso con boton deshabilitado y sin tabla → cuadro pintado sin tabla → tabla →
// aviso vacio y boton habilitado) o sin el
async function expectNotice(page, rows, shown) {
    await expect(page.locator('#tableContainer tbody tr')).toHaveCount(rows);
    await expect(page.locator('#generateStatus')).toHaveText('');
    await expect(page.locator('#btnGenerate')).toBeEnabled();
    const log = await page.evaluate(() => window.__log);
    const noticeAt = log.findIndex(e => e.text);
    if (!shown) {
        expect(noticeAt, `aviso con menos de 9 variables: ${JSON.stringify(log)}`).toBe(-1);
        return;
    }
    expect(noticeAt, 'no aparecio el aviso').toBeGreaterThanOrEqual(0);
    const notice = log[noticeAt];
    expect(notice).toEqual({ text: messages().generating, disabled: true, rows: 0 });
    const frameAt = log.findIndex((e, i) => i > noticeAt && e.frame);
    const tableAt = log.findIndex((e, i) => i > noticeAt && !e.frame && e.rows > 0);
    expect(frameAt, 'no se pinto un cuadro con el aviso').toBeGreaterThan(noticeAt);
    expect(log[frameAt].rows, 'el cuadro con el aviso ya tenia la tabla').toBe(0);
    expect(tableAt, 'la tabla se dibujo antes de pintar el aviso').toBeGreaterThan(frameAt);
    const last = log.filter(e => !e.frame).at(-1);
    expect(last).toEqual({ text: '', disabled: false, rows });
}

test('el limite es de 10 variables', () => {
    expect(MAX_VARIABLES).toBe(10);
});

for (const [expr, kind] of [[TEN, 'contingencia'], [`(${TEN})→a`, 'tautologia'], [`${TEN}∧~j`, 'contradiccion']]) {
    test(`10 variables: 1.024 filas y ${kind}`, async ({ page }) => {
        await openApp(page);
        await generate(page, expr);
        await expect(page.locator('#tableContainer tbody tr')).toHaveCount(1024);
        await expect(page.locator('#tableContainer thead th.var')).toHaveCount(10);
        await expect(page.locator('#tableContainer .tt-class')).toHaveAttribute('data-kind', kind);
        await expect(page.locator('#tableContainer .tt-class')).toHaveText(messages().classification[kind]);
        // Primera fila toda verdadera, ultima toda falsa (en las variables)
        const { trueLetter, falseLetter } = messages();
        const row = n => page.locator(`#tableContainer tbody tr:nth-child(${n}) td.var`);
        await expect(row(1)).toHaveText(Array(10).fill(trueLetter));
        await expect(row(1024)).toHaveText(Array(10).fill(falseLetter));
    });
}

test('11 variables: el error del limite, sin tabla', async ({ page }) => {
    await openApp(page);
    await page.locator('#expressionInput').fill(ELEVEN);
    await page.locator('#btnGenerate').click();
    await expect(page.locator('#expressionError')).toHaveText(messages().errors.tooManyVariables({ count: 11, max: 10 }));
    await expect(page.locator('#expressionInput')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#tableContainer > *')).toHaveCount(0);
    await expect(page.locator('#generateStatus')).toHaveText('');
});

test('aviso de espera: region anunciada y vacia al cargar', async ({ page }) => {
    await openApp(page);
    const status = page.locator('#generateStatus');
    await expect(status).toHaveAttribute('role', 'status');
    await expect(status).toHaveAttribute('aria-live', 'polite');
    await expect(status).toHaveText('');
});

// El aviso se lee (contraste de 4,5 o mas) y no desborda la pagina, en los dos temas
for (const theme of THEMES) {
    test(`aviso de espera legible y sin desborde · ${theme}`, async ({ page }) => {
        await openApp(page, theme);
        await page.addStyleTag({ content: '*{transition:none!important}' });
        // Mismo estado que mientras se dibuja una tabla grande, fijo para poder medirlo
        await page.evaluate(text => {
            document.getElementById('btnGenerate').disabled = true;
            document.getElementById('generateStatus').textContent = text;
        }, messages().generating);
        const values = await textContrasts(page.locator('#generateStatus'));
        expect(values.length).toBeGreaterThan(0);
        for (const v of values) expect(v.contrast, `"${v.text}"`).toBeGreaterThanOrEqual(4.5);
        const o = await pageOverflow(page);
        expect(o.scrollWidth, o.offenders.join(', ')).toBeLessThanOrEqual(o.innerWidth);
    });
}

for (const [n, shown] of [[8, false], [9, true], [10, true]]) {
    test(`aviso de espera con ${n} variables desde el boton: ${shown ? 'aparece' : 'no aparece'}`, async ({ page }) => {
        await recordNotice(page);
        await openApp(page);
        await page.locator('#expressionInput').fill(vars(n));
        await page.locator('#btnGenerate').click();
        await expectNotice(page, 2 ** n, shown);
    });
}

// Con teclado: el boton tiene el foco, se deshabilita mientras se dibuja (el navegador le quita el foco) y al
// terminar lo recupera. Con el raton no se mira el foco: Safari no se lo da a un boton al hacer clic
test('aviso de espera con el teclado en «Generar tabla» (10 variables): el foco vuelve al boton', async ({ page }) => {
    await recordNotice(page);
    await openApp(page);
    await page.locator('#expressionInput').fill(TEN);
    await page.locator('#btnGenerate').focus();
    await page.keyboard.press('Space');
    await expectNotice(page, 1024, true);
    await expect(page.locator('#btnGenerate')).toBeFocused();
});

test('aviso de espera con Enter (10 variables)', async ({ page }) => {
    await recordNotice(page);
    await openApp(page);
    await page.locator('#expressionInput').fill(TEN);
    await page.locator('#expressionInput').press('Enter');
    await expectNotice(page, 1024, true);
});

test('aviso de espera desde un ejemplo (10 variables), que despues lleva la pagina a la tabla', async ({ page }) => {
    await recordNotice(page);
    await openApp(page);
    const chip = page.locator('.example-chip').first();
    await chip.evaluate((el, expr) => el.setAttribute('data-expr', expr), TEN);
    await chip.click();
    await expectNotice(page, 1024, true);
    await expect(page.locator('#expressionInput')).toHaveValue(TEN);
    await expect(page.locator('#tableContainer .tt-class')).toBeInViewport();
});

test('aviso de espera al abrir un enlace con #expr (10 variables) y al cambiar el fragmento', async ({ page }) => {
    await recordNotice(page);
    await openApp(page, 'claro', `#expr=${encodeURIComponent(TEN)}`);
    await expectNotice(page, 1024, true);

    // Otro fragmento con la pagina abierta: tambien con aviso (9 variables), y sin aviso con 3
    await page.evaluate(() => { window.__log = []; });
    await page.evaluate(hash => { window.location.hash = hash; }, `#expr=${encodeURIComponent(vars(9))}`);
    await expectNotice(page, 512, true);
    await page.evaluate(() => { window.__log = []; });
    await page.evaluate(hash => { window.location.hash = hash; }, `#expr=${encodeURIComponent(vars(3))}`);
    await expectNotice(page, 8, false);
});

test('tiempos con 10 variables: generar la tabla y exportarla (se informan)', async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    await recordClipboard(page);
    await openApp(page);
    await page.addStyleTag({ content: '*{transition:none!important}' });
    await page.locator('#expressionInput').fill(HEAVY);

    // Desde el clic en «Generar tabla» hasta la tabla pintada (dos cuadros despues de insertarla). Incluye el cuadro
    // que se deja para pintar el aviso
    const generateMs = await page.evaluate(async () => {
        const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const container = document.getElementById('tableContainer');
        const drawn = new Promise(resolve => {
            const observer = new MutationObserver(() => {
                if (container.querySelector('tbody')) { observer.disconnect(); resolve(); }
            });
            observer.observe(container, { childList: true, subtree: true });
        });
        const t0 = performance.now();
        document.getElementById('btnGenerate').click();
        await drawn;
        await frames();
        return performance.now() - t0;
    });
    await expect(page.locator('#tableContainer tbody tr')).toHaveCount(1024);
    await expect(page.locator('#tableContainer thead th')).toHaveCount(27);

    // Desde el clic en cada accion hasta su confirmacion
    const timeAction = (selector, menu) => page.evaluate(async ({ selector, menu }) => {
        const status = document.querySelector('#tableContainer .tt-status');
        status.replaceChildren();
        if (menu) document.querySelector('#tableContainer .tt-action[data-action="latex"]').click();
        const done = new Promise(resolve => {
            const observer = new MutationObserver(() => {
                if (status.textContent) { observer.disconnect(); resolve(); }
            });
            observer.observe(status, { childList: true, subtree: true, characterData: true });
        });
        const t0 = performance.now();
        document.querySelector(selector).click();
        await done;
        return performance.now() - t0;
    }, { selector, menu });
    const tableMs = await timeAction('#tableContainer .tt-action[data-action="table"]');
    const [download, csvMs] = await Promise.all([
        page.waitForEvent('download'),
        timeAction('#tableContainer .tt-action[data-action="csv"]'),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.csv$/);
    const latexMs = await timeAction('#tableContainer .tt-menu-item[data-action="latex-copy"]', true);

    // Lo copiado tiene las 1.024 filas mas el encabezado
    const copied = await page.evaluate(() => window.__copied);
    expect(copied[0].split('\n')).toHaveLength(1025);

    const times = { generar: Math.round(generateMs), copiarTabla: Math.round(tableMs), csv: Math.round(csvMs), latex: Math.round(latexMs) };
    testInfo.annotations.push({ type: 'tiempos (ms)', description: JSON.stringify(times) });
});
