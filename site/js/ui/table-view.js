// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { TRUE_VALUE } from '../logic/table.js';

/**
 * Dibuja la tabla de verdad en el contenedor de resultados (los errores van debajo del campo: input-error.js).
 * Los textos (letras de los valores y el interruptor) salen del catalogo del idioma de la pagina (i18n/).
 */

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

// Tabla de verdad: variables, pasos intermedios y resultado (una columna normal). messages: catalogo del idioma.
// Devuelve { isShowingSteps() }: si los pasos estan a la vista (las exportaciones usan las columnas visibles)
export function renderTable(container, data, messages) {
    const total = data.headers.length;
    const varCount = data.varCount ?? total - 1;
    const stepCount = data.stepCount ?? 0;

    // Clase de cada columna, calculada una sola vez. grp: primera columna de un grupo (variables, pasos, resultado),
    // con el separador grueso a su izquierda; con los pasos ocultos, el resultado sigue separado de las variables
    const colClass = data.headers.map((_, i) => {
        if (i === total - 1) return 'res grp';
        if (i < varCount) return i === 0 ? 'var grp' : 'var';
        return i === varCount ? 'sub sub-first grp' : 'sub';
    });

    // Los pasos intermedios se ven por defecto
    const state = { showSteps: true };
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
        corner.appendChild(createStepsToggle(wrapper, messages.steps, on => { state.showSteps = on; }));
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
            // Clases V / F: nombres internos del estilo (colores), iguales en todo idioma; la letra es la del idioma
            const isTrue = val === TRUE_VALUE;
            const cls = isTrue ? 'V' : 'F';
            const letter = isTrue ? messages.trueLetter : messages.falseLetter;
            if (i === total - 1) {
                td.className = colClass[i];
                const pill = document.createElement('span');
                pill.className = 'pill ' + cls;
                pill.textContent = letter;
                td.appendChild(pill);
            } else {
                td.className = colClass[i] + ' ' + cls;
                td.textContent = letter;
            }
        });
    });

    box.appendChild(table);
    wrapper.appendChild(box);
    // Las filas que se ven bajo la barra vertical son un fondo fijo de la tarjeta (style.css, .tt-box): se corren
    // con el desplazamiento vertical para seguir alineadas con las de la tabla
    box.addEventListener('scroll', () => box.style.setProperty('--sy', `${box.scrollTop}px`), { passive: true });
    container.replaceChildren(wrapper);
    return { isShowingSteps: () => state.showSteps };
}

// Interruptor discreto, sin texto: muestra u oculta las subexpresiones (encendido por defecto)
function createStepsToggle(wrapper, text, onChange) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tt-steps';
    btn.title = text.title;
    btn.setAttribute('aria-pressed', 'true');
    btn.setAttribute('aria-label', text.hide);

    const sw = document.createElement('span');
    sw.className = 'tt-sw';
    sw.setAttribute('aria-hidden', 'true');
    btn.appendChild(sw);

    btn.addEventListener('click', () => {
        const on = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(on));
        btn.setAttribute('aria-label', on ? text.hide : text.show);
        wrapper.classList.toggle('show-steps', on);
        onChange(on);
    });
    return btn;
}
