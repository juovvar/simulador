// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { ExpressionError } from './errors.js';
import { CLOSE, OPEN, OPERATOR, VARIABLE } from './lexer.js';
import { LEFT, NOT, apply } from './operators.js';

/**
 * Arbol sintactico (AST) y algoritmo shunting-yard que lo construye directamente.
 * Nodos: { type: 'var', name }, { type: 'not', operand }, { type: 'binary', operator, left, right }.
 * Gramatica infija: tras un operador o '(' se espera operando; tras un operando, operador binario o ')'.
 */

// Defensivo: el lexer ya valida los delimitadores, asi que con su salida esto no deberia ocurrir
const UNBALANCED = 'Delimitadores desbalanceados.';

export function variable(name) {
    return { type: 'var', name };
}

export function not(operand) {
    if (!operand) throw new TypeError('operand');
    return { type: 'not', operand };
}

export function binary(operator, left, right) {
    if (!operator || !left || !right) throw new TypeError('operator, left y right son obligatorios');
    if (operator.unary) {
        throw new TypeError('Operador unario en un nodo binario: ' + operator.symbol);
    }
    return { type: 'binary', operator, left, right };
}

// Valor de verdad del nodo para una asignacion de variables (Map: letra -> boolean)
export function evaluate(expr, values) {
    switch (expr.type) {
        case 'var': {
            const value = values.get(expr.name);
            if (value === undefined) {
                throw new ExpressionError(`La variable '${expr.name}' no tiene un valor asignado.`);
            }
            return value;
        }
        case 'not':
            return !evaluate(expr.operand, values);
        case 'binary':
            return apply(expr.operator, evaluate(expr.left, values), evaluate(expr.right, values));
    }
}

// Texto del nodo para el encabezado de la tabla: "~x", "a op b"; los hijos binarios van entre parentesis.
// Dos arboles con la misma forma tienen el mismo texto, asi que sirve para quitar pasos duplicados.
export function label(expr) {
    switch (expr.type) {
        case 'var': return expr.name;
        case 'not': return NOT.symbol + wrap(expr.operand);
        case 'binary': return `${wrap(expr.left)} ${expr.operator.symbol} ${wrap(expr.right)}`;
    }
}

function wrap(expr) {
    return expr.type === 'binary' ? `(${label(expr)})` : label(expr);
}

export function parse(tokens) {
    const operands = [];
    const operators = [];
    let expectOperand = true;

    for (const t of tokens) {
        const isOperandStart = t.kind === VARIABLE
            || t.kind === OPEN
            || (t.kind === OPERATOR && t.operator.unary);
        if (expectOperand !== isOperandStart) {
            throw new ExpressionError(expectOperand
                ? `Falta un operando antes de '${t.symbol}' en la posición ${t.position}.`
                : `Falta un conectivo antes de '${t.symbol}' en la posición ${t.position}.`,
                t.position);
        }

        switch (t.kind) {
            case VARIABLE:
                operands.push(variable(t.symbol));
                expectOperand = false;
                break;
            case OPEN:
                operators.push(t);
                break;
            case CLOSE:
                while (operators.length > 0 && top(operators).kind !== OPEN) {
                    reduce(operators.pop(), operands);
                }
                if (operators.length === 0) {
                    throw new ExpressionError(UNBALANCED, t.position);
                }
                operators.pop();
                break;
            case OPERATOR:
                while (operators.length > 0 && top(operators).kind === OPERATOR
                        && popsBefore(top(operators).operator, t.operator)) {
                    reduce(operators.pop(), operands);
                }
                operators.push(t);
                // ~ es prefijo y sigue esperando operando; los binarios exigen uno nuevo
                expectOperand = true;
                break;
        }
    }

    if (expectOperand) {
        if (tokens.length === 0) {
            throw new ExpressionError('La expresión termina sin operando.');
        }
        const last = tokens[tokens.length - 1];
        throw new ExpressionError(`La expresión termina sin operando después de '${last.symbol}'`
            + ` en la posición ${last.position}.`, last.position);
    }

    while (operators.length > 0) {
        const t = operators.pop();
        if (t.kind === OPEN) {
            throw new ExpressionError(UNBALANCED, t.position);
        }
        reduce(t, operands);
    }

    if (operands.length !== 1) {
        throw new ExpressionError('Expresión mal formada.');
    }
    return operands.pop();
}

function top(stack) {
    return stack[stack.length - 1];
}

// El operador de la pila se aplica antes si tiene mas precedencia, o la misma y 'op' asocia a la izquierda
function popsBefore(stacked, op) {
    return stacked.precedence > op.precedence
        || (stacked.precedence === op.precedence && op.associativity === LEFT);
}

// Saca los operandos del operador y apila el nodo resultante
function reduce(operatorToken, operands) {
    const op = operatorToken.operator;
    if (op.unary) {
        operands.push(not(popOperand(operands, operatorToken)));
    } else {
        const right = popOperand(operands, operatorToken);
        const left = popOperand(operands, operatorToken);
        operands.push(binary(op, left, right));
    }
}

function popOperand(operands, operatorToken) {
    if (operands.length === 0) {
        throw new ExpressionError('Expresión mal formada.', operatorToken.position);
    }
    return operands.pop();
}
