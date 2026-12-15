// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { TRUE_VALUE } from './table.js';

/**
 * Clasificacion de una expresion segun la columna del resultado: tautologia (siempre verdadera),
 * contradiccion (siempre falsa) o contingencia (hay filas verdaderas y falsas).
 * Usa solo los valores calculados; nunca el texto de los encabezados ni de la pagina.
 */

export const TAUTOLOGY = 'tautologia';
export const CONTRADICTION = 'contradiccion';
export const CONTINGENCY = 'contingencia';

// values: un booleano por fila
export function classifyResults(values) {
    if (values.length === 0) {
        throw new RangeError('No hay filas para clasificar.');
    }
    if (values.every(v => v)) return TAUTOLOGY;
    if (values.every(v => !v)) return CONTRADICTION;
    return CONTINGENCY;
}

// table: la salida de generateTable(); el resultado es la ultima columna de cada fila
export function classify(table) {
    return classifyResults(table.rows.map(row => row[row.length - 1] === TRUE_VALUE));
}
