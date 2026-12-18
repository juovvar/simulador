// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { TRUE_VALUE } from './table.js';

/**
 * Exportacion de la tabla de verdad: texto separado por tabulaciones (para pegar en Excel o Sheets), CSV y LaTeX.
 * Parte de la salida de generateTable(): los encabezados son la expresion original y las etiquetas de los pasos,
 * nunca el texto de formatHeader() (que lleva espacios de no separacion y U+2060 solo para mostrar).
 * Exporta exactamente las columnas visibles: variables, pasos (si estan a la vista) y resultado; sin el numero de fila.
 * options: { showSteps, trueLetter, falseLetter } (las letras del idioma: V/F, T/F) y, en CSV, separator.
 */

// Marca de orden de bytes: Excel la necesita para leer el CSV como UTF-8 (si no, rompe ∧, ∨, →...)
export const BOM = '\uFEFF';

// Indices de las columnas visibles de la tabla
export function visibleColumns(table, showSteps) {
    const total = table.headers.length;
    return table.headers.map((_, i) => i).filter(i => showSteps || i < table.varCount || i === total - 1);
}

// Encabezados y filas (con las letras del idioma) de las columnas visibles
export function exportGrid(table, { showSteps, trueLetter, falseLetter }) {
    const columns = visibleColumns(table, showSteps);
    const letter = value => (value === TRUE_VALUE ? trueLetter : falseLetter);
    return {
        columns,
        headers: columns.map(i => table.headers[i]),
        rows: table.rows.map(row => columns.map(i => letter(row[i]))),
    };
}

// Texto separado por tabulaciones, una fila por linea (asi lo pegan Excel y Sheets en celdas)
export function toTsv(table, options) {
    const { headers, rows } = exportGrid(table, options);
    return [headers, ...rows].map(cells => cells.join('\t')).join('\n');
}

// CSV (RFC 4180) con BOM y fin de linea CRLF. El separador depende del idioma (";" en español, para el Excel de esa
// region). Las comillas solo hacen falta si una celda trae el separador, comillas o un salto de linea, lo que no pasa
// con expresiones validas; ninguna celda empieza con = + - @, asi que tampoco se interpreta como formula
export function toCsv(table, options) {
    const { separator } = options;
    const { headers, rows } = exportGrid(table, options);
    const cell = text => (text.includes(separator) || /["\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);
    return BOM + [headers, ...rows].map(cells => cells.map(cell).join(separator)).join('\r\n') + '\r\n';
}

// Conectivos y llaves en LaTeX (modo matematico)
const LATEX = new Map([
    ['~', '\\neg '],
    ['∧', ' \\land '],
    ['∨', ' \\lor '],
    ['Δ', ' \\oplus '],
    ['→', ' \\rightarrow '],
    ['↔', ' \\leftrightarrow '],
    ['{', '\\{'],
    ['}', '\\}'],
]);

// Encabezado en modo matematico: "(p ∧ q) → r" -> "$(p \land q) \rightarrow r$"
export function latexMath(text) {
    const body = [...text].map(c => LATEX.get(c) ?? c).join('')
        .replace(/\s+/g, ' ')
        .replace(/\( /g, '(').replace(/\[ /g, '[').replace(/ \)/g, ')').replace(/ \]/g, ']')
        .trim();
    return `$${body}$`;
}

// Un tabular con una linea vertical entre los grupos (variables | pasos | resultado) y otra bajo el encabezado
export function toLatex(table, options) {
    const { columns, headers, rows } = exportGrid(table, options);
    const result = table.headers.length - 1;
    const groups = [
        columns.filter(i => i < table.varCount),
        columns.filter(i => i >= table.varCount && i < result),
        [result],
    ].filter(group => group.length > 0);
    const spec = groups.map(group => 'c'.repeat(group.length)).join('|');
    const line = cells => `${cells.join(' & ')} \\\\`;
    return [
        `\\begin{tabular}{${spec}}`,
        line(headers.map(latexMath)),
        '\\hline',
        ...rows.map(line),
        '\\end{tabular}',
        '',
    ].join('\n');
}
