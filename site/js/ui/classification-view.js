// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Pildora con la clasificacion, centrada debajo de la tarjeta de la tabla (fuera de su area desplazable).
 * role="status" hace que los lectores de pantalla la anuncien al aparecer.
 * El texto sale del catalogo del idioma (messages.classification); data-kind conserva el codigo de classify.js.
 */
export function showClassification(container, kind, messages) {
    const pill = document.createElement('p');
    pill.className = 'tt-class';
    pill.setAttribute('role', 'status');
    pill.dataset.kind = kind;
    pill.textContent = messages.classification[kind];
    container.appendChild(pill);
}
