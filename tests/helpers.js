// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import assert from 'node:assert/strict';
import { ExpressionError } from '../site/js/logic/errors.js';

/**
 * Utilidades compartidas por las pruebas (no es un archivo de pruebas: node --test no lo ejecuta).
 */

// Comprueba que la funcion lanza ExpressionError con el mensaje (y la posicion, si se indica)
export function assertError(fn, message, position) {
    assert.throws(fn, err => {
        assert.ok(err instanceof ExpressionError, String(err));
        assert.equal(err.message, message);
        if (position !== undefined) assert.equal(err.position, position);
        return true;
    });
}
