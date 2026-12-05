package com.simulador.logic;

/**
 * Error de una expresion invalida. Hereda de IllegalArgumentException para que la capa HTTP
 * la siga convirtiendo en una respuesta 400 sin cambios.
 */
public class ExpressionException extends IllegalArgumentException {

    // Posicion del caracter que provoco el error, desde 1; 0 si el error no apunta a un caracter
    private final int position;

    public ExpressionException(String message, int position) {
        super(message);
        this.position = position;
    }

    public ExpressionException(String message) {
        this(message, 0);
    }

    public int position() {
        return position;
    }
}
