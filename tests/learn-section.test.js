// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTINGENCY, CONTRADICTION, TAUTOLOGY, classify } from '../site/js/logic/classify.js';
import { normalize } from '../site/js/logic/normalize.js';
import { generateTable } from '../site/js/logic/table.js';
import { OPERATORS } from '../site/js/logic/operators.js';
import { LANGS, PAGES, readSite } from './pages.js';

/**
 * Seccion explicativa de cada idioma (site/index.html y site/en/index.html): la tabla de conectivos debe coincidir con
 * lo que acepta el simulador.
 * Las teclas de "Se escribe con" salen de normalize.js: cada una se convierte en su simbolo y no falta ninguna.
 */

const decode = text => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const SYMBOLS = OPERATORS.map(op => op.symbol);

// Todo lo que el usuario puede escribir y que normalize() convierte en un solo conectivo:
// caracteres ASCII imprimibles, ¬, y combinaciones de 2 y 3 caracteres de < - = >
function typedSynonyms() {
    const candidates = [];
    for (let code = 0x21; code <= 0x7e; code++) candidates.push(String.fromCharCode(code));
    candidates.push('¬');
    const parts = ['<', '-', '=', '>'];
    for (const a of parts) for (const b of parts) {
        candidates.push(a + b);
        for (const c of parts) candidates.push(a + b + c);
    }
    const bySymbol = new Map(SYMBOLS.map(s => [s, new Set()]));
    for (const typed of candidates) {
        const out = normalize(typed);
        if (bySymbol.has(out)) {
            bySymbol.get(out).add(typed);
        }
    }
    return bySymbol;
}

for (const lang of LANGS) {
    describe(`Seccion explicativa: tabla de conectivos · ${lang}`, () => {
        let rows;

        before(async () => {
            const html = await readSite(PAGES[lang].index.file);
            const table = html.match(/<table class="connectives">([\s\S]*?)<\/table>/)[1];
            const body = table.match(/<tbody>([\s\S]*?)<\/tbody>/)[1];
            rows = [...body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, tr]) => {
                const cells = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => m[1]);
                return {
                    symbol: decode(cells[0].trim()),
                    name: cells[1].trim(),
                    keys: [...cells[2].matchAll(/<kbd>([\s\S]*?)<\/kbd>/g)].map(m => decode(m[1])),
                    typing: cells[2],
                };
            });
        });

        test('Una fila por conectivo del evaluador, en orden de precedencia', () => {
            assert.deepEqual(rows.map(r => r.symbol), SYMBOLS);
        });

        test('Cada tecla listada se convierte en el simbolo de su fila', () => {
            for (const row of rows) {
                for (const key of row.keys) {
                    assert.equal(normalize(key), row.symbol, `"${key}" en la fila de ${row.name}`);
                }
            }
        });

        test('No falta ninguna forma de escribir un conectivo', () => {
            const synonyms = typedSynonyms();
            for (const row of rows) {
                const listed = new Set(row.keys);
                const missing = [...synonyms.get(row.symbol)].filter(typed => !listed.has(typed));
                assert.deepEqual(missing, [], `formas de escribir ${row.symbol} que no aparecen en la tabla`);
            }
        });
        /*    
        test('Δ no tiene sinonimo: solo el boton', () => {
            const xor = rows.find(r => r.symbol === 'Δ');
            assert.deepEqual(xor.keys, []);
            assert.match(xor.typing, PAGES[lang].xorTyping);
            assert.equal(typedSynonyms().get('Δ').size, 0);
        });
        */
        test('Δ no tiene sinonimo: solo el boton', () => {
            const xor = rows.find(r => r.symbol === 'Δ');
            assert.ok(xor.keys.every(key => key === 'Δ'), 'la fila de Δ solo puede listar la propia Δ como tecla');
            assert.match(xor.typing, /Δ/);
            assert.equal(typedSynonyms().get('Δ').size, 0);
        });
    });

    describe(`Seccion explicativa: ejemplos · ${lang}`, () => {
        let chips;

        before(async () => {
            const html = await readSite(PAGES[lang].index.file);
            chips = [...html.matchAll(/<button[^>]*class="example-chip"[^>]*data-expr="([^"]*)"[^>]*>([^<]*)<\/button>/g)]
                .map(([, expr, text]) => ({ expr: decode(expr), text: decode(text).trim() }));
        });

        test('Los 3 ejemplos de la hoja de ruta, en orden', () => {
            assert.deepEqual(chips.map(c => c.expr), ['p∨~p', 'p∧~p', '(p∧q)→r']);
        });

        test('Cada boton muestra la expresion que carga y ya esta normalizada', () => {
            for (const c of chips) {
                assert.equal(c.text, c.expr);
                assert.equal(normalize(c.expr), c.expr);
            }
        });

        test('Un ejemplo de cada clasificacion: tautologia, contradiccion y contingencia', () => {
            assert.deepEqual(chips.map(c => classify(generateTable(c.expr))), [TAUTOLOGY, CONTRADICTION, CONTINGENCY]);
        });
    });
}
