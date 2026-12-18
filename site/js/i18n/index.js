// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import en from './en.js';
import es from './es.js';

/**
 * Catalogos de textos por idioma. La pagina elige el suyo por <html lang>; la logica no tiene textos.
 * Agregar un idioma: traducir una copia de es.js, registrarla aqui y sumar su carpeta (p. ej. site/pt/) con las
 * paginas traducidas.
 */
export const CATALOGS = Object.freeze({ es, en });

// Idioma de respaldo: el de la pagina principal (/simulador/)
export const DEFAULT_LANG = 'es';

// Catalogo de un codigo de idioma ("en", "en-US"...); si no hay, el de respaldo
export function getMessages(lang) {
    const base = String(lang ?? '').toLowerCase().split('-')[0];
    return CATALOGS[base] ?? CATALOGS[DEFAULT_LANG];
}

// Catalogo de la pagina actual, segun <html lang>
export function pageMessages() {
    return getMessages(document.documentElement.lang);
}

// Mensaje de un ExpressionError en el idioma del catalogo; cualquier otro error se muestra como "mal formada"
export function formatError(err, messages) {
    const format = messages.errors[err?.code];
    return format ? format(err.params ?? {}) : messages.errors.malformed();
}
