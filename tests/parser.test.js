// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { assertError } from './helpers.js';
import { tokenize } from '../site/js/logic/lexer.js';
import { AND, IFF, IMPLIES, OR } from '../site/js/logic/operators.js';
import { binary, not, parse as parseTokens, variable } from '../site/js/logic/parser.js';

const P = variable('p');
const Q = variable('q');
const R = variable('r');

function parse(text) {
    return parseTokens(tokenize(text));
}

describe('Parser', () => {

    test('p∧q∨r = (p∧q)∨r', () => {
        assert.deepEqual(parse('p∧q∨r'), binary(OR, binary(AND, P, Q), R));
    });

    test('~p∧q = (~p)∧q', () => {
        assert.deepEqual(parse('~p∧q'), binary(AND, not(P), Q));
    });

    test('~~p = ~(~p)', () => {
        assert.deepEqual(parse('~~p'), not(not(P)));
    });

    test('p→q→r = p→(q→r): el condicional asocia a la derecha', () => {
        assert.deepEqual(parse('p→q→r'), binary(IMPLIES, P, binary(IMPLIES, Q, R)));
    });

    test('p∧q∧r = (p∧q)∧r: los demas binarios siguen asociando a la izquierda', () => {
        assert.deepEqual(parse('p∧q∧r'), binary(AND, binary(AND, P, Q), R));
    });

    test('p→q↔r = (p→q)↔r: la precedencia no cambia', () => {
        assert.deepEqual(parse('p→q↔r'), binary(IFF, binary(IMPLIES, P, Q), R));
    });

    test('[p∨q]∧{r}: corchetes y llaves agrupan igual que parentesis', () => {
        assert.deepEqual(parse('[p∨q]∧{r}'), binary(AND, binary(OR, P, Q), R));
    });

    test('pq: falta un conectivo en la posicion 2', () => {
        assertError(() => parse('pq'), "Falta un conectivo antes de 'q' en la posición 2.", 2);
    });

    test("p[q]: el mensaje muestra el delimitador original '['", () => {
        assertError(() => parse('p[q]'), "Falta un conectivo antes de '[' en la posición 2.");
    });

    test('p∧: termina sin operando', () => {
        assertError(() => parse('p∧'), "La expresión termina sin operando después de '∧' en la posición 2.", 2);
    });
});
