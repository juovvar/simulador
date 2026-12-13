// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { generateTable } from './logic/table.js';
import { setupKeypad } from './ui/keypad.js';
import { renderTable, showWarning } from './ui/table-view.js';
import { setupTheme } from './ui/theme.js';

/**
 * Punto de entrada: conecta los elementos de la pagina con la logica. Toda la evaluacion ocurre en el navegador.
 */
const input = document.getElementById('expressionInput');
const tableContainer = document.getElementById('tableContainer');

// Los botones de simbolos agregan su simbolo al final del campo
setupKeypad(document.querySelectorAll('.btn-symbol'), symbol => {
    input.value += symbol;
});

// Accion de limpiar
document.getElementById('btnClear').addEventListener('click', () => {
    input.value = '';
    tableContainer.replaceChildren();
});

// Accion de retroceder
document.getElementById('btnBackspace').addEventListener('click', () => {
    input.value = input.value.slice(0, -1);
});

// Accion de generar la tabla
document.getElementById('btnGenerate').addEventListener('click', generate);

function generate() {
    const expr = input.value.trim();
    if (!expr) {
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
