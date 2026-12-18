// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTINGENCY, CONTRADICTION, TAUTOLOGY, classify, classifyResults } from '../site/js/logic/classify.js';
import { FALSE_VALUE, TRUE_VALUE, generateTable, truth } from '../site/js/logic/table.js';
import { formatHeader } from '../site/js/ui/table-view.js';

/**
 * Clasificacion de la expresion: se calcula con los valores de la columna del resultado, nunca con los encabezados.
 */
describe('Clasificacion', () => {

    describe('Los 3 casos', () => {
        const cases = [
            ['p∨~p', TAUTOLOGY],
            ['p∧~p', CONTRADICTION],
            ['(p∧q)→r', CONTINGENCY],
        ];
        for (const [expr, expected] of cases) {
            test(`${expr} es ${expected}`, () => {
                assert.equal(classify(generateTable(expr)), expected);
            });
        }
    });

    describe('Una sola variable', () => {
        for (const [expr, expected] of [['p', CONTINGENCY], ['~p', CONTINGENCY], ['p∨~p', TAUTOLOGY], ['p∧~p', CONTRADICTION]]) {
            test(`${expr} es ${expected}`, () => {
                const table = generateTable(expr);
                assert.equal(table.varCount, 1);
                assert.equal(table.rows.length, 2);
                assert.equal(classify(table), expected);
            });
        }
    });

    describe('10 variables (1.024 filas, el maximo)', () => {
        const cases = [
            ['(a∧b∧c∧d∧e∧f∧g∧h∧i∧j)→a', TAUTOLOGY],
            ['a∧b∧c∧d∧e∧f∧g∧h∧i∧j∧~j', CONTRADICTION],
            ['a∧b∧c∧d∧e∧f∧g∧h∧i∧j', CONTINGENCY],
        ];
        for (const [expr, expected] of cases) {
            test(`${expr} es ${expected}`, () => {
                const table = generateTable(expr);
                assert.equal(table.varCount, 10);
                assert.equal(table.rows.length, 1024);
                assert.equal(classify(table), expected);
            });
        }
    });

    describe('8 variables (256 filas)', () => {
        const cases = [
            ['(a∧b∧c∧d∧e∧f∧g∧h)→a', TAUTOLOGY],
            ['a∧b∧c∧d∧e∧f∧g∧h∧~h', CONTRADICTION],
            ['a∧b∧c∧d∧e∧f∧g∧h', CONTINGENCY],
        ];
        for (const [expr, expected] of cases) {
            test(`${expr} es ${expected}`, () => {
                const table = generateTable(expr);
                assert.equal(table.varCount, 8);
                assert.equal(table.rows.length, 256);
                assert.equal(classify(table), expected);
            });
        }

        test('Una sola fila distinta basta para la contingencia', () => {
            // a∧...∧h solo es verdadera en la primera fila
            const table = generateTable('a∧b∧c∧d∧e∧f∧g∧h');
            assert.equal(table.rows.filter(row => row.at(-1) === TRUE_VALUE).length, 1);
        });
    });

    describe('No depende del texto de los encabezados', () => {
        const table = generateTable('p∨~p');

        test('Sin encabezados: solo con las filas', () => {
            assert.equal(classify({ rows: table.rows }), TAUTOLOGY);
        });

        test('Con encabezados vacios, formateados o enganosos', () => {
            const variants = [
                table.headers.map(() => ''),
                table.headers.map(formatHeader),
                table.headers.map(() => 'Contradicción'),
            ];
            for (const headers of variants) {
                assert.equal(classify({ ...table, headers }), TAUTOLOGY, JSON.stringify(headers));
            }
        });

        test('Encabezados de una tautologia con filas de una contradiccion: manda el resultado', () => {
            const contradiction = generateTable('p∧~p');
            assert.equal(classify({ ...table, rows: contradiction.rows }), CONTRADICTION);
        });
    });

    describe('Representacion de los valores', () => {
        // Si table.js cambia como escribe los valores y classify() no lo sigue, estas pruebas fallan
        test('classify() reconoce los valores que escribe table.js con truth()', () => {
            const rows = values => values.map(v => [truth(v)]);
            assert.equal(classify({ rows: rows([true, true]) }), TAUTOLOGY);
            assert.equal(classify({ rows: rows([false, false]) }), CONTRADICTION);
            assert.equal(classify({ rows: rows([true, false]) }), CONTINGENCY);
        });

        test('Las filas de generateTable() solo usan TRUE_VALUE y FALSE_VALUE', () => {
            const table = generateTable('~(p∨q)↔(~p∧~q)');
            assert.equal(truth(true), TRUE_VALUE);
            assert.equal(truth(false), FALSE_VALUE);
            for (const row of table.rows) {
                for (const value of row) assert.ok(value === TRUE_VALUE || value === FALSE_VALUE, value);
            }
        });
    });

    describe('classifyResults con booleanos', () => {
        test('Los 3 casos', () => {
            assert.equal(classifyResults([true]), TAUTOLOGY);
            assert.equal(classifyResults([false, false, false]), CONTRADICTION);
            assert.equal(classifyResults([false, true]), CONTINGENCY);
        });

        test('Sin filas no hay clasificacion', () => {
            assert.throws(() => classifyResults([]), RangeError);
        });
    });
});
