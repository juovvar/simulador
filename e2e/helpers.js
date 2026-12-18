// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { test as base, expect } from '@playwright/test';
import path from 'node:path';
import en from '../site/js/i18n/en.js';
import es from '../site/js/i18n/es.js';

/**
 * Utilidades compartidas por las pruebas de Playwright (no es un archivo de pruebas).
 */

// CPU_SLOWDOWN=4 (por ejemplo) ralentiza la CPU de la pagina en Chromium (CDP), para reproducir un equipo lento
// como el del CI. Sin la variable, o en WebKit (que no tiene CDP), no cambia nada
const CPU_SLOWDOWN = Number(process.env.CPU_SLOWDOWN) || 0;

// Analitica (GoatCounter): ninguna prueba hace peticiones reales. Se interceptan en el contexto del navegador
// (todas sus paginas) el script (gc.zgo.at) y el envio de visitas (*.goatcounter.com)
export function isAnalyticsUrl(url) {
    const { hostname } = new URL(url);
    return hostname === 'gc.zgo.at' || hostname === 'goatcounter.com' || hostname.endsWith('.goatcounter.com');
}

// Encabezado que la intercepcion agrega a su respuesta falsa: una respuesta sin el vino de la red
const INTERCEPTED_HEADER = 'x-e2e-intercepted';

// Todas las specs importan este test (lo verifica tests/analytics.test.js), no el de @playwright/test
export const test = base.extend({
    // Idioma de la pagina que abren las pruebas: lo fija cada proyecto de playwright.config.js
    lang: ['es', { option: true }],
    // Registro de la analitica en la prueba: requests = URL de las peticiones que intento la pagina; outcomes = el
    // desenlace de cada una (routed: paso por la intercepcion; marked / unmarked: respuesta con o sin la marca;
    // failed: fallo, por ejemplo abortada o cancelada al navegar); handled = las que contesto la intercepcion (vacio
    // por defecto, o abortadas si la prueba lo pide)
    analytics: async ({}, use) => {
        await use({ requests: [], outcomes: [], handled: 0, abort: false });
    },
    context: async ({ context, analytics }, use, testInfo) => {
        const byRequest = new Map();
        context.on('request', request => {
            if (!isAnalyticsUrl(request.url())) return;
            const entry = { url: request.url() };
            byRequest.set(request, entry);
            analytics.requests.push(entry.url);
            analytics.outcomes.push(entry);
        });
        context.on('response', response => {
            const entry = byRequest.get(response.request());
            if (!entry) return;
            if (response.headers()[INTERCEPTED_HEADER] === '1') entry.marked = true;
            else entry.unmarked = `${response.status()} ${JSON.stringify(response.headers())}`;
        });
        context.on('requestfailed', request => {
            const entry = byRequest.get(request);
            if (entry) entry.failed = request.failure()?.errorText ?? 'sin detalle';
        });
        await context.route(isAnalyticsUrl, async route => {
            analytics.handled++;
            const entry = byRequest.get(route.request());
            if (entry) entry.routed = true;
            // Por defecto un script vacio: sin red y sin errores de consola. Con abort, como si no cargara.
            // no-store: el navegador no guarda la respuesta falsa, asi que cada peticion pasa por aqui (WebKit, al
            // cambiar de pagina, podia reutilizar la guardada sin pasar por la intercepcion). La marca distingue una
            // respuesta de la intercepcion (directa o, si algun navegador la reutiliza igual, guardada) de una de la red
            if (analytics.abort) await route.abort('blockedbyclient');
            else await route.fulfill({
                status: 200,
                contentType: 'text/javascript',
                headers: { 'cache-control': 'no-store', [INTERCEPTED_HEADER]: '1' },
                body: '',
            });
        });
        await use(context);
        testInfo.annotations.push({ type: 'analitica', description: `${analytics.handled} de ${analytics.requests.length} peticiones interceptadas` });
        // Ninguna peticion a la analitica llego a la red: cada una recibio una respuesta con la marca de la
        // intercepcion o fallo (abortada o cancelada); ninguna termino con una respuesta sin la marca. Una que paso
        // por la intercepcion y aun no tiene desenlace tambien cuenta: la contesta la intercepcion
        const reachedNetwork = analytics.outcomes.filter(e => e.unmarked);
        expect(reachedNetwork, `respuestas a la analitica sin la marca de la intercepcion (llegaron a la red): ${JSON.stringify(reachedNetwork)}`)
            .toEqual([]);
        const unresolved = analytics.outcomes.filter(e => !e.marked && !e.failed && !e.routed);
        expect(unresolved, `peticiones a la analitica sin respuesta de la intercepcion ni fallo: ${JSON.stringify(unresolved)}`)
            .toEqual([]);
    },
    page: async ({ page, browserName }, use) => {
        if (CPU_SLOWDOWN > 1 && browserName === 'chromium') {
            const cdp = await page.context().newCDPSession(page);
            await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_SLOWDOWN });
        }
        await use(page);
    },
});

