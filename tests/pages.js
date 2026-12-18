// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { readFile } from 'node:fs/promises';
import { ENGLISH_WORDS, SPANISH_WORDS } from './language-words.js';

/**
 * Paginas publicadas de cada idioma, con lo que deben declarar (no es un archivo de pruebas: lo usan varias).
 * El español vive en /simulador/ y el ingles en /simulador/en/; x-default apunta al ingles.
 */
export const SITE = 'https://juovvar.github.io/simulador/';
export const LANGS = ['es', 'en'];

export const PAGES = {
    es: {
        lang: 'es',
        locale: 'es_419',
        index: { file: 'index.html', url: SITE },
        privacy: { file: 'privacidad.html', url: `${SITE}privacidad.html` },
        name: 'Calculadora de tablas de verdad',
        title: 'Calculadora de tablas de verdad online, paso a paso',
        privacyTitle: 'Privacidad · Calculadora de tablas de verdad',
        ogImage: `${SITE}img/og-image.png`,
        ogImageFile: 'img/og-image.png',
        xorTyping: /solo el botón Δ/,
        updated: /Última actualización: \d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) de \d{4}/,
        // Palabras que no deben aparecer en sus textos
        foreign: ENGLISH_WORDS,
    },
    en: {
        lang: 'en',
        locale: 'en_US',
        index: { file: 'en/index.html', url: `${SITE}en/` },
        privacy: { file: 'en/privacy.html', url: `${SITE}en/privacy.html` },
        name: 'Truth Table Calculator',
        title: 'Truth Table Calculator Online, Step by Step',
        privacyTitle: 'Privacy · Truth Table Calculator',
        ogImage: `${SITE}img/og-image-en.png`,
        ogImageFile: 'img/og-image-en.png',
        xorTyping: /only the Δ button/,
        updated: /Last updated: (January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}/,
        foreign: SPANISH_WORDS,
    },
};

// Versiones por idioma que debe declarar cada pagina (la calculadora o la privacidad), iguales en todas
export function alternates(kind) {
    return { es: PAGES.es[kind].url, en: PAGES.en[kind].url, 'x-default': PAGES.en[kind].url };
}

export function readSite(file) {
    return readFile(new URL(`../site/${file}`, import.meta.url), 'utf8');
}

// Decodifica las entidades que pueden aparecer en el HTML
export const decode = text => text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&nbsp;/g, '\u00a0').replace(/&copy;/g, '©');

// Etiquetas <link rel="alternate" hreflang> del HTML: { hreflang: href }
export function hreflangs(html) {
    return Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]*)" href="([^"]*)">/g)]
        .map(([, lang, href]) => [lang, href]));
}

// Textos visibles y atributos de texto del HTML en el idioma de la pagina: sin scripts, estilos, comentarios ni
// elementos marcados con otro lang (el enlace al otro idioma, "User-Agent")
export function visibleTexts(html) {
    const body = html.slice(html.indexOf('<body'));
    const withoutOther = body
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, ' ')
        .replace(/<(a|span)\b[^>]*\blang="[^"]*"[^>]*>[\s\S]*?<\/\1>/g, ' ');
    const attrs = [...withoutOther.matchAll(/\b(?:aria-label|title|placeholder|alt)="([^"]*)"/g)].map(m => decode(m[1]));
    const text = decode(withoutOther.replace(/<[^>]*>/g, '\n')).split('\n').map(t => t.trim()).filter(Boolean);
    const title = html.match(/<title>([^<]*)<\/title>/)[1];
    return [decode(title), ...text, ...attrs];
}
