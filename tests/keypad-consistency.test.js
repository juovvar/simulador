// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { isAlphabetSymbol } from '../site/js/logic/lexer.js';
import { fromSymbol, isVariable } from '../site/js/logic/operators.js';

/**
 * El teclado de botones (site/index.html) y el evaluador deben ser coherentes.
 * CAMBIO A PROPOSITO (3.0.0): los botones son un SUBCONJUNTO de lo aceptado (antes las variables
 * coincidian exactamente con Syntax.VARIABLES); la v se reemplaza por la x y cada boton lleva su grupo.
 */

// <button ... class="... btn-symbol ..." data-symbol="X">X</button>
const BUTTON = /<button[^>]*class="([^"]*\bbtn-symbol\b[^"]*)"[^>]*data-symbol="([^"]*)"[^>]*>([^<]*)<\/button>/g;

const GROUP_CLASSES = ['key-group', 'key-op', 'key-var'];

// Grupo que le corresponde a cada simbolo segun el evaluador
function expectedGroup(symbol) {
    if (isVariable(symbol)) return 'key-var';
    if (fromSymbol(symbol)) return 'key-op';
    return 'key-group';
}

describe('Coherencia del teclado', () => {
    let buttons;

    before(async () => {
        const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
        buttons = [...html.matchAll(BUTTON)].map(([, classes, symbol, text]) => ({
            classes: classes.split(/\s+/), symbol, text: text.trim()
        }));
    });

    test('El teclado tiene los 20 botones de simbolos', () => {
        assert.equal(buttons.length, 20, JSON.stringify(buttons.map(b => b.symbol)));
    });

    test('Cada boton muestra exactamente el simbolo que inserta', () => {
        for (const b of buttons) {
            assert.equal(b.text, b.symbol, `boton con data-symbol=${b.symbol}`);
        }
    });

    test('Cada simbolo del teclado es un solo caracter que el evaluador acepta (subconjunto)', () => {
        for (const b of buttons) {
            assert.equal(b.symbol.length, 1, b.symbol);
            assert.ok(isAlphabetSymbol(b.symbol), `el evaluador rechaza ${b.symbol}`);
        }
    });

    test('Los botones de variables son p q r s t u w x, en ese orden (sin la v)', () => {
        const variables = buttons.filter(b => isVariable(b.symbol)).map(b => b.symbol).join('');
        assert.equal(variables, 'pqrstuwx');
    });

    test('Cada boton tiene exactamente una clase de grupo, la que le corresponde', () => {
        for (const b of buttons) {
            const groups = b.classes.filter(c => GROUP_CLASSES.includes(c));
            assert.deepEqual(groups, [expectedGroup(b.symbol)], `boton ${b.symbol}`);
        }
    });
});
