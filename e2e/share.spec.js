// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import {
    test, EXPRESSIONS, THEMES, device, generate, lastCopied, messages, openApp, recordClipboard, tableContent,
    textContrasts, texts,
} from './helpers.js';

/**
 * Enlace para compartir (#expr=...): abrir un enlace carga la expresion y genera la tabla (o muestra el error de
 * siempre), tambien si el fragmento cambia con la pagina abierta; «Copiar enlace» copia la direccion de la pagina
 * (con su idioma) con la expresion de la tabla generada, y ese enlace reproduce la misma tabla. La direccion no
 * cambia al escribir, y ninguna peticion de la pagina (tampoco a GoatCounter) lleva la expresion.
 */
const EPS = 1.5;
const MIN_CONTRAST = 4.5;
const hashOf = expr => `#expr=${encodeURIComponent(expr)}`;
const pill = page => page.locator('#tableContainer .tt-class');
const copyLink = page => page.locator('#tableContainer .tt-action[data-action="link"]');
const status = page => page.locator('#tableContainer .tt-status');

test('abrir un enlace con una expresion valida la carga en el campo y genera su tabla', async ({ page }) => {
    await openApp(page, 'claro', hashOf('(p∧q)→r'));
    await expect(page.locator('#expressionInput')).toHaveValue('(p∧q)→r');
    await expect(page.locator('#tableContainer tbody tr')).toHaveCount(8);
    await expect(pill(page)).toHaveText(messages().classification.contingencia);
    await expect(page.locator('#expressionError')).toBeHidden();
    // El enlace no se reescribe al cargar
    expect(new URL(page.url()).hash).toBe(hashOf('(p∧q)→r'));
});

test('un enlace con sinonimos o mayusculas se normaliza como al escribir', async ({ page }) => {
    await openApp(page, 'claro', hashOf('P&Q->r'));
    await expect(page.locator('#expressionInput')).toHaveValue('p∧q→r');
    await expect(page.locator('#tableContainer tbody tr')).toHaveCount(8);
});

