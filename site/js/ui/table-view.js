// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Dibuja la tabla de verdad y los mensajes en el contenedor de resultados.
 */

// Los mensajes se insertan como texto, nunca como HTML
export function showWarning(container, message) {
    const p = document.createElement('p');
    p.className = 'Txwarning';
    p.textContent = message;
    container.replaceChildren(p);
}

// Conectivos binarios: llevan un espacio a cada lado, como en los pasos intermedios
const BINARY = /\s*([∧∨→↔Δ])\s*/g;
const NBSP = ' ';
// Union de ancho cero (word joiner): impide el corte sin agregar espacio visible
const JOIN = '⁠';

// Texto de un encabezado: espacios alrededor de los conectivos binarios y cortes de linea solo despues de un conectivo.
// El espacio antes del conectivo no se parte; "(", "[", "{" y "~" quedan pegados a lo que sigue y ")", "]", "}" a lo que precede.
export function formatHeader(text) {
    return text
        .replace(BINARY, ' $1 ')
        .trim()
        .replace(/ ([∧∨→↔Δ]) /g, `${NBSP}$1 `)
        .replace(/([([{~])(?=[^\s ])/g, `$1${JOIN}`)
        .replace(/(?<=[^\s ])([)\]}])/g, `${JOIN}$1`);
}

// Tabla de verdad: variables, pasos intermedios y resultado fijo a la derecha
export function renderTable(container, data) {
    const total = data.headers.length;
    const varCount = data.varCount ?? total - 1;
    const stepCount = data.stepCount ?? 0;

    // Clase de cada columna, calculada una sola vez
    const colClass = data.headers.map((_, i) => {
        if (i < varCount) return 'var';
        if (i === total - 1) return 'res';
        return i === varCount ? 'sub sub-first' : 'sub';
    });

    // Los pasos intermedios se ven por defecto
    const wrapper = document.createElement('div');
    wrapper.className = 'tt show-steps';
    const box = document.createElement('div');
    box.className = 'tt-box';
    const table = document.createElement('table');

    // Encabezado: la celda de indice aloja el interruptor de pasos intermedios,
    // con espacio para un segundo control pequeño en el futuro
    const headRow = table.createTHead().insertRow();
    const idxTh = document.createElement('th');
    idxTh.className = 'idx';
    idxTh.scope = 'col';
    const corner = document.createElement('div');
    corner.className = 'tt-corner';
    if (stepCount > 0) {
        corner.appendChild(createStepsToggle(wrapper));
    }
    idxTh.appendChild(corner);
    headRow.appendChild(idxTh);

    data.headers.forEach((header, i) => {
        const th = document.createElement('th');
        th.className = colClass[i];
        th.scope = 'col';
        th.textContent = formatHeader(header);
        headRow.appendChild(th);
    });

    // Filas: se construyen fuera del DOM y se insertan de una sola vez
    const tbody = table.createTBody();
    data.rows.forEach((row, ri) => {
        const tr = tbody.insertRow();
        const idx = tr.insertCell();
        idx.className = 'idx';
        idx.textContent = ri + 1;

        row.forEach((val, i) => {
            const td = tr.insertCell();
            const v = val === 'V' ? 'V' : 'F';
            if (colClass[i] === 'res') {
                td.className = 'res';
                const pill = document.createElement('span');
                pill.className = 'pill ' + v;
                pill.textContent = v;
                td.appendChild(pill);
            } else {
                td.className = colClass[i] + ' ' + v;
                td.textContent = v;
            }
        });
    });

    box.appendChild(table);
    wrapper.appendChild(box);
    container.replaceChildren(wrapper);
}

// Interruptor discreto, sin texto: muestra u oculta las subexpresiones (encendido por defecto)
function createStepsToggle(wrapper) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tt-steps';
    btn.title = 'Pasos intermedios';
    btn.setAttribute('aria-pressed', 'true');
    btn.setAttribute('aria-label', 'Ocultar pasos intermedios');

    const sw = document.createElement('span');
    sw.className = 'tt-sw';
    sw.setAttribute('aria-hidden', 'true');
    btn.appendChild(sw);

    btn.addEventListener('click', () => {
        const on = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(on));
        btn.setAttribute('aria-label', on ? 'Ocultar pasos intermedios' : 'Mostrar pasos intermedios');
        wrapper.classList.toggle('show-steps', on);
    });
    return btn;
}
