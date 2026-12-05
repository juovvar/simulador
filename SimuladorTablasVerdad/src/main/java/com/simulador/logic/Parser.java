package com.simulador.logic;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;

/**
 * Algoritmo shunting-yard que construye directamente el AST (en lugar de una lista RPN).
 * Gramatica infija: tras un operador o '(' se espera operando; tras un operando, operador binario o ')'.
 */
public final class Parser {

    // Defensivo: el Lexer ya valida los delimitadores, asi que con su salida esto no deberia ocurrir
    private static final String UNBALANCED = "Delimitadores desbalanceados.";

    private Parser() {
    }

    public static Expr parse(List<Token> tokens) {
        Deque<Expr> operands = new ArrayDeque<>();
        Deque<Token> operators = new ArrayDeque<>();
        boolean expectOperand = true;

        for (Token t : tokens) {
            boolean isOperandStart = t.kind() == Token.Kind.VARIABLE
                    || t.kind() == Token.Kind.OPEN
                    || (t.kind() == Token.Kind.OPERATOR && t.operator().isUnary());
            if (expectOperand != isOperandStart) {
                throw new ExpressionException(expectOperand
                        ? "Falta un operando antes de '" + t.symbol() + "' en la posición " + t.position() + "."
                        : "Falta un conectivo antes de '" + t.symbol() + "' en la posición " + t.position() + ".",
                        t.position());
            }

            switch (t.kind()) {
                case VARIABLE -> {
                    operands.push(new Expr.Var(t.symbol()));
                    expectOperand = false;
                }
                case OPEN -> operators.push(t);
                case CLOSE -> {
                    while (!operators.isEmpty() && operators.peek().kind() != Token.Kind.OPEN) {
                        reduce(operators.pop(), operands);
                    }
                    if (operators.isEmpty()) {
                        throw new ExpressionException(UNBALANCED, t.position());
                    }
                    operators.pop();
                }
                case OPERATOR -> {
                    Operator op = t.operator();
                    while (!operators.isEmpty() && operators.peek().kind() == Token.Kind.OPERATOR
                            && popsBefore(operators.peek().operator(), op)) {
                        reduce(operators.pop(), operands);
                    }
                    operators.push(t);
                    // ~ es prefijo y sigue esperando operando; los binarios exigen uno nuevo
                    expectOperand = true;
                }
            }
        }

        if (expectOperand) {
            if (tokens.isEmpty()) {
                throw new ExpressionException("La expresión termina sin operando.");
            }
            Token last = tokens.get(tokens.size() - 1);
            throw new ExpressionException("La expresión termina sin operando después de '" + last.symbol()
                    + "' en la posición " + last.position() + ".", last.position());
        }

        while (!operators.isEmpty()) {
            Token top = operators.pop();
            if (top.kind() == Token.Kind.OPEN) {
                throw new ExpressionException(UNBALANCED, top.position());
            }
            reduce(top, operands);
        }

        if (operands.size() != 1) {
            throw new ExpressionException("Expresión mal formada.");
        }
        return operands.pop();
    }

    // El operador de la pila se aplica antes si tiene mas precedencia, o la misma y 'op' asocia a la izquierda
    private static boolean popsBefore(Operator top, Operator op) {
        return top.precedence() > op.precedence()
                || (top.precedence() == op.precedence() && op.associativity() == Operator.Associativity.LEFT);
    }

    // Saca los operandos del operador y apila el nodo resultante
    private static void reduce(Token operatorToken, Deque<Expr> operands) {
        Operator op = operatorToken.operator();
        if (op.isUnary()) {
            operands.push(new Expr.Not(popOperand(operands, operatorToken)));
        } else {
            Expr right = popOperand(operands, operatorToken);
            Expr left = popOperand(operands, operatorToken);
            operands.push(new Expr.Binary(op, left, right));
        }
    }

    private static Expr popOperand(Deque<Expr> operands, Token operatorToken) {
        if (operands.isEmpty()) {
            throw new ExpressionException("Expresión mal formada.", operatorToken.position());
        }
        return operands.pop();
    }
}
