// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Desplaza la pagina para dejar a la vista un bloque: su inicio (top) arriba de la pantalla y, si con eso
 * su final (bottom) no cabe, lo justo para que el final quede visible con un margen debajo.
 */
export function reveal(top, bottom, margin = 16) {
    const start = top.getBoundingClientRect().top + window.scrollY;
    const end = (bottom ?? top).getBoundingClientRect().bottom + window.scrollY;
    // Redondeo hacia arriba: con medidas de subpixel el margen no queda por debajo del pedido
    const target = Math.ceil(Math.max(start, end + margin - window.innerHeight));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
}
