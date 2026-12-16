// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

import { setupTheme } from './ui/theme.js';

/**
 * Punto de entrada de la pagina de privacidad: solo el boton de tema (el tema guardado ya lo aplica el script en
 * linea al inicio de <body>).
 */
setupTheme(document.getElementById('themeToggleBtn'), document.getElementById('themeIcon'));
