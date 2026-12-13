// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { generateTable } from './logic/table.js';
import { setupExpressionInput } from './ui/expression-input.js';
import { setupKeypad } from './ui/keypad.js';
import { renderTable, showWarning } from './ui/table-view.js';
import { setupTheme } from './ui/theme.js';

/**
 * Punto de entrada: conecta los elementos de la pagina con la logica. Toda la evaluacion ocurre en el navegador.
 */
const input = document.getElementById('expressionInput');
const tableContainer = document.getElementById('tableContainer');

// El campo ya muestra el texto normalizado, asi que las posiciones de los errores coinciden con lo que se ve
const field = setupExpressionInput(input, { onSubmit: generate });

// Los botones de simbolos insertan en la posicion del cursor
setupKeypad(document.querySelectorAll('.btn-symbol'), field.insert);

// Accion de limpiar
document.getElementById('btnClear').addEventListener('click', () => {
    field.clear();
    tableContainer.replaceChildren();
});

// Accion de retroceder: borra el caracter antes del cursor
document.getElementById('btnBackspace').addEventListener('click', field.backspace);

// Accion de generar la tabla
document.getElementById('btnGenerate').addEventListener('click', generate);

function generate() {
    const expr = input.value;
    if (!expr.trim()) {
        showWarning(tableContainer, 'Por favor, ingrese una expresión proposicional.');
        return;
    }
    try {
        renderTable(tableContainer, generateTable(expr));
    } catch (err) {
        showWarning(tableContainer, err.message);
    }
}

setupTheme(document.getElementById('themeToggleBtn'), document.getElementById('themeIcon'));
