// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { expect } from '@playwright/test';
import { ENGLISH_WORDS, SPANISH_WORDS, findWords } from '../tests/language-words.js';
import { test, THEMES, currentLang, generate, openApp, pageOverflow, textContrasts, texts } from './helpers.js';

/**
 * Idiomas: el enlace «English» / «Español» lleva a la otra version de la misma pagina, es legible y no se encima
 * con el titulo; las versiones por idioma (hreflang) existen y se enlazan entre si; y ninguna version muestra
 * textos del otro idioma, tampoco en lo que dibuja JavaScript (tabla, errores, clasificacion, aria-label).
 */
const EPS = 1.5;
const MIN_CONTRAST = 4.5;
const WIDE_FONT = '*{font-family:Verdana,"DejaVu Sans",sans-serif!important;transition:none!important}';
const SITE = 'https://juovvar.github.io/simulador/';

// Palabras que no deben aparecer en la version de cada idioma
const FOREIGN = { es: ENGLISH_WORDS, en: SPANISH_WORDS };

// Textos visibles y atributos de texto de la pagina en su idioma. Se omite lo marcado con otro lang (el nombre
// del otro idioma en el enlace, "User-Agent" en la privacidad), los scripts y los estilos
function pageTexts(page) {
    return page.evaluate(() => {
        const lang = document.documentElement.lang;
        const own = el => (el.closest('[lang]')?.getAttribute('lang') ?? lang) === lang;
        const out = [document.title];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const parent = n.parentElement;
            if (!parent || parent.closest('script, style') || !own(parent)) continue;
            if (n.textContent.trim()) out.push(n.textContent.trim());
        }
        for (const el of document.body.querySelectorAll('[aria-label], [title], [placeholder], [alt]')) {
            if (!own(el)) continue;
            for (const attr of ['aria-label', 'title', 'placeholder', 'alt']) {
                if (el.hasAttribute(attr)) out.push(el.getAttribute(attr));
            }
        }
        return out;
    });
}

async function expectOwnLanguage(page, state) {
    const foreign = FOREIGN[currentLang()];
    const found = [];
    for (const text of await pageTexts(page)) {
        const words = findWords(text, foreign);
        if (words.length) found.push(`«${text.slice(0, 60)}»: ${words.join(', ')}`);
    }
    expect(found, `textos del otro idioma (${state})`).toEqual([]);
}

// Las dos paginas de cada idioma
const pages = () => [
    { name: 'calculadora', path: texts().app, other: texts().other.app, otherUrl: texts().other.appUrl },
    { name: 'privacidad', path: texts().privacy, other: texts().other.privacy, otherUrl: texts().other.privacyUrl },
];

test('ninguna cadena del otro idioma en la calculadora, tampoco en lo que dibuja JavaScript', async ({ page }) => {
    await openApp(page);
    await expectOwnLanguage(page, 'al cargar');

    for (const expr of ['p∨~p', 'p∧~p', '(p∧q)→r']) {
        await generate(page, expr);
        await expectOwnLanguage(page, `tabla de ${expr}`);
    }
    // Interruptor de los pasos apagado: cambia su aria-label
    await page.locator('.tt-steps').click();
    await expect(page.locator('.tt-steps')).toHaveAttribute('aria-pressed', 'false');
    await expectOwnLanguage(page, 'pasos ocultos');

    // Errores: de la expresion y del campo vacio
    for (const expr of ['p∧', '(p]', 'p∧v', 'a∧b∧c∧d∧e∧f∧g∧h∧i∧j∧k']) {
        await page.locator('#expressionInput').fill(expr);
        await page.locator('#btnGenerate').click();
        await expect(page.locator('#expressionError')).toBeVisible();
        await expectOwnLanguage(page, `error de ${expr}`);
    }
    await page.locator('#btnClear').click();
    await page.locator('#btnGenerate').click();
    await expect(page.locator('#expressionError')).toBeVisible();
    await expectOwnLanguage(page, 'campo vacio');
});

test('ninguna cadena del otro idioma en la pagina de privacidad', async ({ page }) => {
    await page.goto(texts().privacy);
    await expect(page.locator('html')).toHaveAttribute('lang', currentLang());
    await expectOwnLanguage(page, 'privacidad');
});

