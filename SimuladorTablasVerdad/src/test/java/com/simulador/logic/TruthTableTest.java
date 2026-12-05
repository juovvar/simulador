package com.simulador.logic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * La tabla como datos, sin pasar por JSON.
 */
class TruthTableTest {

    @Test
    @DisplayName("p∧q: variables, sin pasos, 4 filas empezando en V")
    void conjunction() {
        TruthTable table = TableGenerator.generate("p∧q");

        assertEquals(List.of('p', 'q'), table.variables());
        assertEquals(List.of(), table.steps());
        assertEquals("p∧q", table.expression());
        assertEquals(4, table.rows().size());
        assertEquals(new TruthTable.Row(List.of(true, true), List.of(), true), table.rows().get(0));
        assertEquals(new TruthTable.Row(List.of(true, false), List.of(), false), table.rows().get(1));
    }

    @Test
    @DisplayName("~(p∨q): el paso p ∨ q se calcula fila por fila")
    void stepsAreEvaluated() {
        TruthTable table = TableGenerator.generate("~(p∨q)");

        assertEquals(List.of("p ∨ q"), table.steps());
        TruthTable.Row last = table.rows().get(3);
        assertEquals(List.of(false, false), last.values());
        assertEquals(List.of(false), last.steps());
        assertTrue(last.result());
        assertFalse(table.rows().get(0).result());
    }

    @Test
    @DisplayName("La tabla es inmutable: sus listas no se pueden modificar")
    void isImmutable() {
        TruthTable table = TableGenerator.generate("p");

        assertThrows(UnsupportedOperationException.class, () -> table.rows().clear());
        assertThrows(UnsupportedOperationException.class, () -> table.rows().get(0).values().clear());
    }

    @Test
    @DisplayName("Una expresion invalida sigue lanzando ExpressionException (400 en HTTP)")
    void invalidExpression() {
        assertThrows(ExpressionException.class, () -> TableGenerator.generate("p∧"));
    }
}
