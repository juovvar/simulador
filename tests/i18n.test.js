// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { assertError } from './helpers.js';
import { ENGLISH_WORDS, SPANISH_WORDS, findWords } from './language-words.js';
import en from '../site/js/i18n/en.js';
import es from '../site/js/i18n/es.js';
import { CATALOGS, DEFAULT_LANG, formatError, getMessages } from '../site/js/i18n/index.js';
import { CONTINGENCY, CONTRADICTION, TAUTOLOGY } from '../site/js/logic/classify.js';
import { ERRORS, ExpressionError } from '../site/js/logic/errors.js';
import { MAX_LENGTH, MAX_VARIABLES } from '../site/js/logic/operators.js';
import { binary, evaluate, variable } from '../site/js/logic/parser.js';
import { AND } from '../site/js/logic/operators.js';
import { FALSE_VALUE, TRUE_VALUE, generateTable } from '../site/js/logic/table.js';

/**
 * Catalogos de textos por idioma (site/js/i18n/): mismas claves, un mensaje para cada codigo de error, errores en
 * ingles con el mismo significado y las mismas posiciones que en español, y ningun texto del otro idioma.
 */

// Claves de un objeto, recorriendo los objetos anidados ("steps.hide", "errors.empty"...)
function keys(obj, prefix = '') {
    return Object.entries(obj).flatMap(([k, v]) =>
        v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]).sort();
}

// Datos de ejemplo para armar cada mensaje
const SAMPLE = { max: 50, char: 'x', position: 3, symbol: ')', opener: '(', openerPosition: 1, name: 'q', count: 9 };

