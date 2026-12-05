package com.simulador.logic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.simulador.logic.Tables.json;
import static com.simulador.logic.Tables.rows;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Asociatividad de los conectivos binarios.
 * Desde la version 2.0.0 el condicional (→) agrupa a la DERECHA; los demas siguen agrupando a la izquierda
 * (son asociativos en valor de verdad, asi que solo cambiaria el texto de los pasos).
 */
class AssociativityTest {

    // CAMBIO A PROPOSITO (Fase 3A): antes p→q→r era (p→q)→r, el paso era "p → q" y la fila F,F,F daba F.
    @Test
    @DisplayName("p→q→r se agrupa como p→(q→r): la fila F,F,F da V")
    void conditionalIsRightAssociative() {
        assertEquals("{\"varCount\":3,\"stepCount\":1,\"headers\":[\"p\",\"q\",\"r\",\"q → r\",\"p→q→r\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\",\"V\",\"V\"],[\"V\",\"V\",\"F\",\"F\",\"F\"],"
                        + "[\"V\",\"F\",\"V\",\"V\",\"V\"],[\"V\",\"F\",\"F\",\"V\",\"V\"],"
                        + "[\"F\",\"V\",\"V\",\"V\",\"V\"],[\"F\",\"V\",\"F\",\"F\",\"V\"],"
                        + "[\"F\",\"F\",\"V\",\"V\",\"V\"],[\"F\",\"F\",\"F\",\"V\",\"V\"]]}",
                json("p→q→r"));
    }

    @Test
    @DisplayName("p→q→r→s = p→(q→(r→s))")
    void longConditionalChainIsRightAssociative() {
        String json = json("p→q→r→s");

        assertEquals(rows(json("p→(q→(r→s))")), rows(json));
        assertTrue(json.contains("\"headers\":[\"p\",\"q\",\"r\",\"s\",\"r → s\",\"q → (r → s)\",\"p→q→r→s\"]"), json);
    }

    @Test
    @DisplayName("Con parentesis explicitos, (p→q)→r conserva la agrupacion a la izquierda")
    void explicitParenthesesStillWork() {
        String json = json("(p→q)→r");

        assertTrue(json.contains("\"headers\":[\"p\",\"q\",\"r\",\"p → q\",\"(p→q)→r\"]"), json);
        assertTrue(json.endsWith("[\"F\",\"F\",\"F\",\"V\",\"F\"]]}"), "fila F,F,F da F");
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
