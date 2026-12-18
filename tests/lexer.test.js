// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { assertError } from './helpers.js';
import { CLOSE, OPEN, OPERATOR, VARIABLE, token, tokenize } from '../site/js/logic/lexer.js';
import { AND } from '../site/js/logic/operators.js';

describe('Lexer', () => {

    test('[p∧q]: 5 tokens con posiciones 1..5; el delimitador conserva el caracter original', () => {
        assert.deepEqual(tokenize('[p∧q]'), [
            token(OPEN, '[', 1),
            token(VARIABLE, 'p', 2),
            token(OPERATOR, '∧', 3, AND),
            token(VARIABLE, 'q', 4),
            token(CLOSE, ']', 5)
        ]);
    });

    test('p∧ q: el espacio es el primer caracter invalido, en la posicion 3', () => {
        assertError(() => tokenize('p∧ q'), "Carácter no permitido ' ' en la posición 3.", 3);
    });

    test('(p]: delimitador que no corresponde, señalado en el cierre', () => {
        assertError(() => tokenize('(p]'),
            "Delimitador ']' en la posición 3 no corresponde con '(' de la posición 1.", 3);
    });

    test('(p: apertura sin cierre, señalada en la apertura', () => {
        assertError(() => tokenize('(p'), "Delimitador '(' en la posición 1 sin cerrar.", 1);
    });

    test(']p : los caracteres se validan antes que los delimitadores', () => {
        assertError(() => tokenize(']p '), "Carácter no permitido ' ' en la posición 3.", 3);
    });

    test(')p: cierre sin apertura, señalado en el cierre', () => {
        assertError(() => tokenize(')p'), "Delimitador ')' en la posición 1 sin apertura.", 1);
    });

    test("([p]: el '[' cierra bien; se señala el '(' que quedo sin cerrar", () => {
        assertError(() => tokenize('([p]'), "Delimitador '(' en la posición 1 sin cerrar.");
    });

    // CAMBIO A PROPOSITO (3.0.0): las variables son a-z sin v; la unica minuscula rechazada es la v
    test('La v no es variable: mensaje especifico con las variables permitidas', () => {
        assertError(() => tokenize('p∧v'),
            "Variable no permitida 'v' en la posición 3. Variables permitidas: a–z excepto v.", 3);
    });

    test('Vacia o solo espacios: error sin posicion', () => {
        assertError(() => tokenize('  '), 'La expresión no puede estar vacía.', 0);
    });
});
