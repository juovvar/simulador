// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Palabras propias de cada idioma, para comprobar que una version no tiene textos de la otra (catalogos de i18n/,
 * paginas HTML y lo que dibuja la pagina). No es un archivo de pruebas: lo usan tests/ y e2e/.
 * Solo palabras que no existen en el otro idioma ni son nombres propios (GoatCounter, GitHub, Ko-fi...).
 */
export const SPANISH_WORDS = [
    'expresión', 'posición', 'permitida', 'permitido', 'permitidas', 'carácter', 'delimitador', 'delimitadores',
    'apertura', 'cerrar', 'falta', 'operando', 'conectivo', 'conectivos', 'formada', 'excepto', 'después',
    'tautología', 'contradicción', 'contingencia', 'pasos', 'intermedios', 'ocultar', 'mostrar', 'ingrese',
    'proposición', 'tabla', 'tablas', 'verdad', 'verdadero', 'falso', 'ejemplo', 'ejemplos', 'calculadora',
    'generar', 'limpiar', 'retroceder', 'privacidad', 'licencia', 'creado', 'sirvió', 'invítame', 'café',
    'cambiar', 'tema', 'agrupación', 'variables permitidas', 'negación', 'conjunción', 'disyunción', 'condicional',
    'bicondicional', 'cuando', 'elige', 'qué', 'es verdadero', 'nombre', 'símbolo', 'escribe', 'con sus',
    'enlace', 'copiar', 'copiado', 'copiada', 'descargar', 'descargado',
];

export const ENGLISH_WORDS = [
    'expression', 'position', 'allowed', 'character', 'delimiter', 'delimiters', 'opening', 'closed', 'missing',
    'operand', 'connective', 'connectives', 'malformed', 'except', 'after', 'tautology', 'contradiction',
    'contingency', 'steps', 'intermediate', 'hide', 'show', 'please', 'enter', 'proposition', 'table', 'truth',
    'true', 'false', 'example', 'examples', 'calculator', 'generate', 'clear', 'backspace', 'privacy', 'license',
    'created', 'coffee', 'buy me', 'theme', 'grouping', 'negation', 'conjunction', 'disjunction', 'conditional',
    'biconditional', 'when', 'pick', 'what', 'name', 'symbol', 'typed', 'the', 'and', 'with', 'link', 'copy',
    'copied', 'download', 'downloaded',
];

// Palabras de la lista que aparecen en el texto como palabras completas (sin distinguir mayusculas)
export function findWords(text, words) {
    const lower = text.toLowerCase();
    return words.filter(word => new RegExp(`(?<![\\p{L}\\p{N}])${escape(word)}(?![\\p{L}\\p{N}])`, 'u').test(lower));
}

function escape(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
