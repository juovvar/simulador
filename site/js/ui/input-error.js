// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Mensaje de error debajo del campo: marca el campo como invalido (borde rojo y aria-invalid)
 * y lo asocia al mensaje con aria-describedby, para que los lectores de pantalla lo lean.
 */

// El mensaje se inserta como texto, nunca como HTML
export function showInputError(input, messageEl, message) {
    messageEl.textContent = message;
    messageEl.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', messageEl.id);
}

// Quita el mensaje y el estado de error (no hace nada si no habia error)
export function clearInputError(input, messageEl) {
    if (messageEl.hidden) return;
    messageEl.hidden = true;
    messageEl.textContent = '';
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
}
