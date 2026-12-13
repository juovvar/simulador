// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { ExpressionError } from '../site/js/logic/errors.js';
import { AND, IMPLIES, NOT, OR } from '../site/js/logic/operators.js';
import { binary, evaluate, label, not, variable } from '../site/js/logic/parser.js';

const P = variable('p');
const Q = variable('q');

describe('Arbol sintactico (AST)', () => {

    test('label: la negacion envuelve entre parentesis a un binario', () => {
        assert.equal(label(not(binary(OR, P, Q))), '~(p ∨ q)');
    });

    test('label: las negaciones de variables no llevan parentesis', () => {
        assert.equal(label(binary(AND, not(P), not(Q))), '~p ∧ ~q');
    });

    test('label: los hijos binarios van entre parentesis', () => {
        assert.equal(label(binary(IMPLIES, binary(IMPLIES, P, Q), P)), '(p → q) → p');
    });

    test('evaluate: ~(p∧q) con p=V, q=F es V', () => {
        const e = not(binary(AND, P, Q));

        assert.equal(evaluate(e, new Map([['p', true], ['q', false]])), true);
        assert.equal(evaluate(e, new Map([['p', true], ['q', true]])), false);
    });

    test('evaluate: una variable sin valor lanza ExpressionError', () => {
        const e = binary(AND, P, Q);

        assert.throws(() => evaluate(e, new Map([['p', true]])), err => {
            assert.ok(err instanceof ExpressionError);
            assert.equal(err.message, "La variable 'q' no tiene un valor asignado.");
            return true;
        });
    });

    test('binary no admite el operador unario ~', () => {
        assert.throws(() => binary(NOT, P, Q), TypeError);
    });

    test('Igualdad estructural: dos arboles con la misma forma son iguales y tienen el mismo texto', () => {
        const a = not(binary(OR, P, Q));
        const b = not(binary(OR, variable('p'), variable('q')));
        assert.deepEqual(a, b);
        assert.equal(label(a), label(b));
    });
});
