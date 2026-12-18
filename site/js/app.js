// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { formatError, pageMessages } from './i18n/index.js';
import { classify } from './logic/classify.js';
import { toCsv, toLatex, toTsv } from './logic/export.js';
import { generateTable } from './logic/table.js';
import { showClassification } from './ui/classification-view.js';
import { setupExamples } from './ui/examples.js';
import { setupExpressionInput } from './ui/expression-input.js';
import { clearInputError, showInputError } from './ui/input-error.js';
import { setupKeypad } from './ui/keypad.js';
import { reveal } from './ui/reveal.js';
import { showResultActions } from './ui/result-actions.js';
import { buildShareUrl, readSharedExpression } from './ui/share-link.js';
import { renderTable } from './ui/table-view.js';
import { setupTheme } from './ui/theme.js';

/**
 * Punto de entrada: conecta los elementos de la pagina con la logica. Toda la evaluacion ocurre en el navegador.
 */
// Textos del idioma de la pagina (<html lang>): la misma logica sirve a /simulador/ y a /simulador/en/
const messages = pageMessages();
const input = document.getElementById('expressionInput');
const errorMessage = document.getElementById('expressionError');
const tableContainer = document.getElementById('tableContainer');

// El campo ya muestra el texto normalizado, asi que las posiciones de los errores coinciden con lo que se ve
const field = setupExpressionInput(input, { onSubmit: generate, onChange: handleChange });

// Al editar el campo desaparece el error; si queda vacio, tambien la tabla
function handleChange(value) {
    clearInputError(input, errorMessage);
    if (value === '') tableContainer.replaceChildren();
}

// Los botones de simbolos insertan en la posicion del cursor
setupKeypad(document.querySelectorAll('.btn-symbol'), field.insert);

// Accion de limpiar: el campo queda vacio, asi que se quitan el error y la tabla
document.getElementById('btnClear').addEventListener('click', field.clear);

// Accion de retroceder: borra el caracter antes del cursor
document.getElementById('btnBackspace').addEventListener('click', field.backspace);

// Accion de generar la tabla
const generateButton = document.getElementById('btnGenerate');
generateButton.addEventListener('click', generate);

// Aviso de espera: con NOTICE_MIN_VARIABLES variables o mas (512 o 1.024 filas) dibujar la tabla tarda; el aviso
// se muestra y se pinta antes de construirla, con «Generar tabla» deshabilitado hasta que termina
const NOTICE_MIN_VARIABLES = 9;
const generateStatus = document.getElementById('generateStatus');
let busy = null;      // expresion que se esta dibujando, o null
let pending = false;  // llego otra expresion mientras tanto: se genera al terminar

// Espera a que el navegador pinte un cuadro (el aviso queda a la vista antes del trabajo pesado)
const nextPaint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

// Con error no se muestra ninguna tabla. Devuelve una promesa que se cumple cuando la tabla ya esta dibujada
async function generate() {
    const expr = input.value;
    if (busy !== null) {
        if (expr !== busy) pending = true;
        return;
    }
    if (!expr.trim()) {
        showError(messages.emptyInput);
        return;
    }
    let table;
    try {
        table = generateTable(expr);
    } catch (err) {
        showError(formatError(err, messages));
        return;
    }
    clearInputError(input, errorMessage);
    if (table.varCount < NOTICE_MIN_VARIABLES) {
        drawTable(table);
        return;
    }
    busy = expr;
    const hadFocus = document.activeElement === generateButton;
    generateButton.disabled = true;
    tableContainer.replaceChildren();
    generateStatus.textContent = messages.generating;
    await nextPaint();
    try {
        drawTable(table);
    } finally {
        generateStatus.textContent = '';
        generateButton.disabled = false;
        if (hadFocus) generateButton.focus();
        busy = null;
    }
    if (pending) {
        pending = false;
        await generate();
    }
}

// Tabla, clasificacion y acciones de una tabla ya calculada
function drawTable(table) {
    const view = renderTable(tableContainer, table, messages);
    showClassification(tableContainer, classify(table), messages);
    // El enlace lleva la expresion de la tabla generada (ya normalizada), aunque despues se edite el campo.
    // Las exportaciones usan las columnas visibles en el momento del clic y las letras del idioma
    const expression = table.headers[table.headers.length - 1];
    const options = () => ({
        showSteps: view.isShowingSteps(),
        trueLetter: messages.trueLetter,
        falseLetter: messages.falseLetter,
        separator: messages.export.csvSeparator,
    });
    showResultActions(tableContainer, messages.actions, {
        getShareUrl: () => buildShareUrl(window.location, expression),
        getTsv: () => toTsv(table, options()),
        getCsv: () => toCsv(table, options()),
        getLatex: () => toLatex(table, options()),
        fileName: messages.export.fileName,
    });
}

// Ejemplos de la seccion explicativa: cargan la expresion, generan la tabla y suben hasta el campo;
// si asi la pildora de clasificacion no cabe entera, bajan lo justo para verla con 16 px de margen
setupExamples(document.querySelectorAll('.example-chip'), async expr => {
    field.setValue(expr);
    await generate();
    reveal(input, tableContainer.querySelector('.tt-class'), 16);
});

function showError(message) {
    tableContainer.replaceChildren();
    showInputError(input, errorMessage, message);
}

// Enlace compartido (#expr=...): al abrir la pagina y si el fragmento cambia con la pagina abierta, carga la expresion
// en el campo y genera la tabla (si es invalida, se ve el error de siempre). La direccion no cambia al escribir
function loadSharedExpression() {
    const expr = readSharedExpression(window.location.hash);
    if (expr === null) return;
    field.setValue(expr);
    generate();
}
window.addEventListener('hashchange', loadSharedExpression);
loadSharedExpression();

setupTheme(document.getElementById('themeToggleBtn'), document.getElementById('themeIcon'));
