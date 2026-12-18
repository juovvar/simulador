// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generateTable } from '../site/js/logic/table.js';

/**
 * Caracterizacion: salida exacta { varCount, stepCount, headers, rows } que consume renderTable().
 * Mismos casos que TruthTableOutputTest de la version Java (alli se comparaba el JSON).
 */
describe('Formato de salida de la tabla', () => {

    test('p∧q: conjuncion, sin pasos intermedios', () => {
        assert.deepEqual(generateTable('p∧q'), {
            varCount: 2, stepCount: 0, headers: ['p', 'q', 'p∧q'],
            rows: [['V', 'V', 'V'], ['V', 'F', 'F'], ['F', 'V', 'F'], ['F', 'F', 'F']]
        });
    });

    test('p→q: condicional', () => {
        assert.deepEqual(generateTable('p→q'), {
            varCount: 2, stepCount: 0, headers: ['p', 'q', 'p→q'],
            rows: [['V', 'V', 'V'], ['V', 'F', 'F'], ['F', 'V', 'V'], ['F', 'F', 'V']]
        });
    });

    test('pΔq: Δ es la disyuncion exclusiva (XOR)', () => {
        assert.deepEqual(generateTable('pΔq'), {
            varCount: 2, stepCount: 0, headers: ['p', 'q', 'pΔq'],
            rows: [['V', 'V', 'F'], ['V', 'F', 'V'], ['F', 'V', 'V'], ['F', 'F', 'F']]
        });
    });

    test('~(p∨q)↔(~p∧~q): pasos intermedios sin duplicados, en orden de evaluacion; tautologia', () => {
        assert.deepEqual(generateTable('~(p∨q)↔(~p∧~q)'), {
            varCount: 2, stepCount: 5,
            headers: ['p', 'q', 'p ∨ q', '~(p ∨ q)', '~p', '~q', '~p ∧ ~q', '~(p∨q)↔(~p∧~q)'],
            rows: [
                ['V', 'V', 'V', 'F', 'F', 'F', 'F', 'V'],
                ['V', 'F', 'V', 'F', 'F', 'V', 'F', 'V'],
                ['F', 'V', 'V', 'F', 'V', 'F', 'F', 'V'],
                ['F', 'F', 'F', 'V', 'V', 'V', 'V', 'V']
            ]
        });
    });

    test('~~p: la doble negacion es valida y ~p aparece como paso', () => {
        assert.deepEqual(generateTable('~~p'), {
            varCount: 1, stepCount: 1, headers: ['p', '~p', '~~p'],
            rows: [['V', 'F', 'V'], ['F', 'V', 'F']]
        });
    });

    test('p sola: la variable se repite como columna de resultado', () => {
        assert.deepEqual(generateTable('p'), {
            varCount: 1, stepCount: 0, headers: ['p', 'p'],
            rows: [['V', 'V'], ['F', 'F']]
        });
    });

    test('~p: la raiz no se repite como paso intermedio', () => {
        assert.deepEqual(generateTable('~p'), {
            varCount: 1, stepCount: 0, headers: ['p', '~p'],
            rows: [['V', 'F'], ['F', 'V']]
        });
    });

    test('q∧p: las columnas de variables van en orden alfabetico, no de aparicion', () => {
        assert.deepEqual(generateTable('q∧p'), {
            varCount: 2, stepCount: 0, headers: ['p', 'q', 'q∧p'],
            rows: [['V', 'V', 'V'], ['V', 'F', 'F'], ['F', 'V', 'F'], ['F', 'F', 'F']]
        });
    });

    test('p∧q∨r se agrupa como (p∧q)∨r: ∧ tiene mas precedencia que ∨', () => {
        const table = generateTable('p∧q∨r');
        assert.deepEqual(table.rows, generateTable('(p∧q)∨r').rows);
        assert.deepEqual(table.headers, ['p', 'q', 'r', 'p ∧ q', 'p∧q∨r']);
    });

    test('~p∧q se agrupa como (~p)∧q: ~ tiene la mayor precedencia', () => {
        assert.deepEqual(generateTable('~p∧q').rows, generateTable('(~p)∧q').rows);
    });

    test('[p∨q]∧{r}: [ ] y { } valen como parentesis; el resultado conserva el texto original', () => {
        assert.deepEqual(generateTable('[p∨q]∧{r}'), {
            varCount: 3, stepCount: 1, headers: ['p', 'q', 'r', 'p ∨ q', '[p∨q]∧{r}'],
            rows: [
                ['V', 'V', 'V', 'V', 'V'], ['V', 'V', 'F', 'V', 'F'],
                ['V', 'F', 'V', 'V', 'V'], ['V', 'F', 'F', 'V', 'F'],
                ['F', 'V', 'V', 'V', 'V'], ['F', 'V', 'F', 'V', 'F'],
                ['F', 'F', 'V', 'F', 'F'], ['F', 'F', 'F', 'F', 'F']
            ]
        });
    });

    test('10 variables: 1.024 filas; la primera todo V y la ultima todo F', () => {
        const table = generateTable('a∨b∨c∨d∨e∨f∨g∨h∨i∨j');
        assert.equal(table.varCount, 10);
        assert.equal(table.rows.length, 1024);
        assert.ok(table.rows[0].slice(0, 10).every(v => v === 'V'));
        assert.ok(table.rows[1023].slice(0, 10).every(v => v === 'F'));
        assert.equal(table.rows[1023].at(-1), 'F');
    });

    // CAMBIO A PROPOSITO (3.0.0): la v ya no es variable; las 8 variables del teclado son p q r s t u w x
    test('8 variables: 256 filas; la primera todo V y la ultima todo F', () => {
        const table = generateTable('p∧q∧r∧s∧t∧u∧w∧x');

        assert.equal(table.varCount, 8);
        assert.equal(table.stepCount, 6);
        assert.equal(table.rows.length, 256);
        assert.deepEqual(table.rows[0].slice(0, 8), Array(8).fill('V'));
        assert.deepEqual(table.rows[255], Array(15).fill('F'));
    });
});
