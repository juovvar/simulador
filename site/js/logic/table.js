// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { ERRORS, ExpressionError } from './errors.js';
import { VARIABLE, tokenize } from './lexer.js';
import { MAX_VARIABLES } from './operators.js';
import { evaluate, label, parse } from './parser.js';

/**
 * Calcula la tabla de verdad de una expresion. No sabe nada de la interfaz.
 * Salida: { varCount, stepCount, headers: [variables..., pasos..., expresion], rows: [['V','F',...], ...] }
 * Las filas empiezan con todas las variables en V y terminan con todas en F.
 */

export function generateTable(rawExpression, maxVariables = MAX_VARIABLES) {
    // Validacion del alfabeto, longitud y delimitadores
    const tokens = tokenize(rawExpression);

    // Variables distintas en orden alfabetico (columnas de la tabla)
    const vars = distinctVariables(tokens);
    if (vars.length === 0) {
        throw new ExpressionError(ERRORS.NO_VARIABLES);
    }

    // Control de consumo de memoria (2^n filas)
    if (vars.length > maxVariables) {
        throw new ExpressionError(ERRORS.TOO_MANY_VARIABLES, { count: vars.length, max: maxVariables });
    }

    const root = parse(tokens);

    // Pasos intermedios: subexpresiones sin duplicados, en orden de evaluacion (sin variables ni la raiz)
    const steps = intermediateSteps(root);

    const numRows = 1 << vars.length;
    const rows = [];
    const assignment = new Map();
    for (let i = 0; i < numRows; i++) {
        // La variable de la izquierda cambia mas despacio; el bit 0 significa V (la tabla empieza en V)
        const row = [];
        vars.forEach((name, j) => {
            const shift = vars.length - 1 - j;
            const value = ((i >> shift) & 1) === 0;
            assignment.set(name, value);
            row.push(truth(value));
        });
        for (const step of steps) {
            row.push(truth(evaluate(step, assignment)));
        }
        row.push(truth(evaluate(root, assignment)));
        rows.push(Object.freeze(row));
    }

    return Object.freeze({
        varCount: vars.length,
        stepCount: steps.length,
        headers: Object.freeze([...vars, ...steps.map(label), rawExpression]),
        rows: Object.freeze(rows)
    });
}

// Representacion de los valores en las filas: unica fuente, la usan classify.js y la interfaz. Son valores internos:
// cada idioma muestra su propia letra (V/F, T/F) a partir de ellos (site/js/i18n/)
export const TRUE_VALUE = 'V';
export const FALSE_VALUE = 'F';

export function truth(value) {
    return value ? TRUE_VALUE : FALSE_VALUE;
}

function distinctVariables(tokens) {
    const vars = new Set(tokens.filter(t => t.kind === VARIABLE).map(t => t.symbol));
    return [...vars].sort();
}

// Recorrido en post-orden (hijos antes que el padre): el mismo orden en que se evalua la expresion.
// Se identifica cada subexpresion por su texto, que es unico para cada forma del arbol.
export function intermediateSteps(root) {
    const steps = new Map();
    collect(root, steps);
    steps.delete(label(root));
    return [...steps.values()];
}

function collect(expr, steps) {
    switch (expr.type) {
        case 'var':
            // Las variables ya tienen su propia columna
            return;
        case 'not':
            collect(expr.operand, steps);
            break;
        case 'binary':
            collect(expr.left, steps);
            collect(expr.right, steps);
            break;
    }
    const key = label(expr);
    if (!steps.has(key)) steps.set(key, expr);
}
