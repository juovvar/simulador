// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { CONTINGENCY, CONTRADICTION, TAUTOLOGY } from '../logic/classify.js';
import { ERRORS } from '../logic/errors.js';

/**
 * Textos en español de la parte dinamica de la pagina (lo que arma JavaScript). Los textos fijos estan en el HTML
 * de cada idioma. Para traducir a otro idioma se copia este archivo con las mismas claves (lo verifica
 * tests/i18n.test.js) y se registra en index.js.
 */
export default Object.freeze({
    lang: 'es',

    // Letras de los valores de verdad en la tabla (los valores internos son TRUE_VALUE / FALSE_VALUE de table.js)
    trueLetter: 'V',
    falseLetter: 'F',

    classification: Object.freeze({
        [TAUTOLOGY]: 'Tautología',
        [CONTRADICTION]: 'Contradicción',
        [CONTINGENCY]: 'Contingencia',
    }),

    // Interruptor de los pasos intermedios (sin texto visible)
    steps: Object.freeze({
        title: 'Pasos intermedios',
        hide: 'Ocultar pasos intermedios',
        show: 'Mostrar pasos intermedios',
    }),

    // Acciones debajo de la tabla: etiqueta completa (tambien el aria-label) y corta (celular), y confirmaciones
    actions: Object.freeze({
        group: 'Acciones de la tabla',
        copyLink: Object.freeze({ label: 'Copiar enlace', short: 'Enlace' }),
        linkCopied: 'Enlace copiado',
        copyFailed: 'No se pudo copiar',
    }),

    // Campo vacio al pedir la tabla
    emptyInput: 'Por favor, ingrese una expresión proposicional.',

    // Errores de la expresion, uno por codigo de logic/errors.js, con los datos que lleva cada uno
    errors: Object.freeze({
        [ERRORS.EMPTY]: () => 'La expresión no puede estar vacía.',
        [ERRORS.TOO_LONG]: ({ max }) => `La expresión excede el límite máximo de ${max} caracteres.`,
        [ERRORS.VARIABLE_NOT_ALLOWED]: ({ char, position }) =>
            `Variable no permitida '${char}' en la posición ${position}. Variables permitidas: a–z excepto v.`,
        [ERRORS.CHARACTER_NOT_ALLOWED]: ({ char, position }) => `Carácter no permitido ${char} en la posición ${position}.`,
        [ERRORS.UNOPENED_DELIMITER]: ({ symbol, position }) =>
            `Delimitador '${symbol}' en la posición ${position} sin apertura.`,
        [ERRORS.MISMATCHED_DELIMITER]: ({ symbol, position, opener, openerPosition }) =>
            `Delimitador '${symbol}' en la posición ${position} no corresponde con '${opener}' de la posición ${openerPosition}.`,
        [ERRORS.UNCLOSED_DELIMITER]: ({ symbol, position }) =>
            `Delimitador '${symbol}' en la posición ${position} sin cerrar.`,
        [ERRORS.UNBALANCED]: () => 'Delimitadores desbalanceados.',
        [ERRORS.UNASSIGNED_VARIABLE]: ({ name }) => `La variable '${name}' no tiene un valor asignado.`,
        [ERRORS.MISSING_OPERAND]: ({ symbol, position }) =>
            `Falta un operando antes de '${symbol}' en la posición ${position}.`,
        [ERRORS.MISSING_CONNECTIVE]: ({ symbol, position }) =>
            `Falta un conectivo antes de '${symbol}' en la posición ${position}.`,
        [ERRORS.ENDS_WITHOUT_OPERAND]: () => 'La expresión termina sin operando.',
        [ERRORS.ENDS_AFTER]: ({ symbol, position }) =>
            `La expresión termina sin operando después de '${symbol}' en la posición ${position}.`,
        [ERRORS.MALFORMED]: () => 'Expresión mal formada.',
        [ERRORS.NO_VARIABLES]: () => 'La expresión debe contener al menos una variable proposicional.',
        [ERRORS.TOO_MANY_VARIABLES]: ({ count, max }) =>
            `La expresión tiene ${count} variables distintas; el máximo permitido es ${max}.`,
    }),
});
