package com.simulador.logic;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Convierte el texto en tokens y valida el alfabeto y los delimitadores.
 * Orden de validacion: vacia, longitud, caracteres (primera pasada) y delimitadores (segunda pasada).
 */
public final class Lexer {

    static final String EMPTY = "La expresión no puede estar vacía.";
    static final String TOO_LONG = "La expresión excede el límite máximo de " + Syntax.MAX_LENGTH + " caracteres.";
    static final String INVALID = "Entrada no válida. Solo se permiten los símbolos del teclado virtual.";
    static final String UNBALANCED = "Delimitadores desbalanceados.";

    // Delimitador de apertura -> su cierre
    private static final Map<Character, Character> PAIRS = Map.of('(', ')', '[', ']', '{', '}');

    private Lexer() {
    }

    public static List<Token> tokenize(String raw) {
        if (raw == null || raw.trim().isEmpty()) {
            throw new ExpressionException(EMPTY);
        }
        if (raw.length() > Syntax.MAX_LENGTH) {
            throw new ExpressionException(TOO_LONG);
        }

        // Primera pasada: todo caracter debe pertenecer al alfabeto
        List<Token> tokens = new ArrayList<>(raw.length());
        for (int i = 0; i < raw.length(); i++) {
            tokens.add(classify(raw.charAt(i), i + 1));
        }

        // Segunda pasada: cada delimitador cierra con su pareja
        checkDelimiters(tokens);
        return List.copyOf(tokens);
    }

    private static Token classify(char c, int position) {
        if (Syntax.isVariable(c)) return Token.variable(c, position);
        if (PAIRS.containsKey(c)) return Token.open(c, position);
        if (PAIRS.containsValue(c)) return Token.close(c, position);

        Optional<Operator> op = Operator.fromSymbol(c);
        if (op.isPresent()) return Token.operator(op.get(), position);

        throw new ExpressionException(INVALID, position);
    }

    private static void checkDelimiters(List<Token> tokens) {
        Deque<Token> open = new ArrayDeque<>();
        for (Token t : tokens) {
            if (t.kind() == Token.Kind.OPEN) {
                open.push(t);
            } else if (t.kind() == Token.Kind.CLOSE) {
                if (open.isEmpty() || PAIRS.get(open.pop().symbol()) != t.symbol()) {
                    throw new ExpressionException(UNBALANCED, t.position());
                }
            }
        }
        if (!open.isEmpty()) {
            throw new ExpressionException(UNBALANCED, open.peek().position());
        }
    }
}
