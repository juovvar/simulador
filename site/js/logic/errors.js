// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Error de una expresion invalida. La logica no tiene textos: el error lleva un codigo y sus datos, y el mensaje
 * que ve el usuario lo arma el catalogo de cada idioma (site/js/i18n/, formatError).
 */

// Codigos de error: cada catalogo de idioma tiene un mensaje para cada uno (lo verifica tests/i18n.test.js)
export const ERRORS = Object.freeze({
    EMPTY: 'empty',                                 // sin datos
    TOO_LONG: 'tooLong',                            // { max }
    VARIABLE_NOT_ALLOWED: 'variableNotAllowed',     // { char, position }
    CHARACTER_NOT_ALLOWED: 'characterNotAllowed',   // { char: "' '" o "U+00A0", position }
    UNOPENED_DELIMITER: 'unopenedDelimiter',        // { symbol, position }
    MISMATCHED_DELIMITER: 'mismatchedDelimiter',    // { symbol, position, opener, openerPosition }
    UNCLOSED_DELIMITER: 'unclosedDelimiter',        // { symbol, position }
    UNBALANCED: 'unbalanced',                       // sin datos
    UNASSIGNED_VARIABLE: 'unassignedVariable',      // { name }
    MISSING_OPERAND: 'missingOperand',              // { symbol, position }
    MISSING_CONNECTIVE: 'missingConnective',        // { symbol, position }
    ENDS_WITHOUT_OPERAND: 'endsWithoutOperand',     // sin datos
    ENDS_AFTER: 'endsWithoutOperandAfter',          // { symbol, position }
    MALFORMED: 'malformed',                         // sin datos
    NO_VARIABLES: 'noVariables',                    // sin datos
    TOO_MANY_VARIABLES: 'tooManyVariables',         // { count, max }
});

export class ExpressionError extends Error {

    // code: uno de ERRORS; params: datos del mensaje;
    // position: caracter que provoco el error, desde 1; 0 si el error no apunta a un caracter
    constructor(code, params = {}, position = 0) {
        super(code);
        this.name = 'ExpressionError';
        this.code = code;
        this.params = Object.freeze({ ...params });
        this.position = position;
    }
}
