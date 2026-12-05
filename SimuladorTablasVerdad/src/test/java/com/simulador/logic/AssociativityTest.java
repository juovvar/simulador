package com.simulador.logic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.simulador.logic.Tables.json;
import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Caracterizacion de la asociatividad: hoy todos los conectivos binarios agrupan a la IZQUIERDA.
 */
class AssociativityTest {

    @Test
    @DisplayName("p→q→r se agrupa hoy como (p→q)→r: la fila F,F,F da F")
    void conditionalIsLeftAssociative() {
        assertEquals("{\"varCount\":3,\"stepCount\":1,\"headers\":[\"p\",\"q\",\"r\",\"p → q\",\"p→q→r\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\",\"V\",\"V\"],[\"V\",\"V\",\"F\",\"V\",\"F\"],"
                        + "[\"V\",\"F\",\"V\",\"F\",\"V\"],[\"V\",\"F\",\"F\",\"F\",\"V\"],"
                        + "[\"F\",\"V\",\"V\",\"V\",\"V\"],[\"F\",\"V\",\"F\",\"V\",\"F\"],"
                        + "[\"F\",\"F\",\"V\",\"V\",\"V\"],[\"F\",\"F\",\"F\",\"V\",\"F\"]]}",
                json("p→q→r"));
    }

    @Test
    @DisplayName("p∧q∧r se agrupa como (p∧q)∧r")
    void conjunctionIsLeftAssociative() {
        assertEquals("{\"varCount\":3,\"stepCount\":1,\"headers\":[\"p\",\"q\",\"r\",\"p ∧ q\",\"p∧q∧r\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\",\"V\",\"V\"],[\"V\",\"V\",\"F\",\"V\",\"F\"],"
                        + "[\"V\",\"F\",\"V\",\"F\",\"F\"],[\"V\",\"F\",\"F\",\"F\",\"F\"],"
                        + "[\"F\",\"V\",\"V\",\"F\",\"F\"],[\"F\",\"V\",\"F\",\"F\",\"F\"],"
                        + "[\"F\",\"F\",\"V\",\"F\",\"F\"],[\"F\",\"F\",\"F\",\"F\",\"F\"]]}",
                json("p∧q∧r"));
    }

    @Test
    @DisplayName("p↔q↔r se agrupa como (p↔q)↔r")
    void biconditionalIsLeftAssociative() {
        assertEquals("{\"varCount\":3,\"stepCount\":1,\"headers\":[\"p\",\"q\",\"r\",\"p ↔ q\",\"p↔q↔r\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\",\"V\",\"V\"],[\"V\",\"V\",\"F\",\"V\",\"F\"],"
                        + "[\"V\",\"F\",\"V\",\"F\",\"F\"],[\"V\",\"F\",\"F\",\"F\",\"V\"],"
                        + "[\"F\",\"V\",\"V\",\"F\",\"F\"],[\"F\",\"V\",\"F\",\"F\",\"V\"],"
                        + "[\"F\",\"F\",\"V\",\"V\",\"V\"],[\"F\",\"F\",\"F\",\"V\",\"F\"]]}",
                json("p↔q↔r"));
    }

    @Test
    @DisplayName("pΔqΔr se agrupa como (pΔq)Δr")
    void exclusiveOrIsLeftAssociative() {
        assertEquals("{\"varCount\":3,\"stepCount\":1,\"headers\":[\"p\",\"q\",\"r\",\"p Δ q\",\"pΔqΔr\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\",\"F\",\"V\"],[\"V\",\"V\",\"F\",\"F\",\"F\"],"
                        + "[\"V\",\"F\",\"V\",\"V\",\"F\"],[\"V\",\"F\",\"F\",\"V\",\"V\"],"
                        + "[\"F\",\"V\",\"V\",\"V\",\"F\"],[\"F\",\"V\",\"F\",\"V\",\"V\"],"
                        + "[\"F\",\"F\",\"V\",\"F\",\"V\"],[\"F\",\"F\",\"F\",\"F\",\"F\"]]}",
                json("pΔqΔr"));
    }
}
