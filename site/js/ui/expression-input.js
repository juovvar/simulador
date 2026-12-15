// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { normalizeWithCursor } from '../logic/normalize.js';

/**
 * Campo de la expresion: se puede escribir y pegar, y lo escrito se convierte a los simbolos
 * del simulador mientras se escribe, conservando la posicion del cursor.
 * Devuelve las acciones que usan los botones: insertar en el cursor, retroceder, limpiar y reemplazar el texto.
 * onChange(valor) se llama cada vez que el contenido cambia (escribir, pegar, botones o limpiar).
 */
export function setupExpressionInput(input, { onSubmit, onChange = () => {} }) {

    // En pantallas tactiles no se enfoca el campo al usar los botones, para no abrir el teclado del celular
    const focusAfterButton = window.matchMedia('(pointer: fine)').matches;

    // Reemplaza el contenido normalizado y coloca el cursor (solo si algo cambio)
    function apply(value, cursor) {
        const result = normalizeWithCursor(value, cursor);
        if (result.text !== input.value) {
            input.value = result.text;
        }
        input.setSelectionRange(result.cursor, result.cursor);
        onChange(input.value);
    }

    // Escribir y pegar: durante la composicion de un caracter (IME, acentos) se espera a que termine
    input.addEventListener('input', event => {
        if (event.isComposing) return;
        const result = normalizeWithCursor(input.value, input.selectionStart ?? input.value.length);
        if (result.text !== input.value) {
            input.value = result.text;
            input.setSelectionRange(result.cursor, result.cursor);
        }
        onChange(input.value);
    });
    input.addEventListener('compositionend', () => {
        apply(input.value, input.selectionStart ?? input.value.length);
    });

    // Enter genera la tabla
    input.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.isComposing) {
            event.preventDefault();
            onSubmit();
        }
    });

    // Inserta el simbolo en el cursor (o reemplaza lo seleccionado)
    function insert(symbol) {
        const { value } = input;
        const start = input.selectionStart ?? value.length;
        const end = input.selectionEnd ?? start;
        apply(value.slice(0, start) + symbol + value.slice(end), start + symbol.length);
        if (focusAfterButton) input.focus();
    }

    // Borra lo seleccionado o el caracter antes del cursor
    function backspace() {
        const { value } = input;
        let start = input.selectionStart ?? value.length;
        const end = input.selectionEnd ?? start;
        if (start === end) {
            if (start === 0) return;
            // Un caracter de dos unidades (p. ej. un emoji pegado) se borra completo
            const low = value.charCodeAt(start - 1);
            start -= (low >= 0xDC00 && low <= 0xDFFF && start > 1) ? 2 : 1;
        }
        apply(value.slice(0, start) + value.slice(end), start);
        if (focusAfterButton) input.focus();
    }

    function clear() {
        input.value = '';
        onChange('');
    }

    // Reemplaza todo el texto (p. ej. con un ejemplo), normalizado y con el cursor al final; no enfoca el campo
    function setValue(text) {
        const result = normalizeWithCursor(text, text.length);
        input.value = result.text;
        onChange(input.value);
    }

    return { insert, backspace, clear, setValue };
}
