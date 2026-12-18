// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Acciones de la tabla generada (variante 5-A del mockup 3.3.0): una fila de botones debajo de la pildora de
 * clasificacion («Copiar enlace», «Copiar tabla», «CSV» y «LaTeX», que abre un menu para copiar o descargar el .tex)
 * y, debajo, una confirmacion especifica ("Tabla copiada"...) que dura unos 2 s. El renglon de la confirmacion existe
 * desde que aparecen los botones (nada salta) y se anuncia con aria-live="polite".
 * Los botones no cambian de texto ni de tamaño. En el celular algunas etiquetas se acortan; el nombre completo
 * queda en aria-label.
 */

// Tiempo que se ve la confirmacion
export const CONFIRM_MS = 2000;

const SVG_NS = 'http://www.w3.org/2000/svg';
// Trazos de los iconos (24 × 24, stroke = currentColor)
const COPY = [
    ['rect', { x: 9, y: 9, width: 12, height: 12, rx: 2 }],
    ['path', { d: 'M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1' }],
];
const DOWNLOAD = [['path', { d: 'M12 3v12' }], ['path', { d: 'M7 10l5 5 5-5' }], ['path', { d: 'M5 21h14' }]];
const ICONS = {
    link: [['path', { d: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7' }],
        ['path', { d: 'M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7' }]],
    copy: COPY,
    download: DOWNLOAD,
    tex: [['path', { d: 'M4 7V5h10v2' }], ['path', { d: 'M9 5v14' }], ['path', { d: 'M7 19h4' }],
        ['path', { d: 'M14 12l6 7' }], ['path', { d: 'M20 12l-6 7' }]],
    chevron: [['path', { d: 'M6 9l6 6 6-6' }]],
    check: [['path', { d: 'M20 6 9 17l-5-5' }]],
};

function icon(name) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    for (const [key, value] of Object.entries({
        viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false',
    })) svg.setAttribute(key, value);
    for (const [tag, attrs] of ICONS[name]) {
        const shape = document.createElementNS(SVG_NS, tag);
        for (const [key, value] of Object.entries(attrs)) shape.setAttribute(key, String(value));
        svg.appendChild(shape);
    }
    return svg;
}

function span(className, text) {
    const el = document.createElement('span');
    el.className = className;
    el.textContent = text;
    return el;
}

// Boton con icono y etiqueta larga / corta. text: { label (nombre accesible), long, short }
function actionButton(name, iconName, text) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tt-action';
    btn.dataset.action = name;
    btn.setAttribute('aria-label', text.label);
    btn.append(icon(iconName), span('tt-action-long', text.long), span('tt-action-short', text.short));
    return btn;
}

// Copia texto al portapapeles; si la API no esta disponible o la rechaza, con una seleccion temporal
export async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
        document.body.appendChild(area);
        area.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch { ok = false; }
        area.remove();
        return ok;
    }
}

// Descarga un texto como archivo (Blob + enlace con download)
export function downloadText(text, fileName, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Se libera despues: algunos navegadores leen el Blob cuando ya termino el clic
    setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// Agrega las acciones al contenedor de resultados. text: messages.actions del catalogo; handlers:
// { getShareUrl(), getTsv(), getCsv(), getLatex(), fileName } (los textos salen de la tabla y columnas visibles)
export function showResultActions(container, text, handlers) {
    const actions = document.createElement('div');
    actions.className = 'tt-actions';
    actions.setAttribute('role', 'group');
    actions.setAttribute('aria-label', text.group);

    const status = document.createElement('p');
    status.className = 'tt-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    let timer = 0;
    function show(message, ok) {
        clearTimeout(timer);
        status.replaceChildren(...(ok ? [icon('check')] : []), span('', message));
        status.classList.toggle('is-error', !ok);
        timer = setTimeout(() => status.replaceChildren(), CONFIRM_MS);
    }
    async function copyAndConfirm(value, done) {
        const ok = await copyText(value);
        show(ok ? done : text.copyFailed, ok);
    }

    const link = actionButton('link', 'link', text.copyLink);
    link.addEventListener('click', () => copyAndConfirm(handlers.getShareUrl(), text.linkCopied));

    const table = actionButton('table', 'copy', text.copyTable);
    table.addEventListener('click', () => copyAndConfirm(handlers.getTsv(), text.tableCopied));

    const csv = actionButton('csv', 'download', text.csv);
    csv.addEventListener('click', () => {
        downloadText(handlers.getCsv(), `${handlers.fileName}.csv`, 'text/csv;charset=utf-8');
        show(text.csvDownloaded, true);
    });

    // LaTeX: boton de menu (patron "menu button" de ARIA)
    const latex = actionButton('latex', 'tex', text.latex);
    latex.append(icon('chevron'));
    latex.setAttribute('aria-haspopup', 'menu');
    latex.setAttribute('aria-expanded', 'false');
    const menu = document.createElement('div');
    menu.className = 'tt-menu';
    menu.id = 'tt-latex-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', text.latex.label);
    menu.hidden = true;
    latex.setAttribute('aria-controls', menu.id);

    function menuItem(name, iconName, label, hint) {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'tt-menu-item';
        item.dataset.action = name;
        item.setAttribute('role', 'menuitem');
        item.tabIndex = -1;
        item.append(icon(iconName), span('', label));
        if (hint) item.append(span('tt-menu-hint', hint));
        menu.appendChild(item);
        return item;
    }
    const latexCopy = menuItem('latex-copy', 'copy', text.latexCopy);
    const latexDownload = menuItem('latex-download', 'download', text.latexDownload, '.tex');
    const items = [latexCopy, latexDownload];

    function openMenu(focusIndex = 0) {
        menu.hidden = false;
        latex.setAttribute('aria-expanded', 'true');
        items[focusIndex].focus();
        document.addEventListener('pointerdown', onOutside, true);
    }
    function closeMenu(returnFocus) {
        if (menu.hidden) return;
        menu.hidden = true;
        latex.setAttribute('aria-expanded', 'false');
        document.removeEventListener('pointerdown', onOutside, true);
        if (returnFocus) latex.focus();
    }
    function onOutside(event) {
        if (!menu.contains(event.target) && !latex.contains(event.target)) closeMenu(false);
    }

    latex.addEventListener('click', () => (menu.hidden ? openMenu(0) : closeMenu(true)));
    latex.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            openMenu(event.key === 'ArrowDown' ? 0 : items.length - 1);
        }
    });
    menu.addEventListener('keydown', event => {
        const index = items.indexOf(document.activeElement);
        const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (move) {
            event.preventDefault();
            items[(index + move + items.length) % items.length].focus();
        } else if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            items[event.key === 'Home' ? 0 : items.length - 1].focus();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            closeMenu(true);
        } else if (event.key === 'Tab') {
            closeMenu(false);
        }
    });

    latexCopy.addEventListener('click', async () => {
        closeMenu(true);
        await copyAndConfirm(handlers.getLatex(), text.latexCopied);
    });
    latexDownload.addEventListener('click', () => {
        closeMenu(true);
        downloadText(handlers.getLatex(), `${handlers.fileName}.tex`, 'application/x-tex;charset=utf-8');
        show(text.latexDownloaded, true);
    });

    const latexWrap = document.createElement('div');
    latexWrap.className = 'tt-menu-wrap';
    latexWrap.append(latex, menu);
    actions.append(link, table, csv, latexWrap);

    const wrap = document.createElement('div');
    wrap.className = 'tt-actions-area';
    wrap.append(actions, status);
    container.appendChild(wrap);
}