// Expresiones de uso real: corta, ancha, muchas variables, anidada y cerca del limite de 50 caracteres
export const EXPRESSIONS = [
    { slug: 'corta', expr: '(p∧q)→r' },
    { slug: 'demorgan', expr: '~(p∨q)↔(~p∧~q)' },
    { slug: 'ocho-vars', expr: 'a∧b∧c∧d∧e∧f∧g∧h' },
    { slug: 'anidada', expr: '((p∧q)∨(r∧s))↔((t→u)Δ(~w∨x))' },
    { slug: 'limite', expr: '((p∧q)∨(r∧s))↔((t→u)Δ(~w∨x))∧(~(p→r)∨(s↔~t))' },
];

export const THEMES = ['claro', 'oscuro'];

// Catalogos de textos de la pagina (los mismos que usa el sitio)
export const MESSAGES = { es, en };

// Textos fijos de cada version (los del HTML), para las pruebas que los comprueban
export const TEXT = {
    es: {
        app: './',
        appUrl: /\/simulador\/$/,
        privacy: 'privacidad.html',
        privacyUrl: /\/simulador\/privacidad\.html$/,
        title: 'Calculadora de tablas de verdad',
        // Si el titulo no cabe en una linea, solo se parte aqui (espacios de no separacion en el HTML)
        titleSplit: ['Calculadora', 'de tablas de verdad'],
        placeholder: 'Ingrese la proposición lógica...',
        learnTitles: ['¿Qué es una tabla de verdad?', 'Conectivos', 'Ejemplos'],
        connectives: 'Conectivos',
        clear: 'Limpiar todo',
        backspace: 'Retroceder',
        kofi: '¿Te sirvió? Invítame un café ☕',
        // Palabra que va en la misma linea que el emoji
        kofiWord: 'café',
        privacyLink: 'Privacidad',
        // href del enlace del pie (relativo a la carpeta del idioma)
        privacyHref: 'privacidad.html',
        privacyTitle: 'Privacidad · Calculadora de tablas de verdad',
        createdBy: 'Creado por',
        other: { lang: 'en', text: 'English', app: 'en/', appUrl: /\/simulador\/en\/$/, privacy: 'en/privacy.html', privacyUrl: /\/simulador\/en\/privacy\.html$/ },
    },
    en: {
        app: 'en/',
        appUrl: /\/simulador\/en\/$/,
        privacy: 'en/privacy.html',
        privacyUrl: /\/simulador\/en\/privacy\.html$/,
        title: 'Truth Table Calculator',
        titleSplit: ['Truth Table', 'Calculator'],
        placeholder: 'Enter a logical proposition...',
        learnTitles: ['What is a truth table?', 'Connectives', 'Examples'],
        connectives: 'Connectives',
        clear: 'Clear all',
        backspace: 'Backspace',
        kofi: 'Found it useful? Buy me a coffee ☕',
        kofiWord: 'coffee',
        privacyLink: 'Privacy',
        privacyHref: 'privacy.html',
        privacyTitle: 'Privacy · Truth Table Calculator',
        createdBy: 'Created by',
        other: { lang: 'es', text: 'Español', app: './', appUrl: /\/simulador\/$/, privacy: 'privacidad.html', privacyUrl: /\/simulador\/privacidad\.html$/ },
    },
};

// Idioma del proyecto que corre la prueba actual
export function currentLang() {
    return test.info().project.use.lang ?? 'es';
}

// Textos fijos y catalogo del idioma de la prueba actual
export function texts() {
    return TEXT[currentLang()];
}
export function messages() {
    return MESSAGES[currentLang()];
}

// Dispositivo del proyecto (desktop, android, iphone, android-small), sin el idioma
export function device(testInfo = test.info()) {
    return testInfo.project.metadata.device;
}

