// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { test, expect } from '@playwright/test';
import { THEMES, openApp, pageOverflow, textContrasts } from './helpers.js';

/**
 * Seccion explicativa: debajo de la herramienta y antes del pie, tabla de conectivos que no desborda la pagina
 * (se desplaza dentro de su contenedor, tambien con el teclado) y textos grises legibles (4,5:1).
 */

const EPS = 1.5;
const MIN_CONTRAST = 4.5;

for (const theme of THEMES) {
    test(`seccion explicativa ubicada y sin desbordar · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        const section = page.locator('section.learn');
        await expect(section.locator('h2')).toHaveText(['¿Qué es una tabla de verdad?', 'Conectivos']);
        await expect(section.locator('table.connectives tbody tr')).toHaveCount(6);

        // Debajo de la herramienta y antes del pie
        const [actions, learn, footer] = await Promise.all(['.actions-container', 'section.learn', 'footer']
            .map(sel => page.locator(sel).boundingBox()));
        expect(learn.y, 'la seccion queda debajo de los botones').toBeGreaterThan(actions.y + actions.height);
        expect(footer.y, 'el pie queda debajo de la seccion').toBeGreaterThanOrEqual(learn.y + learn.height - EPS);

        // La pagina no se desplaza en horizontal y el contenedor de la tabla cabe en la pantalla
        const o = await pageOverflow(page);
        expect(o.scrollWidth, `se salen: ${o.offenders.join(', ')}`).toBeLessThanOrEqual(o.innerWidth);
        expect(o.offenders, 'elementos fuera de la pantalla').toEqual([]);
        const scroller = page.locator('.learn-scroll');
        const box = await scroller.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(-EPS);
        expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width + EPS);

        // Region con nombre que se puede enfocar para desplazarla con el teclado
        await expect(page.getByRole('region', { name: 'Conectivos' })).toHaveAttribute('tabindex', '0');

        // Si la tabla no cabe, se desplaza dentro de su contenedor
        const { scrollWidth, clientWidth } = await scroller.evaluate(el => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
        testInfo.annotations.push({ type: 'tabla de conectivos', description: `${scrollWidth} px de tabla en ${clientWidth} px` });
        if (testInfo.project.name === 'android-small') {
            expect(scrollWidth, 'en 360 px la tabla es mas ancha que su contenedor').toBeGreaterThan(clientWidth);
        }
        if (scrollWidth > clientWidth + EPS) {
            await scroller.evaluate(el => { el.scrollLeft = el.scrollWidth; });
            expect(await scroller.evaluate(el => el.scrollLeft), 'la tabla no se desplaza').toBeGreaterThan(0);
            const after = await pageOverflow(page);
            expect(after.scrollWidth).toBeLessThanOrEqual(after.innerWidth);
        }
    });

    test(`textos de la seccion legibles · ${theme}`, async ({ page }, testInfo) => {
        await openApp(page, theme);
        await page.addStyleTag({ content: '*{transition:none!important}' });
        const groups = {
            'encabezados de la tabla': page.locator('table.connectives th'),
            'teclas (kbd)': page.locator('table.connectives kbd'),
            'simbolos': page.locator('table.connectives td.connective-symbol'),
            'subtitulos': page.locator('section.learn h2'),
            'texto': page.locator('section.learn p'),
        };
        const summary = {};
        for (const [name, locator] of Object.entries(groups)) {
            const values = await textContrasts(locator);
            expect(values.length, name).toBeGreaterThan(0);
            const low = values.filter(v => v.contrast < MIN_CONTRAST).map(v => `"${v.text}" ${v.contrast.toFixed(2)}`);
            expect(low, `${name} con contraste menor de ${MIN_CONTRAST}`).toEqual([]);
            summary[name] = +Math.min(...values.map(v => v.contrast)).toFixed(2);
        }
        testInfo.annotations.push({ type: 'contraste minimo', description: JSON.stringify(summary) });
    });
}
