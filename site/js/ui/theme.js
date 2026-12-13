// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Modo claro/oscuro, recordado en localStorage.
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
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        icon.textContent = isDarkMode ? '🔌' : '💡';
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    });
}
