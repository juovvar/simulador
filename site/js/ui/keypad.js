// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Teclado de botones: cada boton entrega su simbolo (data-symbol) a quien lo inserta en el campo.
 */
export function setupKeypad(buttons, insert) {
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const symbol = button.getAttribute('data-symbol');
            if (symbol) {
                insert(symbol);
            }
        });
    });
}
