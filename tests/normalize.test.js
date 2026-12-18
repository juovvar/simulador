// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { assertError } from './helpers.js';
import { normalize, normalizeWithCursor } from '../site/js/logic/normalize.js';
import { generateTable } from '../site/js/logic/table.js';

// Simula escribir el texto caracter por caracter al final del campo, normalizando despues de cada tecla
function typeChars(text) {
    let value = '';
    for (const c of text) {
        value = normalizeWithCursor(value + c, value.length + c.length).text;
    }
    return value;
}

describe('Normalizacion de la entrada', () => {

    describe('Sinonimos', () => {
        const cases = [
            ['!p', '~p'], ['¬p', '~p'],
            ['p&q', 'p∧q'], ['p^q', 'p∧q'],
            ['p|q', 'p∨q'], ['pvq', 'p∨q'], ['pVq', 'p∨q'],
            ['p->q', 'p→q'], ['p=>q', 'p→q'],
            ['p<->q', 'p↔q'], ['p<=>q', 'p↔q'],
            ['p<→q', 'p↔q']
        ];
        for (const [input, expected] of cases) {
            test(`${input} -> ${expected}`, () => {
                assert.equal(normalize(input), expected);
            });
        }

        test('Los simbolos del teclado no cambian', () => {
            assert.equal(normalize('(~p∧q)∨[rΔs]→{t↔u}'), '(~p∧q)∨[rΔs]→{t↔u}');
        });

        test('Δ no tiene sinonimo', () => {
            assert.equal(normalize('pΔq'), 'pΔq');
        });

        test('No se aceptan palabras: AND, OR y NOT quedan como letras y el evaluador las rechaza', () => {
            assert.equal(normalize('p AND q'), 'pandq');
            assert.equal(normalize('NOT p'), 'notp');
            assert.equal(normalize('p OR q'), 'porq');
            assertError(() => generateTable(normalize('p AND q')), "Falta un conectivo antes de 'a' en la posición 2.", 2);
        });
    });

    describe('Espacios y mayusculas', () => {
        test('Los espacios se ignoran, tambien tabs y saltos de linea', () => {
            assert.equal(normalize(' p \t∧\n q '), 'p∧q');
        });

        test('Espacios dentro de un sinonimo: p - > q', () => {
            assert.equal(normalize('p - > q'), 'p→q');
        });

        test('Mayusculas a minusculas', () => {
            assert.equal(normalize('A & B'), 'a∧b');
        });

        test('Verificacion de la fase: (P & q) -> r', () => {
            assert.equal(normalize('(P & q) -> r'), '(p∧q)→r');
        });

        test('Verificacion de la fase: p v q', () => {
            assert.equal(normalize('p v q'), 'p∨q');
        });
    });

    describe('Escritura caracter por caracter', () => {
        test('<-> escrito tecla por tecla da ↔', () => {
            assert.equal(typeChars('p<->q'), 'p↔q');
        });

        test('<=> escrito tecla por tecla da ↔', () => {
            assert.equal(typeChars('p<=>q'), 'p↔q');
        });

        test('Un - o < suelto se queda hasta completar el sinonimo', () => {
            assert.equal(typeChars('p-'), 'p-');
            assert.equal(typeChars('p<-'), 'p<-');
            assert.equal(typeChars('p<'), 'p<');
        });

        test('Un sinonimo sin completar llega al evaluador como caracter no permitido', () => {
            assertError(() => generateTable(normalize('p-q')), "Carácter no permitido '-' en la posición 2.", 2);
        });

        test('Escribir y normalizar es idempotente', () => {
            for (const s of ['(P & q) -> r', 'p <=> q', 'a | !b', 'x<->~y']) {
                const once = normalize(s);
                assert.equal(normalize(once), once, s);
            }
        });
    });

    describe('Posicion del cursor', () => {
        test('Al final: queda al final del texto convertido', () => {
            assert.deepEqual(normalizeWithCursor('p->', 3), { text: 'p→', cursor: 2 });
        });

        test('En medio: queda justo despues de lo convertido', () => {
            // "p-|q" + ">" => "p->|q" => "p→|q"
            assert.deepEqual(normalizeWithCursor('p->q', 3), { text: 'p→q', cursor: 2 });
        });

        test('Al principio: no se mueve', () => {
            assert.deepEqual(normalizeWithCursor('P&Q', 0), { text: 'p∧q', cursor: 0 });
        });

        test('Los espacios antes del cursor no cuentan', () => {
            assert.deepEqual(normalizeWithCursor('p  ∧ q', 4), { text: 'p∧q', cursor: 2 });
        });

        test('Cursor dentro de un sinonimo: queda despues del simbolo nuevo', () => {
            // "p-|>q": el cursor estaba entre '-' y '>'
            assert.deepEqual(normalizeWithCursor('p->q', 2), { text: 'p→q', cursor: 2 });
            // "p<|->q"
            assert.deepEqual(normalizeWithCursor('p<->q', 2), { text: 'p↔q', cursor: 2 });
        });

        test('< escrito delante de un → existente forma ↔ y el cursor queda despues', () => {
            // "p<|→q"
            assert.deepEqual(normalizeWithCursor('p<→q', 2), { text: 'p↔q', cursor: 2 });
        });

        test('Pegar texto en medio: el cursor queda despues de lo pegado', () => {
            // "p" + pegar " & Q " + "∨r", cursor despues de lo pegado (posicion 6)
            assert.deepEqual(normalizeWithCursor('p & Q ∨r', 6), { text: 'p∧q∨r', cursor: 3 });
        });

        test('Cursor mas alla del final: queda al final', () => {
            assert.deepEqual(normalizeWithCursor('p', 5), { text: 'p', cursor: 1 });
        });

        test('Un emoji pegado cuenta en unidades UTF-16, como selectionStart', () => {
            assert.deepEqual(normalizeWithCursor('😀 p', 4), { text: '😀p', cursor: 3 });
        });
    });

    describe('Limite de 50 caracteres sobre el texto normalizado', () => {
        test('Un texto de mas de 50 caracteres con espacios y sinonimos se acepta si normalizado tiene 50', () => {
            const raw = '~p' + ' & p'.repeat(24); // 98 caracteres escritos
            const text = normalize(raw);
            assert.equal(text.length, 50);
            assert.doesNotThrow(() => generateTable(text));
        });
    });
});
