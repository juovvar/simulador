package com.simulador.logic;

/**
 * Reglas del alfabeto y limites de seguridad, definidos en un unico lugar.
 * Los operadores viven en {@link Operator}; los delimitadores en {@link Lexer}.
 */
public final class Syntax {

    // Limite de longitud de la expresion (prevencion DoS)
    public static final int MAX_LENGTH = 50;

    // Maximo de variables distintas: 8 variables = 256 filas (control de memoria)
    public static final int MAX_VARIABLES = 8;

    // Variables proposicionales aceptadas (una letra cada una)
    public static final String VARIABLES = "abcdefghijklmnopqrstuvwxyz";

    private Syntax() {
    }

    public static boolean isVariable(char c) {
        return VARIABLES.indexOf(c) >= 0;
    }
}
