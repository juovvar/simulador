// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { LANGS, PAGES, readSite } from './pages.js';

/**
 * Analitica sin cookies (GoatCounter): el script oficial, asincrono y al final de <body>, en las 4 paginas
 * (calculadora y privacidad, en los dos idiomas). Y una guarda para las
 * pruebas de Playwright: todas importan el test de e2e/helpers.js, que intercepta las peticiones a GoatCounter;
 * si una spec importara el test de @playwright/test, sus paginas saldrian a la red.
 */
const SCRIPT = '<script data-goatcounter="https://juovvar.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>';

const FILES = LANGS.flatMap(lang => [PAGES[lang].index.file, PAGES[lang].privacy.file]);

for (const file of FILES) {
    describe(`Analitica (GoatCounter) · ${file}`, () => {
        let html;

        before(async () => {
            html = await readSite(file);
        });

        test('El script oficial esta una sola vez, con async y data-goatcounter', () => {
            assert.equal(html.split(SCRIPT).length - 1, 1);
            assert.equal(html.match(/gc\.zgo\.at/g).length, 1);
        });

        test('Va al final de <body>, despues del script de la pagina', () => {
            const body = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
            assert.ok(body.trimEnd().endsWith(SCRIPT), 'ultimo elemento de <body>');
            const app = body.search(/src="(\.\.\/)?js\/(app|privacy)\.js"/);
            assert.ok(app >= 0 && app < body.indexOf(SCRIPT));
        });
    });
}

describe('Analitica en las pruebas de Playwright', () => {

    test('Ninguna spec de Playwright importa test de @playwright/test (el bloqueo esta en helpers.js)', async () => {
        const dir = new URL('../e2e/', import.meta.url);
        const specs = (await readdir(dir)).filter(name => name.endsWith('.spec.js'));
        assert.ok(specs.length > 0);
        for (const name of specs) {
            const source = await readFile(new URL(name, dir), 'utf8');
            const fromPlaywright = source.match(/import\s*\{([^}]*)\}\s*from\s*'@playwright\/test'/)?.[1] ?? '';
            assert.doesNotMatch(fromPlaywright, /\btest\b/, `${name} importa test de @playwright/test`);
            assert.match(source, /import\s*\{[^}]*\btest\b[^}]*\}\s*from\s*'\.\/helpers\.js'/, `${name} no importa test de ./helpers.js`);
        }
    });
});
