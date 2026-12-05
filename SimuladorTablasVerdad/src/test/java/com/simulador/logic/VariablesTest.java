package com.simulador.logic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static com.simulador.logic.Tables.json;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Variables proposicionales: el backend acepta solo p-w, las mismas que ofrece la interfaz.
 *
 * CAMBIO A PROPOSITO (Fase 3B): antes se aceptaba cualquier letra a-z (a∧b daba una tabla) y el limite
 * de 8 variables se alcanzaba con a∧b∧…∧i.
 */
class VariablesTest {

    private static final String ALLOWED = "Variables permitidas: p, q, r, s, t, u, v, w.";

    @Test
    @DisplayName("a∧b se rechaza: 'a' no esta entre las variables de la interfaz")
    void rejectsLettersOutsideKeypad() {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class, () -> json("a∧b"));
        assertEquals("Variable no permitida 'a' en la posición 1. " + ALLOWED, e.getMessage());
    }

    @ParameterizedTest(name = "\"{0}\" se rechaza")
    @ValueSource(strings = {"o", "x", "z", "p∧x"})
    void rejectsLettersAroundTheRange(String expression) {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class, () -> json(expression));
        assertTrue(e.getMessage().startsWith("Variable no permitida '"), e.getMessage());
        assertTrue(e.getMessage().endsWith(ALLOWED), e.getMessage());
    }

    @Test
    @DisplayName("Antes, a∧b∧…∧i daba el error de maximo de variables; ahora falla en la primera letra no permitida")
    void nineLettersFailOnFirstInvalidVariable() {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class,
                () -> json("a∧b∧c∧d∧e∧f∧g∧h∧i"));
        assertEquals("Variable no permitida 'a' en la posición 1. " + ALLOWED, e.getMessage());
    }

    @Test
    @DisplayName("Las 8 variables de la interfaz (p a w) juntas se aceptan")
    void acceptsAllKeypadVariables() {
        assertTrue(json("p∧q∧r∧s∧t∧u∧v∧w").startsWith("{\"varCount\":8,"));
    }

    @Test
    @DisplayName("Limite explicito de variables distintas: con maximo 2, p∧q∧r se rechaza")
    void rejectsMoreVariablesThanTheLimit() {
        ExpressionException e = assertThrows(ExpressionException.class,
                () -> TableGenerator.generate("p∧q∧r", 2));
        assertEquals("La expresión tiene 3 variables distintas; el máximo permitido es 2.", e.getMessage());
    }

    @Test
    @DisplayName("El limite cuenta variables distintas, no apariciones")
    void limitCountsDistinctVariables() {
        assertEquals(2, TableGenerator.generate("p∧q∧p∧q", 2).variables().size());
    }
}
