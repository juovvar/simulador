document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('expressionInput');
    const tableContainer = document.getElementById('tableContainer');
    const btnClear = document.getElementById('btnClear');
    const btnGenerate = document.getElementById('btnGenerate');
    const btnBackspace = document.getElementById('btnBackspace');
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeIcon = document.getElementById('themeIcon');

    // Asigna eventos a los botones de simbolos del teclado
    document.querySelectorAll('.btn-symbol').forEach(button => {
        button.addEventListener('click', () => {
            const symbol = button.getAttribute('data-symbol');
            if (symbol) {
                input.value += symbol;
            }
        });
    });

    // Accion de limpiar
    btnClear.addEventListener('click', () => {
        input.value = '';
        tableContainer.replaceChildren();
    });

    // Accion de retroceder
    btnBackspace.addEventListener('click', () => {
        input.value = input.value.slice(0, -1);
    });

    // Accion de generar la tabla
    btnGenerate.addEventListener('click', generateTable);

    function generateTable() {
        const expr = input.value.trim();
        if (!expr) {
            showWarning('Por favor, ingrese una expresión proposicional.');
            return;
        }

        fetch('/api/evaluar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ expresion: expr })
        })
            .then(async response => {
                // Tolera respuestas no JSON (p. ej. de un proxy intermedio)
                const data = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(data.error || 'Error al procesar la expresión');
                }
                return data;
            })
            .then(data => renderTable(data))
            .catch(err => showWarning(err.message));
    }

    // Los mensajes se insertan como texto, nunca como HTML
    function showWarning(message) {
        const p = document.createElement('p');
        p.className = 'Txwarning';
        p.textContent = message;
        tableContainer.replaceChildren(p);
    }

    // Tabla de verdad: variables, pasos intermedios (ocultos por defecto) y resultado fijo a la derecha
    function renderTable(data) {
        const total = data.headers.length;
        const varCount = data.varCount ?? total - 1;
        const stepCount = data.stepCount ?? 0;

        // Clase de cada columna, calculada una sola vez
        const colClass = data.headers.map((_, i) => {
            if (i < varCount) return 'var';
            if (i === total - 1) return 'res';
            return i === varCount ? 'sub sub-first' : 'sub';
        });

        const wrapper = document.createElement('div');
        wrapper.className = 'tt';
        const box = document.createElement('div');
        box.className = 'tt-box';
        const table = document.createElement('table');

        // Encabezado: la celda de indice aloja el interruptor de pasos intermedios
        const headRow = table.createTHead().insertRow();
        const idxTh = document.createElement('th');
        idxTh.className = 'idx';
        idxTh.scope = 'col';
        if (stepCount > 0) {
            idxTh.appendChild(createStepsToggle(wrapper));
        }
        headRow.appendChild(idxTh);

        data.headers.forEach((header, i) => {
            const th = document.createElement('th');
            th.className = colClass[i];
            th.scope = 'col';
            th.textContent = header;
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
        tableContainer.replaceChildren(wrapper);
    }

    // Interruptor discreto: muestra u oculta las subexpresiones (apagado por defecto)
    function createStepsToggle(wrapper) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tt-steps';
        btn.title = 'Pasos intermedios';
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', 'Mostrar pasos intermedios');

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

    // Logica del modo claro/oscuro
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeIcon.textContent = '🔌';
    } else {
        themeIcon.textContent = '💡';
    }

    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        themeIcon.textContent = isDarkMode ? '🔌' : '💡';
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    });
});