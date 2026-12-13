// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
    AND, IFF, IMPLIES, LEFT, NOT, OPERATORS, OR, RIGHT, XOR, apply, fromSymbol
} from '../site/js/logic/operators.js';

describe('Conectivos', () => {

    // Tabla de verdad completa de cada binario: izquierda, derecha y resultado
    const cases = [
        [AND, true, true, true], [AND, true, false, false], [AND, false, true, false], [AND, false, false, false],
        [OR, true, true, true], [OR, true, false, true], [OR, false, true, true], [OR, false, false, false],
        [XOR, true, true, false], [XOR, true, false, true], [XOR, false, true, true], [XOR, false, false, false],
        [IMPLIES, true, true, true], [IMPLIES, true, false, false], [IMPLIES, false, true, true], [IMPLIES, false, false, true],
        [IFF, true, true, true], [IFF, true, false, false], [IFF, false, true, false], [IFF, false, false, true]
    ];
    for (const [op, left, right, expected] of cases) {
        test(`${op.name}(${left}, ${right}) = ${expected}`, () => {
            assert.equal(apply(op, left, right), expected);
        });
    }

    test('NOT es el unico unario y no se evalua con apply', () => {
        assert.equal(NOT.unary, true);
        for (const op of OPERATORS) {
            if (op !== NOT) assert.equal(op.unary, false, op.name);
        }
        assert.throws(() => apply(NOT, true, true), TypeError);
    });

    test('fromSymbol: reconoce los simbolos de los botones y nada mas', () => {
        assert.equal(fromSymbol('~'), NOT);
        assert.equal(fromSymbol('∧'), AND);
        assert.equal(fromSymbol('∨'), OR);
        assert.equal(fromSymbol('Δ'), XOR);
        assert.equal(fromSymbol('→'), IMPLIES);
        assert.equal(fromSymbol('↔'), IFF);
        assert.equal(fromSymbol('⊕'), null);
        assert.equal(fromSymbol('¬'), null);
    });

    test('Precedencia estricta: ~ > ∧ > ∨ > Δ > → > ↔', () => {
        const order = [NOT, AND, OR, XOR, IMPLIES, IFF];
        for (let i = 1; i < order.length; i++) {
            assert.ok(order[i - 1].precedence > order[i].precedence, `${order[i - 1].name} > ${order[i].name}`);
        }
    });

    test('Asociatividad: ~ y → a la derecha; ∧, ∨, Δ y ↔ a la izquierda', () => {
        assert.equal(NOT.associativity, RIGHT);
        assert.equal(IMPLIES.associativity, RIGHT);
        assert.equal(AND.associativity, LEFT);
        assert.equal(OR.associativity, LEFT);
        assert.equal(XOR.associativity, LEFT);
        assert.equal(IFF.associativity, LEFT);
    });
});
