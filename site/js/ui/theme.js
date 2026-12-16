// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Modo claro/oscuro, recordado en localStorage.
 * El tema guardado ya lo aplica el script en linea al inicio de <body> (index.html), antes del primer pintado;
 * aqui se sincroniza el icono y se atiende el boton.
 * La transicion de colores solo existe al tocar el boton (clase theme-transition en style.css, sin ella con
 * movimiento reducido): al cargar no hay nada que animar, aunque en un equipo lento body ya tenga su estilo
 * claro cuando el script en linea agrega dark-mode.
 */
export function setupTheme(toggleBtn, icon) {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        icon.textContent = '🔌';
    } else {
        icon.textContent = '💡';
    }

    toggleBtn.addEventListener('click', () => {
        // En el mismo recalculo de estilos que dark-mode: la transicion arranca con este cambio
        document.body.classList.add('theme-transition');
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        icon.textContent = isDarkMode ? '🔌' : '💡';
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    });
}
