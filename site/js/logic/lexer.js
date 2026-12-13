// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { ExpressionError } from './errors.js';
import { ALLOWED_VARIABLES_TEXT, MAX_LENGTH, fromSymbol, isVariable } from './operators.js';

/**
 * Convierte el texto en tokens y valida el alfabeto y los delimitadores.
 * Orden de validacion: vacia, longitud, caracteres (primera pasada) y delimitadores (segunda pasada).
 * Las posiciones de los mensajes cuentan desde 1 sobre el texto recibido.
 */

export const EMPTY = 'La expresión no puede estar vacía.';
export const TOO_LONG = `La expresión excede el límite máximo de ${MAX_LENGTH} caracteres.`;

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
        throw new ExpressionError(EMPTY);
    }
    if (raw.length > MAX_LENGTH) {
        throw new ExpressionError(TOO_LONG);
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
        return new ExpressionError(`Variable no permitida '${c}' en la posición ${position}. `
            + `Variables permitidas: ${ALLOWED_VARIABLES_TEXT}.`, position);
    }

    // Todos los caracteres anteriores son validos y ocupan una sola unidad, asi que el indice coincide
    // con lo que ve el usuario; codePointAt muestra completo un caracter de dos unidades (p. ej. un emoji)
    return new ExpressionError(`Carácter no permitido ${describe(raw.codePointAt(index))}`
        + ` en la posición ${position}.`, position);
}

// Caracteres visibles entre comillas; los invisibles (control, espacios Unicode) como U+XXXX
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
                throw new ExpressionError(`Delimitador '${t.symbol}' en la posición ${t.position} sin apertura.`,
                    t.position);
            }
            const opener = open.pop();
            if (PAIRS.get(opener.symbol) !== t.symbol) {
                throw new ExpressionError(`Delimitador '${t.symbol}' en la posición ${t.position}`
                    + ` no corresponde con '${opener.symbol}' de la posición ${opener.position}.`, t.position);
            }
        }
    }
    if (open.length > 0) {
        // Se señala la apertura mas reciente que quedo sin cerrar
        const unclosed = open[open.length - 1];
        throw new ExpressionError(`Delimitador '${unclosed.symbol}' en la posición ${unclosed.position} sin cerrar.`,
            unclosed.position);
    }
}