// Carpeta ignorada por Git; SHOTS_DIR permite separar "antes" y "despues"
const SHOTS_ROOT = process.env.SHOTS_DIR || 'e2e-screenshots';

// Abre el simulador en el idioma del proyecto y con el tema indicado (se fija en localStorage antes de cargar).
// hash: fragmento opcional de la direccion (p. ej. un enlace compartido, "#expr=...")
export async function openApp(page, theme = 'claro', hash = '') {
    await page.addInitScript(t => localStorage.setItem('theme', t), theme === 'oscuro' ? 'dark' : 'light');
    await page.goto(texts().app + hash);
    await expect(page.locator('html')).toHaveAttribute('lang', currentLang());
    await expect(page.locator('#expressionInput')).toBeVisible();
    await expect(page.locator('body')).toHaveClass(theme === 'oscuro' ? /dark-mode/ : /^(?!.*dark-mode)/);
}

// Escribe la expresion y genera la tabla; devuelve el locator de la caja desplazable
export async function generate(page, expr) {
    await page.locator('#expressionInput').fill(expr);
    await page.locator('#btnGenerate').click();
    const box = page.locator('#tableContainer .tt-box');
    await expect(box).toBeVisible();
    // Los pasos intermedios se ven por defecto
    await expect(page.locator('#tableContainer .tt')).toHaveClass(/show-steps/);
    // Al generar, la pagina se desplaza con animacion hasta la tabla (ui/reveal.js): se espera a que termine, para
    // no tocar un boton que se esta moviendo (el toque caeria en otro lado)
    await waitForScrollEnd(page);
    return box;
}

// Espera a que la pagina deje de desplazarse: la posicion no cambia durante 5 cuadros seguidos
export function waitForScrollEnd(page) {
    return page.evaluate(() => new Promise(resolve => {
        let last = window.scrollY;
        let still = 0;
        const tick = () => {
            if (window.scrollY === last) still++;
            else { still = 0; last = window.scrollY; }
            if (still >= 5) resolve();
            else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }));
}

// Desplaza la caja de la tabla y espera a que el navegador pinte
export async function scrollBox(box, { left, top }) {
    await box.evaluate((el, pos) => {
        if (pos.left !== undefined) el.scrollLeft = pos.left === 'max' ? el.scrollWidth : pos.left;
        if (pos.top !== undefined) el.scrollTop = pos.top === 'max' ? el.scrollHeight : pos.top;
    }, { left, top });
    await box.page().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// Ruta de una captura: e2e-screenshots/<proyecto>/<nombre>.png
export function shotPath(testInfo, name) {
    return path.join(SHOTS_ROOT, testInfo.project.name, `${name}.png`);
}

// Captura de la pagina en e2e-screenshots/<proyecto>/<nombre>.png
export async function shot(page, testInfo, name, options = {}) {
    const file = shotPath(testInfo, name);
    // Espera a que terminen las transiciones (p. ej. el color de un boton al pasar el puntero)
    await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)));
    await page.screenshot({ path: file, ...options });
    return file;
}

// Medidas de la tabla en el estado actual de desplazamiento
export function measureTable(box) {
    return box.evaluate(el => {
        const r = n => {
            const b = n.getBoundingClientRect();
            return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width, height: b.height };
        };
        const cs = getComputedStyle(el);
        const bl = parseFloat(cs.borderLeftWidth);
        const bt = parseFloat(cs.borderTopWidth);
        const boxRect = r(el);
        // Area visible del contenido (sin bordes ni barra de desplazamiento)
        const view = {
            left: boxRect.left + bl,
            top: boxRect.top + bt,
            right: boxRect.left + bl + el.clientWidth,
            bottom: boxRect.top + bt + el.clientHeight,
        };
        const table = el.querySelector('table');
        const ths = [...table.querySelectorAll('thead th')];
        const resTh = table.querySelector('thead th.res');
        const firstResTd = table.querySelector('tbody td.res');
        const wrapper = el.closest('.table-responsive-wrapper');
        return {
            view,
            box: boxRect,
            clientWidth: el.clientWidth,
            clientHeight: el.clientHeight,
            scrollWidth: el.scrollWidth,
            scrollHeight: el.scrollHeight,
            scrollLeft: el.scrollLeft,
            scrollTop: el.scrollTop,
            table: r(table),
            resTh: r(resTh),
            resTd: firstResTd ? r(firstResTd) : null,
            headers: ths.map(th => ({
                cls: th.className,
                text: th.textContent,
                rect: r(th),
                // Texto cortado dentro de la celda
                clipped: th.scrollWidth > th.clientWidth + 1,
            })),
            wrapper: wrapper ? { clientWidth: wrapper.clientWidth, scrollWidth: wrapper.scrollWidth } : null,
        };
    });
}

