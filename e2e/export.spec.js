// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import {
    test, EXPRESSIONS, THEMES, generate, lastCopied, messages, openApp, pageOverflow, recordClipboard, textContrasts,
} from './helpers.js';
import { generateTable } from '../site/js/logic/table.js';
import { toCsv, toLatex, toTsv } from '../site/js/logic/export.js';

/**
 * Copiar y exportar (variante 5-A): «Copiar tabla» (TSV), «CSV» (descarga) y «LaTeX» (menu: copiar o descargar .tex).
 * Lo copiado y lo descargado es exactamente lo que da logic/export.js con las columnas visibles (con o sin pasos) y
 * las letras y el separador del idioma; los archivos se llaman como dice el catalogo. Cada accion muestra su
 * confirmacion debajo de los botones sin mover nada, y el menu de LaTeX se usa con raton y con teclado.
 */
const EPS = 1.5;
const MIN_CONTRAST = 4.5;
const WIDE_FONT = '*{font-family:Verdana,"DejaVu Sans",sans-serif!important;transition:none!important}';
const NO_TRANSITIONS = '*{transition:none!important}';

const action = (page, name) => page.locator(`#tableContainer .tt-action[data-action="${name}"]`);
const menu = page => page.locator('#tableContainer .tt-menu');
const menuItem = (page, name) => page.locator(`#tableContainer .tt-menu-item[data-action="${name}"]`);
const status = page => page.locator('#tableContainer .tt-status');

// Opciones de exportacion del idioma del proyecto
function options(showSteps) {
    const m = messages();
    return { showSteps, trueLetter: m.trueLetter, falseLetter: m.falseLetter, separator: m.export.csvSeparator };
}

// Expresion de la tabla generada (normalizada en el campo) y la tabla que calcula la logica
async function expected(page) {
    return generateTable(await page.locator('#expressionInput').inputValue());
}

// Oculta los pasos con el interruptor de la tabla
async function hideSteps(page) {
    await page.locator('#tableContainer .tt-steps').click();
    await expect(page.locator('#tableContainer .tt')).not.toHaveClass(/show-steps/);
}

// Descarga lo que dispara `trigger` y devuelve su nombre y sus bytes
async function download(page, trigger) {
    const [file] = await Promise.all([page.waitForEvent('download'), trigger()]);
    return { name: file.suggestedFilename(), bytes: await readFile(await file.path()) };
}

async function openLatexMenu(page) {
    await action(page, 'latex').click();
    await expect(menu(page)).toBeVisible();
}

// Opciones del menu que nada tapa ni recorta: el punto central de cada una cae sobre ella misma
function coveredMenuItems(page) {
    return page.evaluate(() => [...document.querySelectorAll('#tableContainer .tt-menu-item')].filter(item => {
        // Solo se desplaza la ventana (scrollIntoView desplazaria tambien un contenedor que la recorte)
        const r = item.getBoundingClientRect();
        if (r.bottom > window.innerHeight || r.top < 0) window.scrollBy(0, r.top - window.innerHeight / 2);
        const b = item.getBoundingClientRect();
        const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return !item.contains(hit);
    }).map(item => item.dataset.action));
}

for (const { slug, expr } of EXPRESSIONS) {
    test(`copiar tabla: TSV de las columnas visibles, con y sin pasos · ${slug}`, async ({ page }) => {
        await recordClipboard(page);
        await openApp(page);
        await generate(page, expr);
        const table = await expected(page);

        await action(page, 'table').click();
        expect(await lastCopied(page)).toBe(toTsv(table, options(true)));
        await expect(status(page)).toHaveText(messages().actions.tableCopied);

        if (table.stepCount > 0) {
            await hideSteps(page);
            await action(page, 'table').click();
            const copied = await lastCopied(page, 1);
            expect(copied).toBe(toTsv(table, options(false)));
            expect(copied.split('\n')[0].split('\t')).toHaveLength(table.varCount + 1);
        }
    });
}

test('copiar tabla: encabezados de la expresion original, letras del idioma y sin caracteres invisibles', async ({ page }) => {
    await recordClipboard(page);
    await openApp(page);
    await generate(page, '~(p∨q)↔(~p∧~q)');
    await action(page, 'table').click();
    const lines = (await lastCopied(page)).split('\n');
    expect(lines[0]).toBe(['p', 'q', 'p ∨ q', '~(p ∨ q)', '~p', '~q', '~p ∧ ~q', '~(p∨q)↔(~p∧~q)'].join('\t'));
    expect(lines).toHaveLength(5);
    const letters = new Set(lines.slice(1).flatMap(line => line.split('\t')));
    expect([...letters].sort()).toEqual([messages().falseLetter, messages().trueLetter].sort());
    expect(lines.join('\n')).not.toMatch(/[\u2060\u00a0]/);
});

