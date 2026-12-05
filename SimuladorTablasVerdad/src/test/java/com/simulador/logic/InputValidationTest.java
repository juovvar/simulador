package com.simulador.logic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

import java.util.stream.Stream;

import static com.simulador.logic.Tables.json;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.params.provider.Arguments.arguments;

/**
 * Caracterizacion de los mensajes de error actuales. El texto llega tal cual al usuario (HTTP 400),
 * asi que forma parte del contrato.
 */
class InputValidationTest {

    private static final String EMPTY = "La expresión no puede estar vacía.";
    private static final String INVALID = "Entrada no válida. Solo se permiten los símbolos del teclado virtual.";
    private static final String UNBALANCED = "Delimitadores desbalanceados.";

    static Stream<Arguments> invalidExpressions() {
        return Stream.of(
                // Vacia o solo espacios ASCII
                arguments("", EMPTY),
                arguments("   ", EMPTY),
                // Espacios y simbolos que los botones no producen (sin alias)
                arguments("p ∧ q", INVALID),
                arguments("P∧Q", INVALID),
                arguments("p⊕q", INVALID),
                arguments("¬p", INVALID),
                arguments("p->q", INVALID),
                // Espacio Unicode (em space): trim() no lo elimina, asi que no cuenta como "vacia"
                arguments(" ", INVALID),
                // El regex se evalua antes que los delimitadores
                arguments("]p ", INVALID),
                // Delimitadores
                arguments("(p∨q", UNBALANCED),
                arguments("(p]", UNBALANCED),
                arguments("p)", UNBALANCED),
                // Gramatica
                arguments("p∧", "Expresión mal formada: la expresión termina sin operando."),
                arguments("pq", "Expresión mal formada: falta un conectivo antes de 'q' (posición 2)."),
                arguments("∧p", "Expresión mal formada: falta un operando antes de '∧' (posición 1)."),
                arguments("(p∧)", "Expresión mal formada: falta un operando antes de ')' (posición 4)."),
                // Sin variables: se detecta antes que la gramatica
                arguments("()", "La expresión debe contener al menos una variable proposicional.")
        );
    }

    @ParameterizedTest(name = "[{index}] \"{0}\" -> {1}")
    @MethodSource("invalidExpressions")
    void rejectsWithCurrentMessage(String expression, String expectedMessage) {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class, () -> json(expression));
        assertEquals(expectedMessage, e.getMessage());
    }

    @Test
    @DisplayName("null (cuerpo sin la clave expresion) se trata como vacia")
    void nullIsEmpty() {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class, () -> json(null));
        assertEquals(EMPTY, e.getMessage());
    }

    @Test
    @DisplayName("Limite de 50 caracteres: 50 se acepta, 51 no")
    void lengthLimit() {
        String fifty = "~p" + "∧p".repeat(24);
        assertEquals(50, fifty.length());
        assertDoesNotThrow(() -> json(fifty));

        String fiftyOne = "~" + fifty;
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class, () -> json(fiftyOne));
        assertEquals("La expresión excede el límite máximo de 50 caracteres.", e.getMessage());
    }
}
