// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from '../site/js/logic/normalize.js';
import { generateTable } from '../site/js/logic/table.js';
import { PARAM, buildShareUrl, readSharedExpression } from '../site/js/ui/share-link.js';

/**
 * Enlace para compartir (#expr=...): se arma con la direccion de la pagina (su carpeta de idioma incluida), sin
 * query string, con la expresion codificada en el fragmento; leerlo devuelve la misma expresion.
 */
const ES = { origin: 'https://juovvar.github.io', pathname: '/simulador/' };
const EN = { origin: 'https://juovvar.github.io', pathname: '/simulador/en/' };

// Todos los simbolos que puede tener una expresion normalizada
const EXPRESSIONS = ['p', '~p', 'p∧q', 'p∨q', 'pΔq', 'p→q', 'p↔q', '(p∧q)→r', '[p∨q]∧{r}', '~(p∨q)↔(~p∧~q)',
    '((p∧q)∨(r∧s))↔((t→u)Δ(~w∨x))∧(~(p→r)∨(s↔~t))'];

describe('Enlace para compartir', () => {

    test('Ida y vuelta: leer el enlace devuelve la misma expresion, en los dos idiomas', () => {
        for (const location of [ES, EN]) {
            for (const expr of EXPRESSIONS) {
                const url = new URL(buildShareUrl(location, expr));
                assert.equal(url.origin + url.pathname, location.origin + location.pathname);
                assert.equal(readSharedExpression(url.hash), expr, expr);
            }
        }
    });

    test('La expresion va solo en el fragmento: sin query string y con caracteres codificados', () => {
        for (const expr of EXPRESSIONS) {
            const link = buildShareUrl(EN, expr);
            const url = new URL(link);
            assert.equal(url.search, '', 'sin query string (GoatCounter lo enviaria)');
            assert.ok(url.hash.startsWith(`#${PARAM}=`));
            // Solo ASCII: el enlace se puede pegar en cualquier lado sin que se rompa
            assert.match(link, /^[\x21-\x7e]+$/, link);
            // Nada de la expresion antes del #
            assert.ok(!link.split('#')[0].includes(PARAM));
        }
    });

    test('Ejemplo exacto: (p∧q)→r en la version en ingles', () => {
        assert.equal(buildShareUrl(EN, '(p∧q)→r'), 'https://juovvar.github.io/simulador/en/#expr=(p%E2%88%A7q)%E2%86%92r');
    });

    test('No copia el query string ni el fragmento de la pagina actual', () => {
        const location = { ...ES, search: '?utm_source=x', hash: '#expr=p' };
        assert.equal(buildShareUrl(location, 'q'), 'https://juovvar.github.io/simulador/#expr=q');
    });

    test('Fragmentos sin expresion: null', () => {
        for (const hash of [undefined, null, '', '#', '#otra=1', '#exprx=p']) {
            assert.equal(readSharedExpression(hash), null, String(hash));
        }
    });

    test('Fragmentos con expresion: vacia, junto a otros datos, sin codificar o con sinonimos', () => {
        assert.equal(readSharedExpression('#expr='), '');
        assert.equal(readSharedExpression('#a=1&expr=p%E2%88%A7q'), 'p∧q');
        assert.equal(readSharedExpression('expr=p'), 'p');
        assert.equal(readSharedExpression('#expr=p∧q'), 'p∧q');
        // Los sinonimos se convierten despues, al cargarla en el campo
        assert.equal(normalize(readSharedExpression('#expr=p%26q')), 'p∧q');
    });

    test('Un enlace mal codificado no rompe la lectura: el evaluador lo rechaza como caracter no permitido', () => {
        const expr = readSharedExpression('#expr=p%E2%88');
        assert.equal(typeof expr, 'string');
        assert.throws(() => generateTable(normalize(expr)));
    });
});