// Todos los textos de un catalogo (los errores, armados con los datos de ejemplo)
function allTexts(messages) {
    const out = [];
    const walk = v => {
        if (typeof v === 'string') out.push(v);
        else if (typeof v === 'function') out.push(v(SAMPLE));
        else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk({ ...messages, lang: undefined });
    return out;
}

// Una expresion por cada error que el usuario puede provocar, con el mensaje esperado en ingles
const LONG = 'p∧'.repeat(25) + 'q';
const ENGLISH_ERRORS = [
    [() => generateTable(''), 'The expression cannot be empty.', 0],
    [() => generateTable(LONG), `The expression exceeds the maximum length of ${MAX_LENGTH} characters.`, 0],
    [() => generateTable('p∧v'), "Variable 'v' not allowed at position 3. Allowed variables: a–z except v.", 3],
    [() => generateTable('p∧ q'), "Character ' ' not allowed at position 3.", 3],
    [() => generateTable('p∧\u00a0q'), 'Character U+00A0 not allowed at position 3.', 3],
    [() => generateTable('p)'), "Delimiter ')' at position 2 has no opening.", 2],
    [() => generateTable('(p]'), "Delimiter ']' at position 3 does not match '(' at position 1.", 3],
    [() => generateTable('(p'), "Delimiter '(' at position 1 is not closed.", 1],
    [() => generateTable('∧p'), "Missing operand before '∧' at position 1.", 1],
    [() => generateTable('pq'), "Missing connective before 'q' at position 2.", 2],
    [() => generateTable('p∧'), "The expression ends without an operand after '∧' at position 2.", 2],
    [() => generateTable('~'), 'The expression must contain at least one propositional variable.', 0],
    [() => generateTable('a∧b∧c∧d∧e∧f∧g∧h∧i∧j∧k'),
        `The expression has 11 distinct variables; the maximum allowed is ${MAX_VARIABLES}.`, 0],
    [() => evaluate(binary(AND, variable('p'), variable('q')), new Map([['p', true]])),
        "Variable 'q' has no assigned value.", 0],
];

describe('Catalogos de idioma', () => {

    test('es y en tienen exactamente las mismas claves', () => {
        assert.deepEqual(keys(en), keys(es));
    });

    test('Cada codigo de error tiene su mensaje en cada idioma', () => {
        for (const [lang, messages] of Object.entries(CATALOGS)) {
            for (const code of Object.values(ERRORS)) {
                assert.equal(typeof messages.errors[code], 'function', `${lang}: falta el mensaje de ${code}`);
                assert.ok(messages.errors[code](SAMPLE).length > 0, `${lang}: mensaje vacio para ${code}`);
            }
            assert.deepEqual(Object.keys(messages.errors).sort(), Object.values(ERRORS).sort(), `${lang}: errores de mas`);
        }
    });

    test('Cada clasificacion tiene su texto en cada idioma', () => {
        for (const messages of Object.values(CATALOGS)) {
            for (const kind of [TAUTOLOGY, CONTRADICTION, CONTINGENCY]) {
                assert.ok(messages.classification[kind], `${messages.lang}: falta ${kind}`);
            }
        }
        assert.deepEqual(Object.values(en.classification), ['Tautology', 'Contradiction', 'Contingency']);
        assert.deepEqual(Object.values(es.classification), ['Tautología', 'Contradicción', 'Contingencia']);
    });

    test('Letras de los valores: V/F en español y T/F en ingles; los valores internos no cambian', () => {
        assert.deepEqual([es.trueLetter, es.falseLetter], ['V', 'F']);
        assert.deepEqual([en.trueLetter, en.falseLetter], ['T', 'F']);
        // Los valores internos no cambian con el idioma
        assert.deepEqual([TRUE_VALUE, FALSE_VALUE], ['V', 'F']);
        for (const messages of Object.values(CATALOGS)) {
            assert.notEqual(messages.trueLetter, messages.falseLetter);
        }
    });

    test('lang de cada catalogo coincide con su clave', () => {
        for (const [lang, messages] of Object.entries(CATALOGS)) assert.equal(messages.lang, lang);
    });

    test('getMessages: codigo con region, idioma sin catalogo y sin idioma', () => {
        assert.equal(getMessages('en'), en);
        assert.equal(getMessages('en-US'), en);
        assert.equal(getMessages('EN'), en);
        assert.equal(getMessages('es-419'), es);
        assert.equal(getMessages('pt'), CATALOGS[DEFAULT_LANG]);
        assert.equal(getMessages(''), es);
        assert.equal(getMessages(undefined), es);
    });

    test('formatError: un error que no es de la expresion se muestra como "mal formada"', () => {
        assert.equal(formatError(new TypeError('x'), es), 'Expresión mal formada.');
        assert.equal(formatError(new TypeError('x'), en), 'Malformed expression.');
    });

    test('Errores defensivos (no alcanzables desde la interfaz) tambien tienen texto en los dos idiomas', () => {
        const cases = [
            [ERRORS.UNBALANCED, 'Delimitadores desbalanceados.', 'Unbalanced delimiters.'],
            [ERRORS.MALFORMED, 'Expresión mal formada.', 'Malformed expression.'],
            [ERRORS.ENDS_WITHOUT_OPERAND, 'La expresión termina sin operando.', 'The expression ends without an operand.'],
        ];
        for (const [code, textEs, textEn] of cases) {
            const err = new ExpressionError(code, {}, 4);
            assert.equal(formatError(err, es), textEs);
            assert.equal(formatError(err, en), textEn);
        }
    });
});

describe('Errores en ingles: mismo significado y mismas posiciones que en español', () => {
    for (const [fn, message, position] of ENGLISH_ERRORS) {
        test(message, () => {
            assertError(fn, message, position, en);
            // El mismo error (codigo, datos y posicion) tiene su mensaje en español, sin texto en ingles
            assert.throws(fn, err => {
                const textEs = formatError(err, es);
                assert.deepEqual(findWords(textEs, ENGLISH_WORDS), [], textEs);
                assert.deepEqual(findWords(formatError(err, en), SPANISH_WORDS), [], message);
                return true;
            });
        });
    }
});

describe('Ningun texto del otro idioma en los catalogos', () => {
    test('en no tiene palabras en español', () => {
        for (const text of allTexts(en)) assert.deepEqual(findWords(text, SPANISH_WORDS), [], text);
    });
    test('es no tiene palabras en ingles', () => {
        for (const text of allTexts(es)) assert.deepEqual(findWords(text, ENGLISH_WORDS), [], text);
    });
});
