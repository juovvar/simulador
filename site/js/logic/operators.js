// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Fuente unica de los conectivos (simbolo, precedencia, asociatividad, aridad y semantica)
 * y de las reglas del alfabeto y los limites. Mayor precedencia = se aplica antes.
 */

// Limite de longitud de la expresion, medido sobre el texto ya normalizado
export const MAX_LENGTH = 50;

// Maximo de variables distintas: 8 variables = 256 filas
export const MAX_VARIABLES = 8;

// Texto con las variables aceptadas, para los mensajes de error
export const ALLOWED_VARIABLES_TEXT = 'a–z excepto v';

export const LEFT = 'left';
export const RIGHT = 'right';

const operator = (name, symbol, precedence, associativity, unary) =>
    Object.freeze({ name, symbol, precedence, associativity, unary });

export const NOT = operator('NOT', '~', 6, RIGHT, true);
export const AND = operator('AND', '∧', 5, LEFT, false);
export const OR = operator('OR', '∨', 4, LEFT, false);
export const XOR = operator('XOR', 'Δ', 3, LEFT, false);
// A la derecha, como es habitual en logica: p→q→r = p→(q→r)
export const IMPLIES = operator('IMPLIES', '→', 2, RIGHT, false);
export const IFF = operator('IFF', '↔', 1, LEFT, false);

export const OPERATORS = Object.freeze([NOT, AND, OR, XOR, IMPLIES, IFF]);

// Semantica de los conectivos binarios; la negacion la evalua el nodo 'not' del arbol
export function apply(op, left, right) {
    switch (op) {
        case AND: return left && right;
        case OR: return left || right;
        case XOR: return left !== right;
        case IMPLIES: return !left || right;
        case IFF: return left === right;
        case NOT: throw new TypeError('~ es unario: se evalúa con el nodo not');
        default: throw new TypeError('Operador desconocido: ' + op?.symbol);
    }
}

// Conectivo del simbolo, o null si no es un conectivo
export function fromSymbol(c) {
    return OPERATORS.find(op => op.symbol === c) ?? null;
}

// Variables: una letra minuscula de la a a la z, excepto la v (se reserva para ∨)
export function isVariable(c) {
    return typeof c === 'string' && c.length === 1 && c >= 'a' && c <= 'z' && c !== 'v';
}
