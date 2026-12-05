package com.simulador.logic;

import java.util.Map;
import java.util.Objects;

/**
 * Arbol sintactico (AST) de una expresion logica.
 * Es sealed: solo existen estos tres tipos de nodo, y el compilador comprueba que los switch los cubran todos.
 */
public sealed interface Expr permits Expr.Var, Expr.Not, Expr.Binary {

    record Var(char name) implements Expr {
    }

    record Not(Expr operand) implements Expr {
        public Not {
            Objects.requireNonNull(operand, "operand");
        }
    }

    record Binary(Operator operator, Expr left, Expr right) implements Expr {
        public Binary {
            Objects.requireNonNull(operator, "operator");
            Objects.requireNonNull(left, "left");
            Objects.requireNonNull(right, "right");
            if (operator.isUnary()) {
                throw new IllegalArgumentException("Operador unario en un nodo binario: " + operator.symbol());
            }
        }
    }

    // Valor de verdad del nodo para una asignacion de variables
    default boolean evaluate(Map<Character, Boolean> values) {
        return switch (this) {
            case Var(char name) -> {
                Boolean value = values.get(name);
                if (value == null) {
                    throw new ExpressionException("La variable '" + name + "' no tiene un valor asignado.");
                }
                yield value;
            }
            case Not(Expr operand) -> !operand.evaluate(values);
            case Binary(Operator op, Expr left, Expr right) -> op.apply(left.evaluate(values), right.evaluate(values));
        };
    }

    // Texto del nodo para el encabezado de la tabla: "~x", "a op b"; los hijos binarios van entre parentesis
    default String label() {
        return switch (this) {
            case Var(char name) -> String.valueOf(name);
            case Not(Expr operand) -> Operator.NOT.symbol() + wrap(operand);
            case Binary(Operator op, Expr left, Expr right) -> wrap(left) + " " + op.symbol() + " " + wrap(right);
        };
    }

    private static String wrap(Expr e) {
        return e instanceof Binary ? "(" + e.label() + ")" : e.label();
    }
}
