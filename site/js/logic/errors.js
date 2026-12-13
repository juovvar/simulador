// Copyright (C) 2026 Juan José Oviedo Varona
// Licencia AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
// Repositorio: https://github.com/juovvar/simulador

/**
 * Error de una expresion invalida. El mensaje se muestra tal cual al usuario.
 */
export class ExpressionError extends Error {

    // position: caracter que provoco el error, desde 1; 0 si el error no apunta a un caracter
    constructor(message, position = 0) {
        super(message);
        this.name = 'ExpressionError';
        this.position = position;
    }
}
