// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Enlace para compartir una expresion: va en el fragmento (#expr=...), que el navegador no envia a ningun servidor
 * (ni a GitHub Pages ni a la analitica: GoatCounter manda la ruta y el query string, nunca el fragmento).
 * Funciones puras: no leen ni cambian la direccion de la pagina.
 */

export const PARAM = 'expr';

// Expresion del fragmento ("#expr=p%E2%88%A7q" -> "p∧q"), o null si el fragmento no la trae
export function readSharedExpression(hash) {
    const text = String(hash ?? '').replace(/^#/, '');
    if (!text) return null;
    return new URLSearchParams(text).get(PARAM);
}

// Direccion de la pagina actual (con la carpeta de su idioma) con la expresion codificada en el fragmento.
// location: el de la pagina u otro objeto con origin y pathname; no se copian el query string ni el fragmento
export function buildShareUrl(location, expression) {
    return `${location.origin}${location.pathname}#${PARAM}=${encodeURIComponent(expression)}`;
}
