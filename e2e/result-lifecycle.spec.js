// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { test, expect } from '@playwright/test';
import { openApp, generate } from './helpers.js';

/**
 * La tabla generada se queda mientras el campo tenga texto y desaparece cuando el campo queda vacio,
 * por cualquier medio: papelera, boton de retroceder o teclado.
 */

const result = page => page.locator('#tableContainer > *');

test.beforeEach(async ({ page }) => {
    await openApp(page);
    await generate(page, 'p∧q');
});

test('editar sin vaciar el campo deja la tabla', async ({ page }) => {
    await page.locator('#expressionInput').fill('p');
    await page.locator('.btn-symbol[data-symbol="∨"]').click();
    await expect(page.locator('#expressionInput')).toHaveValue('p∨');
    await expect(page.locator('#tableContainer .tt-box')).toBeVisible();
});

test('vaciar el campo con el teclado quita la tabla', async ({ page }) => {
    const input = page.locator('#expressionInput');
    await input.press('End');
    await input.press('Backspace');
    await input.press('Backspace');
    await expect(page.locator('#tableContainer .tt-box')).toBeVisible();
    await input.press('Backspace');
    await expect(input).toHaveValue('');
    await expect(result(page)).toHaveCount(0);
});

test('vaciar el campo con el boton de retroceder quita la tabla', async ({ page }) => {
    await page.locator('#expressionInput').fill('p');
    await expect(page.locator('#tableContainer .tt-box')).toBeVisible();
    await page.locator('#btnBackspace').click();
    await expect(page.locator('#expressionInput')).toHaveValue('');
    await expect(result(page)).toHaveCount(0);
});

test('la papelera quita la tabla', async ({ page }) => {
    await page.locator('#btnClear').click();
    await expect(page.locator('#expressionInput')).toHaveValue('');
    await expect(result(page)).toHaveCount(0);
});
