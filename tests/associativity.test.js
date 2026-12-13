// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generateTable } from '../site/js/logic/table.js';

/**
 * Asociatividad de los conectivos binarios.
 * Desde la version 2.0.0 el condicional (→) agrupa a la DERECHA; los demas siguen agrupando a la izquierda
 * (son asociativos en valor de verdad, asi que solo cambiaria el texto de los pasos).
 */
describe('Asociatividad', () => {

    test('p→q→r se agrupa como p→(q→r): la fila F,F,F da V', () => {
        assert.deepEqual(generateTable('p→q→r'), {
            varCount: 3, stepCount: 1, headers: ['p', 'q', 'r', 'q → r', 'p→q→r'],
            rows: [
                ['V', 'V', 'V', 'V', 'V'], ['V', 'V', 'F', 'F', 'F'],
                ['V', 'F', 'V', 'V', 'V'], ['V', 'F', 'F', 'V', 'V'],
                ['F', 'V', 'V', 'V', 'V'], ['F', 'V', 'F', 'F', 'V'],
                ['F', 'F', 'V', 'V', 'V'], ['F', 'F', 'F', 'V', 'V']
            ]
        });
    });

    test('p→q→r→s = p→(q→(r→s))', () => {
        const table = generateTable('p→q→r→s');

        assert.deepEqual(table.rows, generateTable('p→(q→(r→s))').rows);
        assert.deepEqual(table.headers, ['p', 'q', 'r', 's', 'r → s', 'q → (r → s)', 'p→q→r→s']);
    });

    test('Con parentesis explicitos, (p→q)→r conserva la agrupacion a la izquierda', () => {
        const table = generateTable('(p→q)→r');

        assert.deepEqual(table.headers, ['p', 'q', 'r', 'p → q', '(p→q)→r']);
        assert.deepEqual(table.rows[7], ['F', 'F', 'F', 'V', 'F'], 'fila F,F,F da F');
    });

    test('p∧q∧r se agrupa como (p∧q)∧r', () => {
        assert.deepEqual(generateTable('p∧q∧r'), {
            varCount: 3, stepCount: 1, headers: ['p', 'q', 'r', 'p ∧ q', 'p∧q∧r'],
            rows: [
                ['V', 'V', 'V', 'V', 'V'], ['V', 'V', 'F', 'V', 'F'],
                ['V', 'F', 'V', 'F', 'F'], ['V', 'F', 'F', 'F', 'F'],
                ['F', 'V', 'V', 'F', 'F'], ['F', 'V', 'F', 'F', 'F'],
                ['F', 'F', 'V', 'F', 'F'], ['F', 'F', 'F', 'F', 'F']
            ]
        });
    });

    test('p↔q↔r se agrupa como (p↔q)↔r', () => {
        assert.deepEqual(generateTable('p↔q↔r'), {
            varCount: 3, stepCount: 1, headers: ['p', 'q', 'r', 'p ↔ q', 'p↔q↔r'],
            rows: [
                ['V', 'V', 'V', 'V', 'V'], ['V', 'V', 'F', 'V', 'F'],
                ['V', 'F', 'V', 'F', 'F'], ['V', 'F', 'F', 'F', 'V'],
                ['F', 'V', 'V', 'F', 'F'], ['F', 'V', 'F', 'F', 'V'],
                ['F', 'F', 'V', 'V', 'V'], ['F', 'F', 'F', 'V', 'F']
            ]
        });
    });

    test('pΔqΔr se agrupa como (pΔq)Δr', () => {
        assert.deepEqual(generateTable('pΔqΔr'), {
            varCount: 3, stepCount: 1, headers: ['p', 'q', 'r', 'p Δ q', 'pΔqΔr'],
            rows: [
                ['V', 'V', 'V', 'F', 'V'], ['V', 'V', 'F', 'F', 'F'],
                ['V', 'F', 'V', 'V', 'F'], ['V', 'F', 'F', 'V', 'V'],
                ['F', 'V', 'V', 'V', 'F'], ['F', 'V', 'F', 'V', 'V'],
                ['F', 'F', 'V', 'F', 'V'], ['F', 'F', 'F', 'F', 'F']
            ]
        });
    });
});
