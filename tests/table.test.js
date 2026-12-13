// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { ExpressionError } from '../site/js/logic/errors.js';
import { generateTable } from '../site/js/logic/table.js';

/**
 * La tabla como datos (equivale a TruthTableTest de la version Java).
 */
describe('Tabla de verdad', () => {

    test('p∧q: variables, sin pasos, 4 filas empezando en V', () => {
        const table = generateTable('p∧q');

        assert.deepEqual(table.headers.slice(0, table.varCount), ['p', 'q']);
        assert.equal(table.stepCount, 0);
        assert.equal(table.headers.at(-1), 'p∧q');
        assert.equal(table.rows.length, 4);
        assert.deepEqual(table.rows[0], ['V', 'V', 'V']);
        assert.deepEqual(table.rows[1], ['V', 'F', 'F']);
    });

    test('~(p∨q): el paso p ∨ q se calcula fila por fila', () => {
        const table = generateTable('~(p∨q)');

        assert.deepEqual(table.headers.slice(table.varCount, -1), ['p ∨ q']);
        assert.deepEqual(table.rows[3], ['F', 'F', 'F', 'V']);
        assert.equal(table.rows[0].at(-1), 'F');
    });

    test('La tabla es inmutable: sus arreglos no se pueden modificar', () => {
        const table = generateTable('p');

        assert.throws(() => table.rows.push(['V']), TypeError);
        assert.throws(() => { table.rows[0][0] = 'F'; }, TypeError);
        assert.throws(() => table.headers.pop(), TypeError);
    });

    test('Una expresion invalida lanza ExpressionError', () => {
        assert.throws(() => generateTable('p∧'), ExpressionError);
    });
});