test('un enlace con una expresion invalida muestra el error de siempre, sin tabla', async ({ page }) => {
    await openApp(page, 'claro', hashOf('p∧'));
    await expect(page.locator('#expressionInput')).toHaveValue('p∧');
    await expect(page.locator('#expressionError')).toHaveText(messages().errors.endsWithoutOperandAfter({ symbol: '∧', position: 2 }));
    await expect(page.locator('#expressionInput')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#tableContainer > *')).toHaveCount(0);
});

test('un enlace con la expresion vacia muestra el aviso de campo vacio', async ({ page }) => {
    await openApp(page, 'claro', '#expr=');
    await expect(page.locator('#expressionError')).toHaveText(messages().emptyInput);
    await expect(page.locator('#tableContainer > *')).toHaveCount(0);
});

test('un fragmento sin expresion no hace nada', async ({ page }) => {
    await openApp(page, 'claro', '#otra=1');
    await expect(page.locator('#expressionInput')).toHaveValue('');
    await expect(page.locator('#expressionError')).toBeHidden();
    await expect(page.locator('#tableContainer > *')).toHaveCount(0);
});

test('si el fragmento cambia con la pagina abierta, carga la nueva expresion', async ({ page }) => {
    await openApp(page, 'claro', hashOf('p∨~p'));
    await expect(pill(page)).toHaveAttribute('data-kind', 'tautologia');
    await page.evaluate(hash => { window.location.hash = hash; }, hashOf('p∧~p'));
    await expect(page.locator('#expressionInput')).toHaveValue('p∧~p');
    await expect(pill(page)).toHaveAttribute('data-kind', 'contradiccion');
    // Tambien con una invalida
    await page.evaluate(hash => { window.location.hash = hash; }, hashOf('(p'));
    await expect(page.locator('#expressionError')).toHaveText(messages().errors.unclosedDelimiter({ symbol: '(', position: 1 }));
    await expect(page.locator('#tableContainer > *')).toHaveCount(0);
});

test('la direccion no cambia al escribir ni al generar', async ({ page }) => {
    await openApp(page);
    const before = page.url();
    await page.locator('#expressionInput').pressSequentially('p&q');
    await page.locator('.btn-symbol[data-symbol="∨"]').click();
    await page.locator('.btn-symbol[data-symbol="r"]').click();
    await page.locator('#btnGenerate').click();
    await expect(page.locator('#tableContainer .tt-box')).toBeVisible();
    expect(page.url()).toBe(before);
});

for (const { slug, expr } of EXPRESSIONS) {
    test(`el enlace copiado reproduce la misma tabla · ${slug}`, async ({ page, context }) => {
        await recordClipboard(page);
        await openApp(page);
        await generate(page, expr);
        const original = await tableContent(page);
        await copyLink(page).click();
        const link = await lastCopied(page);

        // La pagina actual (con su idioma) y la expresion en el fragmento; nada en el query string
        const url = new URL(link);
        expect(url.origin + url.pathname).toBe(new URL(page.url()).origin + new URL(page.url()).pathname);
        expect(url.search).toBe('');
        expect(url.hash).toBe(hashOf(expr));

        const other = await context.newPage();
        await other.goto(link);
        await expect(other.locator('html')).toHaveAttribute('lang', await page.locator('html').getAttribute('lang'));
        await expect(other.locator('#expressionInput')).toHaveValue(expr);
        await expect(other.locator('#tableContainer .tt-box')).toBeVisible();
        expect(await tableContent(other)).toEqual(original);
    });
}

test('el enlace lleva la expresion de la tabla generada, aunque despues se edite el campo', async ({ page }) => {
    await recordClipboard(page);
    await openApp(page);
    await generate(page, 'p∧q');
    await page.locator('#expressionInput').press('End');
    await page.locator('#expressionInput').pressSequentially('|r');
    await expect(page.locator('#expressionInput')).toHaveValue('p∧q∨r');
    await copyLink(page).click();
    expect(new URL(await lastCopied(page)).hash).toBe(hashOf('p∧q'));
});

for (const theme of THEMES) {
    test(`confirmacion «enlace copiado» debajo de los botones, sin saltos · ${theme}`, async ({ page }, testInfo) => {
        await recordClipboard(page);
        await openApp(page, theme);
        await page.addStyleTag({ content: '*{transition:none!important}' });
        await generate(page, '(p∧q)→r');
        const button = copyLink(page);
        await expect(button).toBeVisible();
        // Nombre accesible completo; en el celular la etiqueta visible se acorta
        const text = messages().actions.copyLink;
        await expect(button).toHaveAttribute('aria-label', text.label);
        const mobile = page.viewportSize().width <= 650;
        await expect(button).toHaveText(mobile ? text.short : text.label, { useInnerText: true });

        // La confirmacion ocupa su renglon desde el principio: nada se mueve al aparecer
        await expect(status(page)).toHaveAttribute('aria-live', 'polite');
        await expect(status(page)).toHaveText('');
        const geometry = () => page.evaluate(() => {
            // Coordenadas del documento: para hacer clic, Playwright puede desplazar la pagina
            const r = sel => { const b = document.querySelector(sel).getBoundingClientRect(); return [b.left + window.scrollX, b.top + window.scrollY, b.width, b.height].map(Math.round); };
            return { button: r('#tableContainer .tt-action'), status: r('#tableContainer .tt-status'), footer: r('footer') };
        });
        const before = await geometry();
        await button.click();
        await expect(status(page)).toHaveText(messages().actions.linkCopied);
        const after = await geometry();
        expect(after, 'los botones, la confirmacion o el pie se movieron').toEqual(before);
        await expect(button).toHaveText(mobile ? text.short : text.label, { useInnerText: true });

        // Debajo de los botones, legible, y desaparece a los ~2 s
        expect(after.status[1]).toBeGreaterThanOrEqual(after.button[1] + after.button[3] - EPS);
        const [{ contrast }] = await textContrasts(status(page));
        const [{ contrast: buttonContrast }] = await textContrasts(button);
        testInfo.annotations.push({ type: 'contraste', description: JSON.stringify({ confirmacion: +contrast.toFixed(2), boton: +buttonContrast.toFixed(2) }) });
        expect(contrast, 'contraste de la confirmacion').toBeGreaterThanOrEqual(MIN_CONTRAST);
        expect(buttonContrast, 'contraste del boton').toBeGreaterThanOrEqual(MIN_CONTRAST);
        await expect(status(page)).toHaveText('', { timeout: 4000 });
        expect(await geometry()).toEqual(before);
    });
}

test('portapapeles real: «Copiar enlace» copia el enlace (Chromium)', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium' || device() !== 'desktop', 'el portapapeles del sistema se prueba en escritorio con Chromium');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openApp(page);
    await generate(page, '(p∧q)→r');
    await copyLink(page).click();
    await expect(status(page)).toHaveText(messages().actions.linkCopied);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    const here = new URL(page.url());
    expect(here.pathname).toMatch(texts().appUrl);
    expect(copied).toBe(here.origin + here.pathname + hashOf('(p∧q)→r'));
});

test('ninguna peticion de la pagina lleva la expresion: ni el sitio, ni GoatCounter', async ({ page, analytics }) => {
    const urls = [];
    page.on('request', request => urls.push(request.url()));
    const expr = '(p∧q)→r';
    await openApp(page, 'claro', hashOf(expr));
    await expect(page.locator('#tableContainer .tt-box')).toBeVisible();
    // GoatCounter manda la ruta y el query string (location.search), nunca el fragmento: el query string esta vacio
    expect(await page.evaluate(() => window.location.search)).toBe('');
    await expect.poll(() => analytics.requests.length, { message: 'la pagina pide el script de GoatCounter' }).toBeGreaterThan(0);
    expect(urls.length).toBeGreaterThan(5);
    const leaks = urls.filter(url => /[?#&]expr=/.test(url) || url.includes(encodeURIComponent(expr)) || url.includes(expr));
    expect(leaks, 'peticiones con la expresion').toEqual([]);
    expect(analytics.requests.filter(url => /expr=/.test(url))).toEqual([]);
});
