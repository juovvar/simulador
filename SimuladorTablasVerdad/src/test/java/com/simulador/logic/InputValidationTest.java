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
 * Mensajes de error. El texto llega tal cual al usuario (HTTP 400), asi que forma parte del contrato.
 *
 * CAMBIO A PROPOSITO (Fase 3B): los mensajes genericos ("Entrada no válida…", "Delimitadores desbalanceados.",
 * "Expresión mal formada: …") pasaron a indicar el caracter o token que fallo y su posicion (desde 1).
 * Las entradas de prueba son las mismas de la Fase 1; solo cambia el mensaje esperado.
 */
class InputValidationTest {

    private static final String EMPTY = "La expresión no puede estar vacía.";

    static Stream<Arguments> invalidExpressions() {
        return Stream.of(
                // Vacia o solo espacios ASCII: se mantiene el mensaje (decision confirmada)
                arguments("", EMPTY),
                arguments("   ", EMPTY),
                // Espacios y simbolos que los botones no producen (sin alias)
                arguments("p ∧ q", "Carácter no permitido ' ' en la posición 2."),
                arguments("P∧Q", "Carácter no permitido 'P' en la posición 1."),
                arguments("p⊕q", "Carácter no permitido '⊕' en la posición 2."),
                arguments("¬p", "Carácter no permitido '¬' en la posición 1."),
                arguments("p->q", "Carácter no permitido '-' en la posición 2."),
                // Caracteres invisibles se muestran por su codigo
                arguments(" ", "Carácter no permitido U+2003 en la posición 1."),
                arguments("p\nq", "Carácter no permitido U+000A en la posición 2."),
                // Un caracter de dos char (emoji) se muestra completo
                arguments("p∧😀", "Carácter no permitido '😀' en la posición 3."),
                // Los caracteres se validan antes que los delimitadores
                arguments("]p ", "Carácter no permitido ' ' en la posición 3."),
                // Delimitadores
                arguments("(p∨q", "Delimitador '(' en la posición 1 sin cerrar."),
                arguments("(p]", "Delimitador ']' en la posición 3 no corresponde con '(' de la posición 1."),
                arguments("p)", "Delimitador ')' en la posición 2 sin apertura."),
                // Gramatica
                arguments("p∧", "La expresión termina sin operando después de '∧' en la posición 2."),
                arguments("pq", "Falta un conectivo antes de 'q' en la posición 2."),
                arguments("∧p", "Falta un operando antes de '∧' en la posición 1."),
                arguments("(p∧)", "Falta un operando antes de ')' en la posición 4."),
                arguments("p[q]", "Falta un conectivo antes de '[' en la posición 2."),
                // Sin variables: se detecta antes que la gramatica (sin cambios)
                arguments("()", "La expresión debe contener al menos una variable proposicional.")
        );
    }

    @ParameterizedTest(name = "[{index}] \"{0}\" -> {1}")
    @MethodSource("invalidExpressions")
    void rejectsWithMessage(String expression, String expectedMessage) {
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
