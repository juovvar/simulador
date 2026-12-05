package com.simulador.logic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class LexerTest {

    @Test
    @DisplayName("[p∧q]: 5 tokens con posiciones 1..5; el delimitador conserva el caracter original")
    void tokenizesWithPositions() {
        List<Token> tokens = Lexer.tokenize("[p∧q]");

        assertEquals(List.of(
                Token.open('[', 1),
                Token.variable('p', 2),
                Token.operator(Operator.AND, 3),
                Token.variable('q', 4),
                Token.close(']', 5)
        ), tokens);
    }

    @Test
    @DisplayName("p∧ q: el espacio es el primer caracter invalido, en la posicion 3")
    void invalidCharacterPosition() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize("p∧ q"));

        assertEquals(3, e.position());
        // CAMBIO A PROPOSITO (Fase 3B): antes "Entrada no válida. Solo se permiten los símbolos del teclado virtual."
        assertEquals("Carácter no permitido ' ' en la posición 3.", e.getMessage());
    }

    @Test
    @DisplayName("(p]: delimitador que no corresponde, señalado en el cierre")
    void mismatchedDelimiter() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize("(p]"));

        // CAMBIO A PROPOSITO (Fase 3B): antes "Delimitadores desbalanceados."
        assertEquals("Delimitador ']' en la posición 3 no corresponde con '(' de la posición 1.", e.getMessage());
        assertEquals(3, e.position());
    }

    @Test
    @DisplayName("(p: apertura sin cierre, señalada en la apertura")
    void unclosedDelimiter() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize("(p"));

        // CAMBIO A PROPOSITO (Fase 3B): antes "Delimitadores desbalanceados."
        assertEquals("Delimitador '(' en la posición 1 sin cerrar.", e.getMessage());
        assertEquals(1, e.position());
    }

    @Test
    @DisplayName("]p : los caracteres se validan antes que los delimitadores")
    void charactersBeforeDelimiters() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize("]p "));

        assertEquals("Carácter no permitido ' ' en la posición 3.", e.getMessage());
        assertEquals(3, e.position());
    }

    @Test
    @DisplayName(")p: cierre sin apertura, señalado en el cierre")
    void closingWithoutOpening() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize(")p"));

        assertEquals("Delimitador ')' en la posición 1 sin apertura.", e.getMessage());
        assertEquals(1, e.position());
    }

    @Test
    @DisplayName("([p]: el '[' cierra bien; se señala el '(' que quedo sin cerrar")
    void reportsInnermostUnclosed() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize("([p]"));

        assertEquals("Delimitador '(' en la posición 1 sin cerrar.", e.getMessage());
    }

    @Test
    @DisplayName("Letra fuera de p-w: mensaje especifico con la lista de variables permitidas")
    void variableOutsideRange() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize("p∧a"));

        assertEquals("Variable no permitida 'a' en la posición 3. Variables permitidas: p, q, r, s, t, u, v, w.",
                e.getMessage());
        assertEquals(3, e.position());
    }

    @Test
    @DisplayName("Vacia o solo espacios: error sin posicion")
    void emptyHasNoPosition() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize("  "));

        assertEquals(Lexer.EMPTY, e.getMessage());
        assertEquals(0, e.position());
    }
}
