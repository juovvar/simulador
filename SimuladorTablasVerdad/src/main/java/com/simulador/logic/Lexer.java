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
 * Las posiciones de los mensajes cuentan desde 1 sobre el texto recibido.
 */
public final class Lexer {

    static final String EMPTY = "La expresión no puede estar vacía.";
    static final String TOO_LONG = "La expresión excede el límite máximo de " + Syntax.MAX_LENGTH + " caracteres.";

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
            Token token = classify(raw.charAt(i), i + 1);
            if (token == null) {
                throw invalidCharacter(raw, i);
            }
            tokens.add(token);
        }

        // Segunda pasada: cada delimitador cierra con su pareja
        checkDelimiters(tokens);
        return List.copyOf(tokens);
    }

    // true si el caracter pertenece al alfabeto: variable, conectivo o delimitador
    static boolean isAlphabetSymbol(char c) {
        return classify(c, 1) != null;
    }

    // Token del caracter, o null si no pertenece al alfabeto
    private static Token classify(char c, int position) {
        if (Syntax.isVariable(c)) return Token.variable(c, position);
        if (PAIRS.containsKey(c)) return Token.open(c, position);
        if (PAIRS.containsValue(c)) return Token.close(c, position);

        Optional<Operator> op = Operator.fromSymbol(c);
        return op.map(o -> Token.operator(o, position)).orElse(null);
    }

    private static ExpressionException invalidCharacter(String raw, int index) {
        int position = index + 1;
        char c = raw.charAt(index);

        // Una letra minuscula que no esta en la lista: se explica cuales se pueden usar
        if (c >= 'a' && c <= 'z') {
            return new ExpressionException("Variable no permitida '" + c + "' en la posición " + position
                    + ". Variables permitidas: " + String.join(", ", Syntax.VARIABLES.split("")) + ".", position);
        }

        // Todos los caracteres anteriores son validos y ocupan un solo char, asi que el indice coincide
        // con lo que ve el usuario; codePointAt muestra completo un caracter de dos char (p. ej. un emoji)
        return new ExpressionException("Carácter no permitido " + describe(raw.codePointAt(index))
                + " en la posición " + position + ".", position);
    }

    // Caracteres visibles entre comillas; los invisibles (control, espacios Unicode) como U+XXXX
    private static String describe(int codePoint) {
        // El espacio normal se muestra como ' ' (es el error mas comun y se entiende asi)
        boolean invisible = codePoint != ' '
                && (Character.isISOControl(codePoint)
                || Character.isWhitespace(codePoint)
                || Character.isSpaceChar(codePoint)
                || Character.getType(codePoint) == Character.FORMAT);
        return invisible
                ? String.format("U+%04X", codePoint)
                : "'" + Character.toString(codePoint) + "'";
    }

    private static void checkDelimiters(List<Token> tokens) {
        Deque<Token> open = new ArrayDeque<>();
        for (Token t : tokens) {
            if (t.kind() == Token.Kind.OPEN) {
                open.push(t);
            } else if (t.kind() == Token.Kind.CLOSE) {
                if (open.isEmpty()) {
                    throw new ExpressionException("Delimitador '" + t.symbol() + "' en la posición "
                            + t.position() + " sin apertura.", t.position());
                }
                Token opener = open.pop();
                if (PAIRS.get(opener.symbol()) != t.symbol()) {
                    throw new ExpressionException("Delimitador '" + t.symbol() + "' en la posición " + t.position()
                            + " no corresponde con '" + opener.symbol() + "' de la posición " + opener.position() + ".",
                            t.position());
                }
            }
        }
        if (!open.isEmpty()) {
            // Se señala la apertura mas reciente que quedo sin cerrar
            Token unclosed = open.peek();
            throw new ExpressionException("Delimitador '" + unclosed.symbol() + "' en la posición "
                    + unclosed.position() + " sin cerrar.", unclosed.position());
        }
    }
}
