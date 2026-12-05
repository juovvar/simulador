package com.simulador.logic;

/**
 * Unidad lexica de la expresion.
 *
 * @param kind     tipo de token
 * @param symbol   caracter original tal como llego (p. ej. '[' y no '(')
 * @param position posicion en el texto, contando desde 1
 * @param operator conectivo, solo cuando kind == OPERATOR (null en otro caso)
 */
public record Token(Kind kind, char symbol, int position, Operator operator) {

    public enum Kind { VARIABLE, OPERATOR, OPEN, CLOSE }

    public static Token variable(char name, int position) {
        return new Token(Kind.VARIABLE, name, position, null);
    }

    public static Token operator(Operator op, int position) {
        return new Token(Kind.OPERATOR, op.symbol(), position, op);
    }

    public static Token open(char symbol, int position) {
        return new Token(Kind.OPEN, symbol, position, null);
    }

    public static Token close(char symbol, int position) {
        return new Token(Kind.CLOSE, symbol, position, null);
    }
}
