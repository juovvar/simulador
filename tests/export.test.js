// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generateTable } from '../site/js/logic/table.js';
import { BOM, exportGrid, latexMath, toCsv, toLatex, toTsv, visibleColumns } from '../site/js/logic/export.js';
import { getMessages } from '../site/js/i18n/index.js';

/**
 * Exportacion (TSV, CSV y LaTeX): exactamente las columnas visibles (con o sin pasos), sin numero de fila, con las
 * letras y el separador del idioma, y encabezados tomados de la expresion original (nunca del texto de formatHeader).
 */
const es = getMessages('es');
const en = getMessages('en');
const opts = (messages, showSteps) => ({
    showSteps, trueLetter: messages.trueLetter, falseLetter: messages.falseLetter, separator: messages.export.csvSeparator,
});

const DEMORGAN = generateTable('~(p∨q)↔(~p∧~q)');
const IMPLIES = generateTable('(p∧q)→r');

describe('Exportacion: columnas', () => {

    test('Con pasos: todas; sin pasos: variables y resultado', () => {
        assert.deepEqual(visibleColumns(DEMORGAN, true), [0, 1, 2, 3, 4, 5, 6, 7]);
        assert.deepEqual(visibleColumns(DEMORGAN, false), [0, 1, 7]);
        assert.deepEqual(exportGrid(IMPLIES, opts(es, false)).headers, ['p', 'q', 'r', '(p∧q)→r']);
    });

    test('Una sola variable sin pasos: la variable y el resultado', () => {
        const table = generateTable('p');
        assert.deepEqual(exportGrid(table, opts(en, true)).headers, ['p', 'p']);
        assert.deepEqual(exportGrid(table, opts(en, true)).rows, [['T', 'T'], ['F', 'F']]);
    });

    test('Ninguna celda trae los espacios invisibles de la pantalla (U+2060, U+00A0)', () => {
        for (const expr of ['~(p∨q)↔(~p∧~q)', '((p∧q)∨(r∧s))↔((t→u)Δ(~w∨x))', '{p}Δ[q]→r']) {
            const table = generateTable(expr);
            for (const messages of [es, en]) {
                for (const text of [toTsv(table, opts(messages, true)), toCsv(table, opts(messages, true)), toLatex(table, opts(messages, true))]) {
                    assert.ok(!/[\u2060\u00a0]/.test(text), expr);
                }
            }
        }
    });
});

describe('Exportacion: TSV (copiar tabla)', () => {

    test('Contenido exacto en español, con pasos', () => {
        assert.equal(toTsv(IMPLIES, opts(es, true)), [
            'p\tq\tr\tp ∧ q\t(p∧q)→r',
            'V\tV\tV\tV\tV',
            'V\tV\tF\tV\tF',
            'V\tF\tV\tF\tV',
            'V\tF\tF\tF\tV',
            'F\tV\tV\tF\tV',
            'F\tV\tF\tF\tV',
            'F\tF\tV\tF\tV',
            'F\tF\tF\tF\tV',
        ].join('\n'));
    });

    test('Contenido exacto en ingles, sin pasos', () => {
        assert.equal(toTsv(generateTable('p→q'), opts(en, false)), 'p\tq\tp→q\nT\tT\tT\nT\tF\tF\nF\tT\tT\nF\tF\tT');
    });

    test('Una fila por fila de la tabla, mas el encabezado', () => {
        const table = generateTable('p∧q∧r∧s∧t∧u∧w∧x');
        const lines = toTsv(table, opts(es, true)).split('\n');
        assert.equal(lines.length, 257);
        assert.ok(lines.every(line => line.split('\t').length === table.headers.length));
    });
});

describe('Exportacion: CSV', () => {

    test('Español: BOM, punto y coma y CRLF', () => {
        assert.equal(toCsv(generateTable('p∧q'), opts(es, false)), `${BOM}p;q;p∧q\r\nV;V;V\r\nV;F;F\r\nF;V;F\r\nF;F;F\r\n`);
    });

    test('Ingles: BOM, coma y CRLF, con pasos', () => {
        assert.equal(toCsv(generateTable('~p∨q'), opts(en, true)), `${BOM}p,q,~p,~p∨q\r\nT,T,F,T\r\nT,F,F,F\r\nF,T,T,T\r\nF,F,T,T\r\n`);
    });

    test('Separador de cada idioma', () => {
        assert.equal(es.export.csvSeparator, ';');
        assert.equal(en.export.csvSeparator, ',');
    });

    test('Una celda con el separador o comillas va entre comillas', () => {
        const table = { varCount: 1, headers: ['p', 'a;b "c"'], rows: [['V', 'F']] };
        assert.equal(toCsv(table, opts(es, true)), `${BOM}p;"a;b ""c"""\r\nV;F\r\n`);
    });
});

describe('Exportacion: LaTeX', () => {

    test('Conectivos de LaTeX en modo matematico', () => {
        assert.equal(latexMath('~(p ∨ q)'), '$\\neg (p \\lor q)$');
        assert.equal(latexMath('(p∧q)→r'), '$(p \\land q) \\rightarrow r$');
        assert.equal(latexMath('pΔq↔{r}'), '$p \\oplus q \\leftrightarrow \\{r\\}$');
        assert.equal(latexMath('[~p]'), '$[\\neg p]$');
    });

    test('Contenido exacto en español, con pasos: lineas entre variables, pasos y resultado', () => {
        assert.equal(toLatex(IMPLIES, opts(es, true)), [
            '\\begin{tabular}{ccc|c|c}',
            '$p$ & $q$ & $r$ & $p \\land q$ & $(p \\land q) \\rightarrow r$ \\\\',
            '\\hline',
            'V & V & V & V & V \\\\',
            'V & V & F & V & F \\\\',
            'V & F & V & F & V \\\\',
            'V & F & F & F & V \\\\',
            'F & V & V & F & V \\\\',
            'F & V & F & F & V \\\\',
            'F & F & V & F & V \\\\',
            'F & F & F & F & V \\\\',
            '\\end{tabular}',
            '',
        ].join('\n'));
    });

    test('Contenido exacto en ingles, sin pasos', () => {
        assert.equal(toLatex(generateTable('{p}Δ[q]'), opts(en, false)), [
            '\\begin{tabular}{cc|c}',
            '$p$ & $q$ & $\\{p\\} \\oplus [q]$ \\\\',
            '\\hline',
            'T & T & F \\\\',
            'T & F & T \\\\',
            'F & T & T \\\\',
            'F & F & F \\\\',
            '\\end{tabular}',
            '',
        ].join('\n'));
    });

    test('Usa los seis conectivos y ningun simbolo Unicode de la pantalla', () => {
        const text = toLatex(generateTable('(~pΔq)→(r↔(s∧t∨u))'), opts(es, true));
        for (const command of ['\\neg', '\\land', '\\lor', '\\oplus', '\\rightarrow', '\\leftrightarrow']) {
            assert.ok(text.includes(command), command);
        }
        assert.ok(!/[~∧∨Δ→↔]/.test(text));
    });

    test('Las columnas del tabular coinciden con las de cada fila', () => {
        for (const showSteps of [true, false]) {
            const text = toLatex(DEMORGAN, opts(en, showSteps));
            const spec = text.match(/\\begin\{tabular\}\{([c|]+)\}/)[1];
            const count = spec.replace(/\|/g, '').length;
            const lines = text.split('\n').filter(line => line.endsWith('\\\\'));
            assert.equal(lines.length, 5);
            assert.ok(lines.every(line => line.split(' & ').length === count));
        }
    });
});
