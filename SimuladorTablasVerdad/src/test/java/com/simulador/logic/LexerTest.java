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
        assertEquals(Lexer.INVALID, e.getMessage());
    }

    @Test
    @DisplayName("(p]: delimitador que no corresponde, señalado en el cierre")
    void mismatchedDelimiter() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize("(p]"));

        assertEquals(Lexer.UNBALANCED, e.getMessage());
        assertEquals(3, e.position());
    }

    @Test
    @DisplayName("(p: apertura sin cierre, señalada en la apertura")
    void unclosedDelimiter() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize("(p"));

        assertEquals(Lexer.UNBALANCED, e.getMessage());
        assertEquals(1, e.position());
    }

    @Test
    @DisplayName("]p : los caracteres se validan antes que los delimitadores")
    void charactersBeforeDelimiters() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> Lexer.tokenize("]p "));

        assertEquals(Lexer.INVALID, e.getMessage());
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
