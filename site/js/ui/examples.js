// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Ejemplos de la seccion explicativa: cada boton entrega su expresion (data-expr) a quien la carga.
 */
export function setupExamples(buttons, onPick) {
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const expr = button.getAttribute('data-expr');
            if (expr) {
                onPick(expr);
            }
        });
    });
}
