// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas del frontend en navegadores reales (solo desarrollo). Las pruebas unitarias siguen en tests/ con node --test.
 */
const PORT = Number(process.env.PORT) || 4173;
const BASE_URL = `http://127.0.0.1:${PORT}/simulador/`;

// Idiomas del sitio: español en /simulador/ e ingles en /simulador/en/
const LANGS = ['es', 'en'];

const DEVICES = [
    // Escritorio, Chrome
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    // Android de tamaño comun (412 px), Chrome
    { name: 'android', use: { ...devices['Pixel 7'] } },
    // iPhone actual, Safari (WebKit)
    { name: 'iphone', use: { ...devices['iPhone 17'] } },
    // Android pequeño de 360 px de ancho
    {
        name: 'android-small',
        use: {
            ...devices['Pixel 10'],
            viewport: { width: 360, height: 780 },
            screen: { width: 360, height: 780 },
            deviceScaleFactor: 3,
        },
    },
];

export default defineConfig({
    testDir: 'e2e',
    testMatch: '**/*.spec.js',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL: BASE_URL,
        trace: 'retain-on-failure',
    },
    webServer: {
        command: 'node e2e/static-server.mjs',
        url: BASE_URL,
        env: { PORT: String(PORT) },
        reuseExistingServer: !process.env.CI,
    },
    // Cada dispositivo en cada idioma: los proyectos en español conservan su nombre (desktop, android...) y los
    // demas llevan el idioma al final (desktop-en...). metadata.device es el dispositivo, sin el idioma, y
    // use.lang el idioma de la pagina que abre openApp (e2e/helpers.js)
    projects: LANGS.flatMap(lang => DEVICES.map(({ name, use }) => ({
        name: lang === 'es' ? name : `${name}-${lang}`,
        metadata: { device: name, lang },
        use: { ...use, lang },
    }))),
});
