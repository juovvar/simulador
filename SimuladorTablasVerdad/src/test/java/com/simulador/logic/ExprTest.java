package com.simulador.logic;

import com.simulador.logic.Expr.Binary;
import com.simulador.logic.Expr.Not;
import com.simulador.logic.Expr.Var;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static com.simulador.logic.Operator.AND;
import static com.simulador.logic.Operator.IMPLIES;
import static com.simulador.logic.Operator.OR;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ExprTest {

    private static final Var P = new Var('p');
    private static final Var Q = new Var('q');

    @Test
    @DisplayName("label: la negacion envuelve entre parentesis a un binario")
    void labelOfNegatedBinary() {
        assertEquals("~(p ∨ q)", new Not(new Binary(OR, P, Q)).label());
    }

    @Test
    @DisplayName("label: las negaciones de variables no llevan parentesis")
    void labelOfNegatedVariables() {
        assertEquals("~p ∧ ~q", new Binary(AND, new Not(P), new Not(Q)).label());
    }

    @Test
    @DisplayName("label: los hijos binarios van entre parentesis")
    void labelOfNestedBinary() {
        assertEquals("(p → q) → p", new Binary(IMPLIES, new Binary(IMPLIES, P, Q), P).label());
    }

    @Test
    @DisplayName("evaluate: ~(p∧q) con p=V, q=F es V")
    void evaluates() {
        Expr e = new Not(new Binary(AND, P, Q));

        assertTrue(e.evaluate(Map.of('p', true, 'q', false)));
        assertFalse(e.evaluate(Map.of('p', true, 'q', true)));
    }

    @Test
    @DisplayName("evaluate: una variable sin valor lanza ExpressionException, no NullPointerException")
    void missingVariableIsNotNpe() {
        Expr e = new Binary(AND, P, Q);

        ExpressionException ex = assertThrows(ExpressionException.class, () -> e.evaluate(Map.of('p', true)));
        assertEquals("La variable 'q' no tiene un valor asignado.", ex.getMessage());
    }

    @Test
    @DisplayName("Binary no admite el operador unario ~")
    void binaryRejectsNot() {
        assertThrows(IllegalArgumentException.class, () -> new Binary(Operator.NOT, P, Q));
    }

    @Test
    @DisplayName("Igualdad estructural: dos arboles con la misma forma son iguales (sirve para quitar pasos duplicados)")
    void structuralEquality() {
        assertEquals(new Not(new Binary(OR, P, Q)), new Not(new Binary(OR, new Var('p'), new Var('q'))));
    }
}
