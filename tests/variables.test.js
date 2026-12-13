// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { assertError } from './helpers.js';
import { generateTable } from '../site/js/logic/table.js';

/**
 * Variables proposicionales.
 *
 * CAMBIO A PROPOSITO (3.0.0): en la version Java solo se aceptaban p-w. Ahora se acepta cualquier letra
 * de la a a la z excepto la v (que al escribir se convierte en ∨), con un maximo de 8 distintas.
 */
describe('Variables', () => {

    test('a∧b se acepta: variables a y b', () => {
        const table = generateTable('a∧b');
        assert.deepEqual(table.headers, ['a', 'b', 'a∧b']);
        assert.equal(table.rows.length, 4);
    });

    for (const expression of ['o', 'x', 'z', 'p∧x']) {
        test(`"${expression}" se acepta`, () => {
            assert.doesNotThrow(() => generateTable(expression));
        });
    }

    test('La v se rechaza: no es variable', () => {
        assertError(() => generateTable('p∧v'),
            "Variable no permitida 'v' en la posición 3. Variables permitidas: a–z excepto v.", 3);
    });

    test('a∧b∧…∧i: 9 variables distintas dan el error de maximo', () => {
        assertError(() => generateTable('a∧b∧c∧d∧e∧f∧g∧h∧i'),
            'La expresión tiene 9 variables distintas; el máximo permitido es 8.');
    });

    test('Las 8 variables del teclado (p q r s t u w x) juntas se aceptan', () => {
        assert.equal(generateTable('p∧q∧r∧s∧t∧u∧w∧x').varCount, 8);
    });

    test('Limite explicito de variables distintas: con maximo 2, p∧q∧r se rechaza', () => {
        assertError(() => generateTable('p∧q∧r', 2),
            'La expresión tiene 3 variables distintas; el máximo permitido es 2.');
    });

    test('El limite cuenta variables distintas, no apariciones', () => {
        assert.equal(generateTable('p∧q∧p∧q', 2).varCount, 2);
    });
});
