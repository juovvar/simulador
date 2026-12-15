// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { CONTINGENCY, CONTRADICTION, TAUTOLOGY } from '../logic/classify.js';

/**
 * Pildora con la clasificacion, centrada debajo de la tarjeta de la tabla (fuera de su area desplazable).
 * role="status" hace que los lectores de pantalla la anuncien al aparecer.
 */

const LABELS = {
    [TAUTOLOGY]: 'Tautología',
    [CONTRADICTION]: 'Contradicción',
    [CONTINGENCY]: 'Contingencia',
};

export function showClassification(container, kind) {
    const pill = document.createElement('p');
    pill.className = 'tt-class';
    pill.setAttribute('role', 'status');
    pill.dataset.kind = kind;
    pill.textContent = LABELS[kind];
    container.appendChild(pill);
}
