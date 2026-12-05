package com.simulador.logic;

/**
 * Reglas del alfabeto y limites de seguridad, definidos en un unico lugar.
 * Los operadores viven en {@link Operator}; los delimitadores en {@link Lexer}.
 */
public final class Syntax {

    // Limite de longitud de la expresion (prevencion DoS)
    public static final int MAX_LENGTH = 50;

    // Maximo de variables distintas: 8 variables = 256 filas (control de memoria).
    // Es independiente de VARIABLES: si algun dia se agregan letras, el limite sigue protegiendo la memoria.
    public static final int MAX_VARIABLES = 8;

    // Variables proposicionales aceptadas, una letra cada una. UNICO lugar del backend donde se definen.
    // Debe coincidir con los botones de variables de static/index.html (lo verifica KeypadConsistencyTest).
    public static final String VARIABLES = "pqrstuvw";

    private Syntax() {
    }

    public static boolean isVariable(char c) {
        return VARIABLES.indexOf(c) >= 0;
    }
}
