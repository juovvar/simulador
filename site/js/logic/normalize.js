// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Reglas de entrada por teclado: convierte lo que se escribe o se pega en los simbolos del simulador.
 *   - Los espacios se ignoran (tambien tabs y saltos de linea al pegar).
 *   - Mayusculas y minusculas son la misma variable: se pasa todo a minuscula.
 *   - Sinonimos: ! ¬ -> ~   & ^ -> ∧   | v V -> ∨   -> => -> →   <-> <=> -> ↔
 * Cualquier otro caracter se deja igual: si no es valido, el evaluador lo informa con su posicion.
 */

// Sinonimos de un solo caracter (despues de pasar a minuscula, asi que 'V' tambien es ∨)
const SINGLE = new Map([
    ['!', '~'], ['¬', '~'],
    ['&', '∧'], ['^', '∧'],
    ['|', '∨'], ['v', '∨']
]);

const WHITESPACE = /\s/u;

export function normalize(text) {
    return normalizeWithCursor(text, 0).text;
}

// Normaliza el texto y calcula donde queda el cursor: justo despues de lo que estaba antes de el.
// Si una conversion "absorbe" el cursor (p. ej. estaba entre '-' y '>'), queda despues del simbolo nuevo.
export function normalizeWithCursor(text, cursor) {
    const out = [];
    let cursorOut = null;

    // Agrega un simbolo; → se une con un '<' anterior para formar ↔ (p. ej. al escribir '<' delante de '→')
    const push = symbol => {
        if (symbol === '→' && out.at(-1) === '<') {
            pop();
            symbol = '↔';
        }
        out.push(symbol);
        if (cursorOut !== null && cursorOut > out.length) cursorOut = out.length;
    };

    // Quita el ultimo simbolo; si el cursor estaba despues de el, lo deja despues del simbolo que lo reemplace
    const pop = () => {
        out.pop();
        if (cursorOut !== null && cursorOut > out.length) cursorOut = out.length + 1;
    };

    const chars = Array.from(text);
    let index = 0; // posicion en unidades UTF-16, como selectionStart
    for (const raw of chars) {
        if (index === cursor) cursorOut = out.length;
        index += raw.length;

        if (WHITESPACE.test(raw)) continue;

        const c = raw.length === 1 && raw >= 'A' && raw <= 'Z' ? raw.toLowerCase() : raw;
        if (SINGLE.has(c)) {
            push(SINGLE.get(c));
        } else if (c === '>' && (out.at(-1) === '-' || out.at(-1) === '=')) {
            // -> y => son el condicional; con un '<' antes (<-> y <=>), el bicondicional
            pop();
            if (out.at(-1) === '<') {
                pop();
                push('↔');
            } else {
                push('→');
            }
        } else {
            push(c);
        }
    }
    if (cursorOut === null) cursorOut = out.length;

    const result = out.join('');
    // El cursor se devuelve en unidades UTF-16 (como selectionStart), por si quedo algun emoji pegado
    const cursorUnits = out.slice(0, cursorOut).join('').length;
    return { text: result, cursor: cursorUnits };
}