test('CSV: descarga con su nombre, BOM, separador del idioma y columnas visibles', async ({ page }) => {
    await openApp(page);
    await generate(page, '(p∧q)→r');
    const table = await expected(page);
    const { fileName, csvSeparator } = messages().export;

    const withSteps = await download(page, () => action(page, 'csv').click());
    expect(withSteps.name).toBe(`${fileName}.csv`);
    expect([...withSteps.bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(withSteps.bytes.toString('utf8')).toBe(toCsv(table, options(true)));
    expect(withSteps.bytes.toString('utf8').split('\r\n')[1]).toContain(csvSeparator);
    await expect(status(page)).toHaveText(messages().actions.csvDownloaded);

    await hideSteps(page);
    const withoutSteps = await download(page, () => action(page, 'csv').click());
    expect(withoutSteps.bytes.toString('utf8')).toBe(toCsv(table, options(false)));
});

test('LaTeX: el menu copia y descarga el tabular de las columnas visibles', async ({ page }) => {
    await recordClipboard(page);
    await openApp(page);
    await generate(page, '~(p∨q)↔(~p∧~q)');
    const table = await expected(page);

    await openLatexMenu(page);
    await menuItem(page, 'latex-copy').click();
    await expect(menu(page)).toBeHidden();
    const copied = await lastCopied(page);
    expect(copied).toBe(toLatex(table, options(true)));
    expect(copied).toContain('\\neg');
    expect(copied).toContain('\\leftrightarrow');
    await expect(status(page)).toHaveText(messages().actions.latexCopied);

    await hideSteps(page);
    await openLatexMenu(page);
    const file = await download(page, () => menuItem(page, 'latex-download').click());
    expect(file.name).toBe(`${messages().export.fileName}.tex`);
    expect(file.bytes.toString('utf8')).toBe(toLatex(table, options(false)));
    await expect(menu(page)).toBeHidden();
    await expect(status(page)).toHaveText(messages().actions.latexDownloaded);
});

test('menu de LaTeX accesible: aria-expanded, flechas, Esc y clic fuera', async ({ page }) => {
    await openApp(page);
    await generate(page, 'p∧q');
    const button = action(page, 'latex');
    await expect(button).toHaveAttribute('aria-haspopup', 'menu');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(menu(page)).toBeHidden();
    await expect(menu(page).getByRole('menuitem', { includeHidden: true })).toHaveText([
        messages().actions.latexCopy, `${messages().actions.latexDownload}.tex`,
    ]);

    // Con el teclado: Enter abre y enfoca la primera opcion; las flechas recorren en ciclo; Esc cierra y vuelve al boton
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(menuItem(page, 'latex-copy')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(menuItem(page, 'latex-download')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(menuItem(page, 'latex-copy')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(menuItem(page, 'latex-download')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();

    // Flecha arriba en el boton abre en la ultima opcion
    await page.keyboard.press('ArrowUp');
    await expect(menuItem(page, 'latex-download')).toBeFocused();
    await page.keyboard.press('Escape');

    // Con el raton: el boton abre y cierra; un clic fuera cierra
    await button.click();
    await expect(menu(page)).toBeVisible();
    await button.click();
    await expect(menu(page)).toBeHidden();
    await button.click();
    await expect(menu(page)).toBeVisible();
    await expect.poll(() => coveredMenuItems(page), { message: 'opciones del menu tapadas o recortadas' }).toEqual([]);
    await page.locator('#tableContainer .tt-class').click();
    await expect(menu(page)).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    // Una tabla nueva trae su propio menu cerrado
    await button.click();
    await generate(page, 'p∨q');
    await expect(menu(page)).toBeHidden();
});

for (const theme of THEMES) {
    test(`etiquetas, confirmaciones y contraste de las acciones, sin saltos · ${theme}`, async ({ page }, testInfo) => {
        await recordClipboard(page);
        await openApp(page, theme);
        await page.addStyleTag({ content: NO_TRANSITIONS });
        await generate(page, '(p∧q)→r');
        const text = messages().actions;
        const mobile = page.viewportSize().width <= 650;

        // Cada boton: etiqueta larga o corta segun el ancho; el nombre accesible contiene la etiqueta visible
        for (const [name, labels] of [['link', text.copyLink], ['table', text.copyTable], ['csv', text.csv], ['latex', text.latex]]) {
            const button = action(page, name);
            const visible = mobile ? labels.short : labels.long;
            await expect(button).toHaveText(visible, { useInnerText: true });
            await expect(button).toHaveAttribute('aria-label', labels.label);
            expect(labels.label.toLowerCase()).toContain(visible.toLowerCase());
        }

        const geometry = () => page.evaluate(() => {
            const r = el => { const b = el.getBoundingClientRect(); return [b.left + scrollX, b.top + scrollY, b.width, b.height].map(Math.round); };
            return {
                buttons: [...document.querySelectorAll('#tableContainer .tt-action')].map(r),
                status: r(document.querySelector('#tableContainer .tt-status')),
                footer: r(document.querySelector('footer')),
            };
        });
        const before = await geometry();
        const statusTop = before.status[1];
        expect(statusTop).toBeGreaterThanOrEqual(Math.max(...before.buttons.map(([, top, , h]) => top + h)) - EPS);

        // Cada accion muestra su confirmacion especifica; nada se mueve
        const steps = [
            [() => action(page, 'link').click(), text.linkCopied],
            [() => action(page, 'table').click(), text.tableCopied],
            [() => download(page, () => action(page, 'csv').click()), text.csvDownloaded],
            [async () => { await openLatexMenu(page); await menuItem(page, 'latex-copy').click(); }, text.latexCopied],
            [async () => { await openLatexMenu(page); await download(page, () => menuItem(page, 'latex-download').click()); }, text.latexDownloaded],
        ];
        for (const [run, message] of steps) {
            await run();
            await expect(status(page)).toHaveText(message);
            expect(await geometry(), `algo se movio con «${message}»`).toEqual(before);
        }

        // Contraste de los botones, la confirmacion y las opciones del menu
        const contrasts = {};
        for (const name of ['link', 'table', 'csv']) {
            contrasts[name] = (await textContrasts(action(page, name)))[0].contrast;
        }
        contrasts.status = (await textContrasts(status(page)))[0].contrast;
        await openLatexMenu(page);
        contrasts.latexOpen = (await textContrasts(action(page, 'latex')))[0].contrast;
        for (const name of ['latex-copy', 'latex-download']) {
            contrasts[name] = Math.min(...(await textContrasts(menuItem(page, name).locator('span'))).map(c => c.contrast));
        }
        testInfo.annotations.push({ type: 'contraste', description: JSON.stringify(Object.fromEntries(Object.entries(contrasts).map(([k, v]) => [k, +v.toFixed(2)]))) });
        for (const [name, value] of Object.entries(contrasts)) {
            expect(value, `contraste de ${name}`).toBeGreaterThanOrEqual(MIN_CONTRAST);
        }

        // La confirmacion se va a los ~2 s y su renglon sigue reservado
        await page.keyboard.press('Escape');
        await expect(status(page)).toHaveText('', { timeout: 4000 });
        expect(await geometry()).toEqual(before);
    });
}

for (const width of [320, 360, 650]) {
    test(`con letra ancha a ${width} px: botones y menu de LaTeX dentro de la pantalla, sin desborde`, async ({ page }) => {
        await page.setViewportSize({ width, height: 780 });
        await openApp(page);
        await page.addStyleTag({ content: WIDE_FONT });
        await generate(page, '(p∧q)→r');
        await openLatexMenu(page);
        const boxes = await page.evaluate(() => [...document.querySelectorAll('#tableContainer .tt-action, #tableContainer .tt-menu')]
            .map(el => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right }; }));
        for (const box of boxes) {
            expect(box.left).toBeGreaterThanOrEqual(-0.5);
            expect(box.right).toBeLessThanOrEqual(width + 0.5);
        }
        const overflow = await pageOverflow(page);
        expect(overflow.scrollWidth, overflow.offenders.join('\n')).toBeLessThanOrEqual(overflow.innerWidth);
        // Las opciones del menu no se cortan ni quedan tapadas
        expect(await coveredMenuItems(page), 'opciones del menu tapadas o recortadas').toEqual([]);
        for (const name of ['latex-copy', 'latex-download']) {
            expect(await menuItem(page, name).evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
        }
    });
}
