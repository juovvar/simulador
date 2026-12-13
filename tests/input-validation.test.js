// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { assertError } from './helpers.js';
import { generateTable } from '../site/js/logic/table.js';

/**
 * Mensajes de error del evaluador. El texto llega tal cual al usuario, asi que forma parte del contrato.
 * El evaluador recibe el texto ya normalizado (normalize.js); aqui se prueba sin normalizar,
 * con los mismos casos y mensajes que la version Java.
 */
const EMPTY = 'La expresión no puede estar vacía.';

const invalidExpressions = [
    // Vacia o solo espacios ASCII
    ['', EMPTY],
    ['   ', EMPTY],
    // Espacios y simbolos fuera del alfabeto (en la interfaz, normalize.js los convierte antes)
    ['p ∧ q', "Carácter no permitido ' ' en la posición 2."],
    ['P∧Q', "Carácter no permitido 'P' en la posición 1."],
    ['p⊕q', "Carácter no permitido '⊕' en la posición 2."],
    ['¬p', "Carácter no permitido '¬' en la posición 1."],
    ['p->q', "Carácter no permitido '-' en la posición 2."],
    // Caracteres invisibles se muestran por su codigo
    [' ', 'Carácter no permitido U+2003 en la posición 1.'],
    ['p\nq', 'Carácter no permitido U+000A en la posición 2.'],
    // Un caracter de dos unidades (emoji) se muestra completo
    ['p∧😀', "Carácter no permitido '😀' en la posición 3."],
    // Los caracteres se validan antes que los delimitadores
    [']p ', "Carácter no permitido ' ' en la posición 3."],
    // Delimitadores
    ['(p∨q', "Delimitador '(' en la posición 1 sin cerrar."],
    ['(p]', "Delimitador ']' en la posición 3 no corresponde con '(' de la posición 1."],
    ['p)', "Delimitador ')' en la posición 2 sin apertura."],
    // Gramatica
    ['p∧', "La expresión termina sin operando después de '∧' en la posición 2."],
    ['pq', "Falta un conectivo antes de 'q' en la posición 2."],
    ['∧p', "Falta un operando antes de '∧' en la posición 1."],
    ['(p∧)', "Falta un operando antes de ')' en la posición 4."],
    ['p[q]', "Falta un conectivo antes de '[' en la posición 2."],
    // Sin variables: se detecta antes que la gramatica
    ['()', 'La expresión debe contener al menos una variable proposicional.']
];

describe('Validacion de la entrada', () => {

    invalidExpressions.forEach(([expression, expected], i) => {
        test(`[${i + 1}] ${JSON.stringify(expression)} -> ${expected}`, () => {
            assertError(() => generateTable(expression), expected);
        });
    });

    test('null y undefined se tratan como vacia', () => {
        assertError(() => generateTable(null), EMPTY);
        assertError(() => generateTable(undefined), EMPTY);
    });

    test('Limite de 50 caracteres: 50 se acepta, 51 no', () => {
        const fifty = '~p' + '∧p'.repeat(24);
        assert.equal(fifty.length, 50);
        assert.doesNotThrow(() => generateTable(fifty));

        assertError(() => generateTable('~' + fifty), 'La expresión excede el límite máximo de 50 caracteres.');
    });
});
