package com.simulador.logic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class OperatorTest {

    // Tabla de verdad completa de cada binario: izquierda, derecha y resultado
    @ParameterizedTest(name = "{0}({1}, {2}) = {3}")
    @CsvSource({
            "AND, true, true, true", "AND, true, false, false", "AND, false, true, false", "AND, false, false, false",
            "OR, true, true, true", "OR, true, false, true", "OR, false, true, true", "OR, false, false, false",
            "XOR, true, true, false", "XOR, true, false, true", "XOR, false, true, true", "XOR, false, false, false",
            "IMPLIES, true, true, true", "IMPLIES, true, false, false", "IMPLIES, false, true, true", "IMPLIES, false, false, true",
            "IFF, true, true, true", "IFF, true, false, false", "IFF, false, true, false", "IFF, false, false, true"
    })
    void binaryTruthTables(Operator op, boolean left, boolean right, boolean expected) {
        assertEquals(expected, op.apply(left, right));
    }

    @Test
    @DisplayName("NOT es el unico unario y no se evalua con apply")
    void notIsUnary() {
        assertTrue(Operator.NOT.isUnary());
        for (Operator op : Operator.values()) {
            if (op != Operator.NOT) assertFalse(op.isUnary(), op.name());
        }
        assertThrows(UnsupportedOperationException.class, () -> Operator.NOT.apply(true, true));
    }

    @Test
    @DisplayName("fromSymbol: reconoce los simbolos de los botones y nada mas")
    void fromSymbol() {
        assertEquals(Optional.of(Operator.NOT), Operator.fromSymbol('~'));
        assertEquals(Optional.of(Operator.AND), Operator.fromSymbol('∧'));
        assertEquals(Optional.of(Operator.OR), Operator.fromSymbol('∨'));
        assertEquals(Optional.of(Operator.XOR), Operator.fromSymbol('Δ'));
        assertEquals(Optional.of(Operator.IMPLIES), Operator.fromSymbol('→'));
        assertEquals(Optional.of(Operator.IFF), Operator.fromSymbol('↔'));
        assertEquals(Optional.empty(), Operator.fromSymbol('⊕'));
        assertEquals(Optional.empty(), Operator.fromSymbol('¬'));
    }

    @Test
    @DisplayName("Precedencia estricta: ~ > ∧ > ∨ > Δ > → > ↔")
    void precedenceOrder() {
        Operator[] order = {Operator.NOT, Operator.AND, Operator.OR, Operator.XOR, Operator.IMPLIES, Operator.IFF};
        for (int i = 1; i < order.length; i++) {
            assertTrue(order[i - 1].precedence() > order[i].precedence(), order[i - 1] + " > " + order[i]);
        }
    }

    @Test
    @DisplayName("Asociatividad: ~ y → a la derecha; ∧, ∨, Δ y ↔ a la izquierda")
    void associativity() {
        assertEquals(Operator.Associativity.RIGHT, Operator.NOT.associativity());
        // CAMBIO A PROPOSITO (Fase 3A): → paso de LEFT a RIGHT
        assertEquals(Operator.Associativity.RIGHT, Operator.IMPLIES.associativity());
        assertEquals(Operator.Associativity.LEFT, Operator.AND.associativity());
        assertEquals(Operator.Associativity.LEFT, Operator.OR.associativity());
        assertEquals(Operator.Associativity.LEFT, Operator.XOR.associativity());
        assertEquals(Operator.Associativity.LEFT, Operator.IFF.associativity());
    }
}