// Ancho del documento contra el ancho de la pantalla
export function pageOverflow(page) {
    return page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        // Elementos que se salen por la derecha (para el informe). No cuentan los que estan dentro de un contenedor
        // con desplazamiento propio: la tabla de verdad (.tt-box) y la tabla de conectivos (.learn-scroll)
        offenders: [...document.querySelectorAll('body *')]
            .filter(n => n.getBoundingClientRect().right > window.innerWidth + 0.5 && !n.closest('.tt-box, .learn-scroll'))
            .slice(0, 8)
            .map(n => `${n.tagName.toLowerCase()}${n.id ? '#' + n.id : ''}${n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).join('.') : ''} → right=${Math.round(n.getBoundingClientRect().right)}`),
    }));
}

// Contraste del texto de cada elemento contra su fondo real: se mezclan los fondos (con transparencia)
// del elemento y de sus ancestros hasta llegar a uno opaco (o al blanco, si ninguno lo es).
// La opacidad del elemento y de sus ancestros atenua el texto sobre ese fondo.
// Antes de medir espera a que terminen las animaciones del elemento y de sus ancestros (p. ej. el cambio de tema
// o un hover): a mitad de una transicion, los colores no son los finales. No hay animaciones infinitas en el sitio
export function textContrasts(locator) {
    return locator.evaluateAll(async els => {
        const running = document.getAnimations().filter(a => {
            const target = a.effect?.target;
            return target && els.some(el => target.contains(el));
        });
        // Una transicion cancelada rechaza finished: igual cuenta como terminada
        await Promise.all(running.map(a => a.finished.catch(() => {})));
        return els.map(el => {
            const parse = s => {
                const n = (s.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
                return { r: n[0], g: n[1], b: n[2], a: n.length > 3 ? n[3] : 1 };
            };
            const layers = [];
            for (let n = el; n; n = n.parentElement) {
                const c = parse(getComputedStyle(n).backgroundColor);
                if (c.a > 0) layers.push(c);
                if (c.a >= 1) break;
            }
            let bg = { r: 255, g: 255, b: 255 };
            for (const c of layers.reverse()) {
                bg = { r: c.r * c.a + bg.r * (1 - c.a), g: c.g * c.a + bg.g * (1 - c.a), b: c.b * c.a + bg.b * (1 - c.a) };
            }
            const lum = c => {
                const ch = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
                return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
            };
            let opacity = 1;
            for (let n = el; n; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
            const fg = parse(getComputedStyle(el).color);
            const a = fg.a * opacity;
            const text = { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a) };
            const [hi, lo] = [lum(text), lum(bg)].sort((x, y) => y - x);
            return { text: el.textContent, contrast: (hi + 0.05) / (lo + 0.05) };
        });
    });
}

// Registra lo que la pagina copia al portapapeles (window.__copied), igual en Chromium y WebKit: reemplaza
// navigator.clipboard.writeText antes de cargar. El portapapeles real se prueba aparte, en Chromium
export async function recordClipboard(page) {
    await page.addInitScript(() => {
        window.__copied = [];
        if (!navigator.clipboard) {
            Object.defineProperty(navigator, 'clipboard', { value: {}, configurable: true });
        }
        navigator.clipboard.writeText = async text => { window.__copied.push(text); };
    });
}

// Ultimo texto copiado (espera a que haya uno nuevo, despues de `count` copias)
export async function lastCopied(page, count = 0) {
    await expect.poll(() => page.evaluate(() => window.__copied.length), { message: 'la pagina no copio nada' })
        .toBeGreaterThan(count);
    return page.evaluate(() => window.__copied.at(-1));
}

// Encabezados y valores de la tabla dibujada (para comparar dos tablas)
export function tableContent(page) {
    return page.locator('#tableContainer table').evaluate(table => ({
        headers: [...table.querySelectorAll('thead th')].map(th => th.textContent),
        rows: [...table.querySelectorAll('tbody tr')].map(tr => [...tr.cells].map(td => td.textContent)),
    }));
}
