// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/**
 * Reglas de site/style.css que no se pueden medir en el DOM (mockup 3.3.0, decisiones 1, 3 y 4):
 * la barra de desplazamiento propia, el encabezado sin columna fija y el campo sin saltos.
 * Lo que si se puede medir (alturas, bordes, recorrido de 320 a 1440 px) esta en e2e/table-*.spec.js.
 */
const css = readFileSync(new URL('../site/style.css', import.meta.url), 'utf8');
// Reglas sin comentarios, con los espacios normalizados
const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ');

// Contenido de cada bloque @media (contando llaves)
function mediaBlocks(text) {
    const blocks = [];
    for (let i = text.indexOf('@media'); i !== -1; i = text.indexOf('@media', i + 1)) {
        let depth = 0;
        for (let j = text.indexOf('{', i); j < text.length; j++) {
            if (text[j] === '{') depth++;
            else if (text[j] === '}' && --depth === 0) { blocks.push(text.slice(i, j + 1)); break; }
        }
    }
    return blocks;
}

describe('Estilo de la tabla y del campo', () => {

    test('La pista vertical de la barra empieza donde termina el encabezado (--hh)', () => {
        assert.match(rules, /\.tt-box::-webkit-scrollbar-track:vertical ?\{[^}]*margin-top: ?var\(--hh\)/);
        assert.match(rules, /--hh: ?calc\(2 ?\* ?var\(--thp\) ?\+ ?var\(--thl\)\)/);
    });

    test('Franja de la barra de 10 px con el pulgar de casi todo su ancho (borde transparente de 1 px)', () => {
        assert.match(rules, /\.tt-box::-webkit-scrollbar ?\{[^}]*width: ?10px/);
        assert.match(rules, /\.tt-box::-webkit-scrollbar-thumb ?\{[^}]*border: ?1px solid transparent/);
    });

    test('El azul del encabezado llega a la esquina: franja de la altura del encabezado en el fondo de la tarjeta', () => {
        // Fija a la tarjeta y desde su borde: tambien se ve bajo la barra vertical, sin escalon
        assert.match(rules, /\.tt-box ?\{[^}]*background: ?linear-gradient\(var\(--accent\), ?var\(--accent\)\) 0 0 ?\/ ?100% calc\(var\(--hh\) \+ 1px\) no-repeat border-box/);
    });

    test('scrollbar-color va aparte de ::-webkit-scrollbar (en Chromium lo anularia)', () => {
        assert.match(rules, /@supports not selector\(::-webkit-scrollbar\) ?\{ ?\.tt-box ?\{[^}]*scrollbar-color/);
        // Fuera de ese bloque no hay scrollbar-color ni scrollbar-width para la tabla
        const outside = rules.replace(/@supports not selector\(::-webkit-scrollbar\) ?\{[^{}]*\{[^}]*\} ?\}/g, '');
        assert.doesNotMatch(outside, /scrollbar-(color|width)/);
    });

    test('Colores de la barra: tono del mockup, 60 % en reposo (3:1) y 80 % con el puntero, en los dos temas', () => {
        for (const value of ['--sb:#1b459199', '--sb-hover:#1b4591cc', '--sb:#4da3ff99', '--sb-hover:#4da3ffcc']) {
            assert.ok(rules.replace(/ /g, '').includes(value), value);
        }
    });

    test('Ninguna celda de la tabla queda fija a un lado (el resultado es una columna normal)', () => {
        assert.doesNotMatch(rules, /\.tt [^{]*\{[^}]*\b(right|left): ?0/);
    });

    test('El campo no tiene !important ni cambios por ancho de pantalla', () => {
        const inputRules = rules.match(/[^{}]*#expressionInput[^{]*\{[^}]*\}/g) || [];
        assert.ok(inputRules.length > 0);
        for (const rule of inputRules) assert.doesNotMatch(rule, /!important/, rule);
        const media = mediaBlocks(rules);
        assert.ok(media.length > 0);
        for (const block of media) assert.doesNotMatch(block, /#expressionInput|\.input-wrapper/, block);
    });

    test('Sin el salto del titulo en 576 px', () => {
        assert.doesNotMatch(rules, /@media \(max-width: ?576px\)/);
    });
});
