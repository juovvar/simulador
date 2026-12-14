// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { formatHeader } from '../site/js/ui/table-view.js';

/**
 * Texto de los encabezados de la tabla: espacios alrededor de los conectivos y cortes de linea solo despues de un conectivo.
 * En las cadenas esperadas, "_" es un espacio de no separacion y "|" una union de ancho cero.
 */
const show = text => formatHeader(text).replace(/ /g, '_').replace(/⁠/g, '|');
const visible = text => formatHeader(text).replace(/⁠/g, '').replace(/ /g, ' ');

describe('Formato de los encabezados', () => {

    test('la expresion original queda con el mismo formato que los pasos', () => {
        assert.equal(visible('~(p∨q)↔(~p∧~q)'), '~(p ∨ q) ↔ (~p ∧ ~q)');
        assert.equal(visible('pΔq→r'), 'p Δ q → r');
    });

    test('un paso que ya tiene espacios no cambia a la vista', () => {
        assert.equal(visible('~(p ∨ q)'), '~(p ∨ q)');
    });

    test('una variable sola no cambia', () => {
        assert.equal(formatHeader('p'), 'p');
    });

    test('solo se puede partir la linea despues de un conectivo', () => {
        assert.equal(show('(p∧q)∨~r'), '(|p_∧ q|)_∨ ~|r');
        // El unico espacio normal es el que sigue a cada conectivo
        const breaks = formatHeader('((p∧q)∨(r∧s))↔((t→u)Δ(~w∨x))').match(/[∧∨→↔Δ] /g);
        assert.equal(breaks.length, formatHeader('((p∧q)∨(r∧s))↔((t→u)Δ(~w∨x))').split(' ').length - 1);
    });

    test('corchetes, llaves y negaciones seguidas quedan pegados', () => {
        assert.equal(show('[p∨q]∧{r}'), '[|p_∨ q|]_∧ {|r|}');
        assert.equal(show('~~p'), '~|~|p');
    });
});
