// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { chromium } from '@playwright/test';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { getMessages } from '../../site/js/i18n/index.js';
import { CONTINGENCY, CONTRADICTION, TAUTOLOGY } from '../../site/js/logic/classify.js';
import { TRUE_VALUE, generateTable } from '../../site/js/logic/table.js';
import { formatHeader } from '../../site/js/ui/table-view.js';

/**
 * Genera la imagen para redes (Open Graph) de 1200 × 630 px a partir de template.html, con una tabla real
 * calculada por el evaluador del sitio. Solo desarrollo: usa el Chromium de Playwright (npm run og-image).
 * Lo imprescindible (titulo incluido) va en el cuadrado central de 630 × 630 px: algunas apps, como WhatsApp,
 * recortan la vista previa al centro. El script falla si algo sale del margen seguro o del cuadrado central.
 *
 * Opciones:
 *   --idioma es|en        por defecto es: textos, letras de la tabla (V/F o T/F) y archivo de salida
 *   --tema claro|oscuro   por defecto claro
 *   --salida <archivo>    por defecto site/img/og-image.png (es) o site/img/og-image-<idioma>.png
 *   --margen              dibuja el margen seguro y el cuadrado central para revisarlos (nunca en la imagen publicada)
 */
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const EXPRESSION = '(p∧q)→r';
const WIDTH = 1200;
const HEIGHT = 630;
// Margen seguro por lado: algunas redes recortan los bordes
const SAFE = 60;
// Cuadrado central: lo que queda cuando una app recorta la vista previa al centro
const SQUARE = { left: (WIDTH - HEIGHT) / 2, right: (WIDTH + HEIGHT) / 2 };

// Textos de la imagen por idioma (el titulo, partido en dos lineas); las clasificaciones salen del catalogo del sitio
const TEXTS = {
    es: { title: 'Calculadora de<br>tablas de verdad', subtitle: 'Con los pasos intermedios, gratis.' },
    en: { title: 'Truth Table<br>Calculator', subtitle: 'Every intermediate step. Free.' },
};

const { values } = parseArgs({
    options: {
        idioma: { type: 'string', default: 'es' },
        tema: { type: 'string', default: 'claro' },
        salida: { type: 'string' },
        margen: { type: 'boolean', default: false },
    },
});
if (!['claro', 'oscuro'].includes(values.tema)) throw new Error(`Tema desconocido: ${values.tema}`);
if (!TEXTS[values.idioma]) throw new Error(`Idioma desconocido: ${values.idioma}`);
values.salida ??= path.join(ROOT, 'site', 'img', values.idioma === 'es' ? 'og-image.png' : `og-image-${values.idioma}.png`);
const messages = getMessages(values.idioma);
// Letra del idioma; la clase (V / F) es el nombre interno del color
const letter = value => (value === TRUE_VALUE ? messages.trueLetter : messages.falseLetter);

const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Columnas [from, to) de la tabla de la expresion de ejemplo: variables, pasos y resultado (con pildoras)
function tableHtml(from = 0, to = Infinity) {
    const { headers, rows } = generateTable(EXPRESSION);
    const last = headers.length - 1;
    const pick = list => list.map((item, i) => [item, i]).slice(from, to);
    const head = pick(headers).map(([h]) => `<th>${escape(formatHeader(h))}</th>`).join('');
    const body = rows.map(row => '<tr>' + pick(row).map(([value, i]) => i === last
        ? `<td class="res"><span class="pill ${value}">${letter(value)}</span></td>`
        : `<td class="${value}">${letter(value)}</td>`).join('') + '</tr>').join('');
    return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

const { varCount } = generateTable(EXPRESSION);
const template = await readFile(path.join(HERE, 'template.html'), 'utf8');
const classes = [values.tema === 'oscuro' ? 'dark' : '', values.margen ? 'show-safe' : ''].join(' ').trim();
const html = template
    .replace('{{LANG}}', values.idioma)
    .replace('{{TITLE}}', TEXTS[values.idioma].title)
    .replace('{{SUBTITLE}}', TEXTS[values.idioma].subtitle)
    .replace('{{TAUTOLOGY}}', messages.classification[TAUTOLOGY])
    .replace('{{CONTRADICTION}}', messages.classification[CONTRADICTION])
    .replace('{{CONTINGENCY}}', messages.classification[CONTINGENCY])
    .replace('{{THEME}}', classes)
    .replace('{{EXPRESSION}}', escape(formatHeader(EXPRESSION)))
    .replace('{{TABLE_LEFT}}', tableHtml(0, varCount))
    .replace('{{TABLE_RIGHT}}', tableHtml(varCount));

const browser = await chromium.launch();
try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    await page.setContent(html);
    const problems = await page.evaluate(({ w, h, safe, square }) => {
        const name = el => el.tagName.toLowerCase() + (el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '');
        // Caja del elemento unida a la de su contenido: un bloque mide lo que su contenedor, aunque el texto se desborde
        const extent = el => {
            const range = document.createRange();
            range.selectNodeContents(el);
            const a = el.getBoundingClientRect();
            const b = range.getBoundingClientRect();
            return { left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) };
        };
        const out = [];
        // Todo el contenido dentro del margen seguro
        for (const el of document.querySelectorAll('h1, p, .kind, .expr, table')) {
            const r = extent(el);
            if (r.left < safe || r.top < safe || r.right > w - safe || r.bottom > h - safe) out.push(`${name(el)} fuera del margen seguro`);
        }
        // Lo imprescindible (el titulo incluido) dentro del cuadrado central
        if (!document.querySelector('h1.essential')) out.push('el titulo no esta marcado como imprescindible');
        for (const el of document.querySelectorAll('.essential')) {
            const r = extent(el);
            if (r.left < square.left || r.right > square.right) out.push(`${name(el)} fuera del cuadrado central`);
        }
        return out;
    }, { w: WIDTH, h: HEIGHT, safe: SAFE, square: SQUARE });
    if (problems.length) throw new Error(problems.join('; '));
    await page.screenshot({ path: values.salida });
} finally {
    await browser.close();
}
const { size } = await stat(values.salida);
console.log(`${path.relative(ROOT, values.salida)}: ${WIDTH} × ${HEIGHT} px, ${(size / 1024).toFixed(1)} KB (idioma ${values.idioma}, tema ${values.tema})`);
