// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { CONTINGENCY, CONTRADICTION, TAUTOLOGY } from '../logic/classify.js';
import { ERRORS } from '../logic/errors.js';

/**
 * Textos en ingles de la parte dinamica de la pagina: las mismas claves que es.js (lo verifica tests/i18n.test.js).
 * Los errores tienen el mismo significado y los mismos datos (posiciones incluidas) que en español.
 */
export default Object.freeze({
    lang: 'en',

    trueLetter: 'T',
    falseLetter: 'F',

    classification: Object.freeze({
        [TAUTOLOGY]: 'Tautology',
        [CONTRADICTION]: 'Contradiction',
        [CONTINGENCY]: 'Contingency',
    }),

    steps: Object.freeze({
        title: 'Intermediate steps',
        hide: 'Hide intermediate steps',
        show: 'Show intermediate steps',
    }),

    actions: Object.freeze({
        group: 'Table actions',
        copyLink: Object.freeze({ label: 'Copy link', long: 'Copy link', short: 'Link' }),
        copyTable: Object.freeze({ label: 'Copy table', long: 'Copy table', short: 'Table' }),
        csv: Object.freeze({ label: 'Download CSV', long: 'CSV', short: 'CSV' }),
        latex: Object.freeze({ label: 'LaTeX', long: 'LaTeX', short: 'LaTeX' }),
        latexCopy: 'Copy LaTeX',
        latexDownload: 'Download LaTeX',
        linkCopied: 'Link copied',
        tableCopied: 'Table copied',
        csvDownloaded: 'CSV downloaded',
        latexCopied: 'LaTeX copied',
        latexDownloaded: 'LaTeX downloaded',
        copyFailed: 'Could not copy',
    }),

    export: Object.freeze({
        csvSeparator: ',',
        fileName: 'truth-table',
    }),

    generating: 'Generating table…',

    emptyInput: 'Please enter a propositional expression.',

    errors: Object.freeze({
        [ERRORS.EMPTY]: () => 'The expression cannot be empty.',
        [ERRORS.TOO_LONG]: ({ max }) => `The expression exceeds the maximum length of ${max} characters.`,
        [ERRORS.VARIABLE_NOT_ALLOWED]: ({ char, position }) =>
            `Variable '${char}' not allowed at position ${position}. Allowed variables: a–z except v.`,
        [ERRORS.CHARACTER_NOT_ALLOWED]: ({ char, position }) => `Character ${char} not allowed at position ${position}.`,
        [ERRORS.UNOPENED_DELIMITER]: ({ symbol, position }) =>
            `Delimiter '${symbol}' at position ${position} has no opening.`,
        [ERRORS.MISMATCHED_DELIMITER]: ({ symbol, position, opener, openerPosition }) =>
            `Delimiter '${symbol}' at position ${position} does not match '${opener}' at position ${openerPosition}.`,
        [ERRORS.UNCLOSED_DELIMITER]: ({ symbol, position }) =>
            `Delimiter '${symbol}' at position ${position} is not closed.`,
        [ERRORS.UNBALANCED]: () => 'Unbalanced delimiters.',
        [ERRORS.UNASSIGNED_VARIABLE]: ({ name }) => `Variable '${name}' has no assigned value.`,
        [ERRORS.MISSING_OPERAND]: ({ symbol, position }) =>
            `Missing operand before '${symbol}' at position ${position}.`,
        [ERRORS.MISSING_CONNECTIVE]: ({ symbol, position }) =>
            `Missing connective before '${symbol}' at position ${position}.`,
        [ERRORS.ENDS_WITHOUT_OPERAND]: () => 'The expression ends without an operand.',
        [ERRORS.ENDS_AFTER]: ({ symbol, position }) =>
            `The expression ends without an operand after '${symbol}' at position ${position}.`,
        [ERRORS.MALFORMED]: () => 'Malformed expression.',
        [ERRORS.NO_VARIABLES]: () => 'The expression must contain at least one propositional variable.',
        [ERRORS.TOO_MANY_VARIABLES]: ({ count, max }) =>
            `The expression has ${count} distinct variables; the maximum allowed is ${max}.`,
    }),
});
