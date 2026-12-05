package com.simulador.logic;

import java.util.Optional;

/**
 * Fuente unica de los conectivos: simbolo, precedencia, asociatividad, aridad y semantica.
 * Mayor precedencia = se aplica antes.
 */
public enum Operator {

    NOT('~', 6, Associativity.RIGHT, true),
    AND('∧', 5, Associativity.LEFT, false),
    OR('∨', 4, Associativity.LEFT, false),
    XOR('Δ', 3, Associativity.LEFT, false),
    // A la derecha, como es habitual en logica: p→q→r = p→(q→r)
    IMPLIES('→', 2, Associativity.RIGHT, false),
    IFF('↔', 1, Associativity.LEFT, false);

    public enum Associativity { LEFT, RIGHT }

    private final char symbol;
    private final int precedence;
    private final Associativity associativity;
    private final boolean unary;

    Operator(char symbol, int precedence, Associativity associativity, boolean unary) {
        this.symbol = symbol;
        this.precedence = precedence;
        this.associativity = associativity;
        this.unary = unary;
    }

    public char symbol() {
        return symbol;
    }

    public int precedence() {
        return precedence;
    }

    public Associativity associativity() {
        return associativity;
    }

    public boolean isUnary() {
        return unary;
    }

    // Semantica de los conectivos binarios; la negacion la evalua Expr.Not
    public boolean apply(boolean left, boolean right) {
        return switch (this) {
            case AND -> left && right;
            case OR -> left || right;
            case XOR -> left != right;
            case IMPLIES -> !left || right;
            case IFF -> left == right;
            case NOT -> throw new UnsupportedOperationException("~ es unario: se evalúa con Expr.Not");
        };
    }

    public static Optional<Operator> fromSymbol(char c) {
        for (Operator op : values()) {
            if (op.symbol == c) return Optional.of(op);
        }
        return Optional.empty();
    }
}
