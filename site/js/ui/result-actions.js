// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Acciones de la tabla generada (variante 5-A del mockup 3.3.0): una fila de botones debajo de la pildora de
 * clasificacion y, debajo, una confirmacion especifica ("Enlace copiado"...) que dura unos 2 s. El renglon de la
 * confirmacion existe desde que aparecen los botones (nada salta) y se anuncia con aria-live="polite".
 * Los botones no cambian de texto ni de tamaño. En el celular su etiqueta se acorta (la completa queda en aria-label).
 */

// Tiempo que se ve la confirmacion
export const CONFIRM_MS = 2000;

const SVG_NS = 'http://www.w3.org/2000/svg';
// Trazos de los iconos (24 × 24, stroke = currentColor)
const ICONS = {
    link: ['M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7', 'M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7'],
    check: ['M20 6 9 17l-5-5'],
};

function icon(name) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    for (const d of ICONS[name]) {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', d);
        svg.appendChild(path);
    }
    return svg;
}

// Boton con icono y etiqueta larga / corta
function actionButton(name, iconName, { label, short }) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tt-action';
    btn.dataset.action = name;
    btn.setAttribute('aria-label', label);
    const long = document.createElement('span');
    long.className = 'tt-action-long';
    long.textContent = label;
    const brief = document.createElement('span');
    brief.className = 'tt-action-short';
    brief.textContent = short;
    btn.append(icon(iconName), long, brief);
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

// Agrega las acciones al contenedor de resultados. text: messages.actions del catalogo;
// handlers: { getShareUrl() } (devuelve el enlace de la tabla generada)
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
    function confirm(message) {
        clearTimeout(timer);
        status.replaceChildren();
        const span = document.createElement('span');
        span.textContent = message;
        status.append(icon('check'), span);
        status.classList.toggle('is-error', false);
        timer = setTimeout(() => status.replaceChildren(), CONFIRM_MS);
    }
    function fail(message) {
        clearTimeout(timer);
        status.replaceChildren(document.createTextNode(message));
        status.classList.toggle('is-error', true);
        timer = setTimeout(() => status.replaceChildren(), CONFIRM_MS);
    }

    const link = actionButton('link', 'link', text.copyLink);
    link.addEventListener('click', async () => {
        if (await copyText(handlers.getShareUrl())) confirm(text.linkCopied);
        else fail(text.copyFailed);
    });
    actions.appendChild(link);

    const wrap = document.createElement('div');
    wrap.className = 'tt-actions-area';
    wrap.append(actions, status);
    container.appendChild(wrap);
    return { confirm, fail, actions };
}
