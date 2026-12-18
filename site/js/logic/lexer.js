// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { ERRORS, ExpressionError } from './errors.js';
import { MAX_LENGTH, fromSymbol, isVariable } from './operators.js';

/**
 * Convierte el texto en tokens y valida el alfabeto y los delimitadores.
 * Orden de validacion: vacia, longitud, caracteres (primera pasada) y delimitadores (segunda pasada).
 * Las posiciones de los errores cuentan desde 1 sobre el texto recibido. Los mensajes los arma cada idioma (i18n/).
 */

// Tipos de token
export const VARIABLE = 'variable';
export const OPERATOR = 'operator';
export const OPEN = 'open';
export const CLOSE = 'close';

// Delimitador de apertura -> su cierre
const PAIRS = new Map([['(', ')'], ['[', ']'], ['{', '}']]);
const CLOSERS = new Set(PAIRS.values());

// Caracteres invisibles: control, separadores (espacios Unicode, saltos) y formato
const INVISIBLE = /^[\p{Cc}\p{Z}\p{Cf}]$/u;

// Unidad lexica: symbol es el caracter original tal como llego (p. ej. '[' y no '(')
export function token(kind, symbol, position, operator = null) {
    return { kind, symbol, position, operator };
}

export function tokenize(raw) {
    if (raw == null || isBlank(raw)) {
        throw new ExpressionError(ERRORS.EMPTY);
    }
    if (raw.length > MAX_LENGTH) {
        throw new ExpressionError(ERRORS.TOO_LONG, { max: MAX_LENGTH });
    }

    // Primera pasada: todo caracter debe pertenecer al alfabeto
    const tokens = [];
    for (let i = 0; i < raw.length; i++) {
        const t = classify(raw[i], i + 1);
        if (t === null) {
            throw invalidCharacter(raw, i);
        }
        tokens.push(t);
    }

    // Segunda pasada: cada delimitador cierra con su pareja
    checkDelimiters(tokens);
    return tokens;
}

// true si el caracter pertenece al alfabeto: variable, conectivo o delimitador
export function isAlphabetSymbol(c) {
    return classify(c, 1) !== null;
}

// Vacia o solo con caracteres de control y espacios ASCII (igual que String.trim de Java)
function isBlank(raw) {
    for (const c of raw) {
        if (c > ' ') return false;
    }
    return true;
}

// Token del caracter, o null si no pertenece al alfabeto
function classify(c, position) {
    if (isVariable(c)) return token(VARIABLE, c, position);
    if (PAIRS.has(c)) return token(OPEN, c, position);
    if (CLOSERS.has(c)) return token(CLOSE, c, position);

    const op = fromSymbol(c);
    return op ? token(OPERATOR, op.symbol, position, op) : null;
}

function invalidCharacter(raw, index) {
    const position = index + 1;
    const c = raw[index];

    // Una letra minuscula que no es variable (la v): se explica cuales se pueden usar
    if (c >= 'a' && c <= 'z') {
        return new ExpressionError(ERRORS.VARIABLE_NOT_ALLOWED, { char: c, position }, position);
    }

    // Todos los caracteres anteriores son validos y ocupan una sola unidad, asi que el indice coincide
    // con lo que ve el usuario; codePointAt muestra completo un caracter de dos unidades (p. ej. un emoji)
    return new ExpressionError(ERRORS.CHARACTER_NOT_ALLOWED, { char: describe(raw.codePointAt(index)), position },
        position);
}

// Caracteres visibles entre comillas; los invisibles (control, espacios Unicode) como U+XXXX (igual en todo idioma)
function describe(codePoint) {
    const c = String.fromCodePoint(codePoint);
    // El espacio normal se muestra como ' ' (es el error mas comun y se entiende asi)
    const invisible = c !== ' ' && INVISIBLE.test(c);
    return invisible
        ? 'U+' + codePoint.toString(16).toUpperCase().padStart(4, '0')
        : `'${c}'`;
}

function checkDelimiters(tokens) {
    const open = [];
    for (const t of tokens) {
        if (t.kind === OPEN) {
            open.push(t);
        } else if (t.kind === CLOSE) {
            if (open.length === 0) {
                throw new ExpressionError(ERRORS.UNOPENED_DELIMITER, { symbol: t.symbol, position: t.position },
                    t.position);
            }
            const opener = open.pop();
            if (PAIRS.get(opener.symbol) !== t.symbol) {
                throw new ExpressionError(ERRORS.MISMATCHED_DELIMITER, { symbol: t.symbol, position: t.position,
                    opener: opener.symbol, openerPosition: opener.position }, t.position);
            }
        }
    }
    if (open.length > 0) {
        // Se señala la apertura mas reciente que quedo sin cerrar
        const unclosed = open[open.length - 1];
        throw new ExpressionError(ERRORS.UNCLOSED_DELIMITER, { symbol: unclosed.symbol, position: unclosed.position },
            unclosed.position);
    }
}