for (const theme of THEMES) {
    test(`enlace de idioma: lleva a la otra version y es legible · ${theme}`, async ({ page }, testInfo) => {
        await page.addInitScript(t => localStorage.setItem('theme', t), theme === 'oscuro' ? 'dark' : 'light');
        const measured = {};
        for (const p of pages()) {
            await page.goto(p.path);
            await page.addStyleTag({ content: '*{transition:none!important}' });
            const link = page.locator('.main-header .lang-link');
            await expect(link).toHaveCount(1);
            await expect(link).toBeVisible();
            await expect(link).toHaveText(texts().other.text);
            await expect(link).toHaveAttribute('hreflang', texts().other.lang);
            await expect(link).toHaveAttribute('lang', texts().other.lang);
            await expect(link).toHaveCSS('text-decoration-line', 'underline');
            await expect(link.locator('svg')).toHaveAttribute('aria-hidden', 'true');
            // Sin redireccion automatica: solo el enlace cambia de idioma
            await expect(page.locator('html')).toHaveAttribute('lang', currentLang());

            const [{ contrast }] = await textContrasts(link);
            measured[p.name] = +contrast.toFixed(2);
            expect(contrast, `contraste del enlace de idioma (${p.name})`).toBeGreaterThanOrEqual(MIN_CONTRAST);

            await link.click();
            await expect(page).toHaveURL(p.otherUrl);
            await expect(page.locator('html')).toHaveAttribute('lang', texts().other.lang);
        }
        testInfo.annotations.push({ type: 'contraste', description: JSON.stringify(measured) });
    });
}

// Enlace y titulo: no se enciman ni salen de la pantalla; en <= 650 px, el enlace va en su propia linea a la derecha
for (const width of [320, 360, 650, 651, 700, 768, null]) {
    test(`enlace de idioma junto al titulo, con fuente ancha · ${width ?? 'pantalla del proyecto'}`, async ({ page }, testInfo) => {
        if (width) await page.setViewportSize({ width, height: 800 });
        for (const p of pages()) {
            await page.goto(p.path);
            await page.addStyleTag({ content: WIDE_FONT });
            const m = await page.evaluate(() => {
                const r = el => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom }; };
                const title = document.querySelector('.main-header h1, .main-header .site-title');
                const range = document.createRange();
                range.selectNodeContents(title);
                return { title: r(range), link: r(document.querySelector('.main-header .lang-link')), header: r(document.querySelector('.main-header')), vw: window.innerWidth };
            });
            testInfo.annotations.push({ type: p.name, description: JSON.stringify(m) });
            const overlap = m.link.left < m.title.right && m.title.left < m.link.right
                && m.link.top < m.title.bottom && m.title.top < m.link.bottom;
            expect(overlap, `${p.name}: el enlace se encima con el titulo`).toBe(false);
            expect(m.link.left, `${p.name}: el enlace sale por la izquierda`).toBeGreaterThanOrEqual(-EPS);
            expect(m.link.right, `${p.name}: el enlace sale por la derecha`).toBeLessThanOrEqual(m.vw + EPS);
            if (m.vw <= 650) {
                expect(m.link.top, `${p.name}: en <= 650 px el enlace va debajo del titulo`).toBeGreaterThanOrEqual(m.title.bottom - EPS);
                expect(Math.abs(m.link.right - m.header.right), `${p.name}: el enlace no queda a la derecha`).toBeLessThanOrEqual(EPS);
            }
            const o = await pageOverflow(page);
            expect(o.scrollWidth, `${p.name}: se salen: ${o.offenders.join(', ')}`).toBeLessThanOrEqual(o.innerWidth);
        }
    });
}

test('versiones por idioma (hreflang): existen, se enlazan entre si y x-default es el ingles', async ({ page }) => {
    for (const p of pages()) {
        await page.goto(p.path);
        const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
        const alternates = await page.locator('link[rel="alternate"][hreflang]').evaluateAll(links =>
            Object.fromEntries(links.map(l => [l.getAttribute('hreflang'), l.getAttribute('href')])));
        expect(Object.keys(alternates).sort()).toEqual(['en', 'es', 'x-default']);
        expect(alternates[currentLang()], `${p.name}: hreflang de su idioma = canonical`).toBe(canonical);
        expect(alternates['x-default']).toBe(alternates.en);

        // Cada alternativa existe en el sitio y declara la misma lista (enlaces reciprocos)
        for (const href of Object.values(alternates)) {
            expect(href.startsWith(SITE), href).toBe(true);
            const response = await page.request.get(href.slice(SITE.length) || './');
            expect(response.status(), href).toBe(200);
            const html = await response.text();
            for (const [lang, target] of Object.entries(alternates)) {
                expect(html, `${href} no declara hreflang ${lang}`).toContain(`<link rel="alternate" hreflang="${lang}" href="${target}">`);
            }
        }
    }
});
