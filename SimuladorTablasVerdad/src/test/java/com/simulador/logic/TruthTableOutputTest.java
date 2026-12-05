package com.simulador.logic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.simulador.logic.Tables.json;
import static com.simulador.logic.Tables.rows;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Caracterizacion: JSON exacto que produce hoy el generador (contrato con app.js).
 * Los valores esperados se obtuvieron ejecutando el codigo actual.
 */
class TruthTableOutputTest {

    @Test
    @DisplayName("p∧q: conjuncion, sin pasos intermedios")
    void conjunction() {
        assertEquals("{\"varCount\":2,\"stepCount\":0,\"headers\":[\"p\",\"q\",\"p∧q\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\"],[\"V\",\"F\",\"F\"],[\"F\",\"V\",\"F\"],[\"F\",\"F\",\"F\"]]}",
                json("p∧q"));
    }

    @Test
    @DisplayName("p→q: condicional")
    void conditional() {
        assertEquals("{\"varCount\":2,\"stepCount\":0,\"headers\":[\"p\",\"q\",\"p→q\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\"],[\"V\",\"F\",\"F\"],[\"F\",\"V\",\"V\"],[\"F\",\"F\",\"V\"]]}",
                json("p→q"));
    }

    @Test
    @DisplayName("pΔq: Δ es la disyuncion exclusiva (XOR)")
    void exclusiveOr() {
        assertEquals("{\"varCount\":2,\"stepCount\":0,\"headers\":[\"p\",\"q\",\"pΔq\"],"
                        + "\"rows\":[[\"V\",\"V\",\"F\"],[\"V\",\"F\",\"V\"],[\"F\",\"V\",\"V\"],[\"F\",\"F\",\"F\"]]}",
                json("pΔq"));
    }

    @Test
    @DisplayName("~(p∨q)↔(~p∧~q): pasos intermedios sin duplicados, en orden de evaluacion; tautologia")
    void deMorganWithSteps() {
        assertEquals("{\"varCount\":2,\"stepCount\":5,"
                        + "\"headers\":[\"p\",\"q\",\"p ∨ q\",\"~(p ∨ q)\",\"~p\",\"~q\",\"~p ∧ ~q\",\"~(p∨q)↔(~p∧~q)\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\",\"F\",\"F\",\"F\",\"F\",\"V\"],"
                        + "[\"V\",\"F\",\"V\",\"F\",\"F\",\"V\",\"F\",\"V\"],"
                        + "[\"F\",\"V\",\"V\",\"F\",\"V\",\"F\",\"F\",\"V\"],"
                        + "[\"F\",\"F\",\"F\",\"V\",\"V\",\"V\",\"V\",\"V\"]]}",
                json("~(p∨q)↔(~p∧~q)"));
    }

    @Test
    @DisplayName("~~p: la doble negacion es valida y ~p aparece como paso")
    void doubleNegation() {
        assertEquals("{\"varCount\":1,\"stepCount\":1,\"headers\":[\"p\",\"~p\",\"~~p\"],"
                        + "\"rows\":[[\"V\",\"F\",\"V\"],[\"F\",\"V\",\"F\"]]}",
                json("~~p"));
    }

    @Test
    @DisplayName("p sola: la variable se repite como columna de resultado")
    void singleVariable() {
        assertEquals("{\"varCount\":1,\"stepCount\":0,\"headers\":[\"p\",\"p\"],"
                        + "\"rows\":[[\"V\",\"V\"],[\"F\",\"F\"]]}",
                json("p"));
    }

    @Test
    @DisplayName("~p: la raiz no se repite como paso intermedio")
    void singleNegation() {
        assertEquals("{\"varCount\":1,\"stepCount\":0,\"headers\":[\"p\",\"~p\"],"
                        + "\"rows\":[[\"V\",\"F\"],[\"F\",\"V\"]]}",
                json("~p"));
    }

    @Test
    @DisplayName("q∧p: las columnas de variables van en orden alfabetico, no de aparicion")
    void variablesInAlphabeticalOrder() {
        assertEquals("{\"varCount\":2,\"stepCount\":0,\"headers\":[\"p\",\"q\",\"q∧p\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\"],[\"V\",\"F\",\"F\"],[\"F\",\"V\",\"F\"],[\"F\",\"F\",\"F\"]]}",
                json("q∧p"));
    }

    @Test
    @DisplayName("p∧q∨r se agrupa como (p∧q)∨r: ∧ tiene mas precedencia que ∨")
    void andBindsTighterThanOr() {
        String json = json("p∧q∨r");
        assertEquals(rows(json("(p∧q)∨r")), rows(json));
        assertTrue(json.contains("\"headers\":[\"p\",\"q\",\"r\",\"p ∧ q\",\"p∧q∨r\"]"), json);
    }

    @Test
    @DisplayName("~p∧q se agrupa como (~p)∧q: ~ tiene la mayor precedencia")
    void notBindsTighterThanAnd() {
        assertEquals(rows(json("(~p)∧q")), rows(json("~p∧q")));
    }

    @Test
    @DisplayName("[p∨q]∧{r}: [ ] y { } valen como parentesis; el resultado conserva el texto original")
    void bracketsAndBraces() {
        assertEquals("{\"varCount\":3,\"stepCount\":1,\"headers\":[\"p\",\"q\",\"r\",\"p ∨ q\",\"[p∨q]∧{r}\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\",\"V\",\"V\"],[\"V\",\"V\",\"F\",\"V\",\"F\"],"
                        + "[\"V\",\"F\",\"V\",\"V\",\"V\"],[\"V\",\"F\",\"F\",\"V\",\"F\"],"
                        + "[\"F\",\"V\",\"V\",\"V\",\"V\"],[\"F\",\"V\",\"F\",\"V\",\"F\"],"
                        + "[\"F\",\"F\",\"V\",\"F\",\"F\"],[\"F\",\"F\",\"F\",\"F\",\"F\"]]}",
                json("[p∨q]∧{r}"));
    }

    @Test
    @DisplayName("8 variables: 256 filas; la primera todo V y la ultima todo F")
    void eightVariablesRowOrder() {
        String json = json("p∧q∧r∧s∧t∧u∧v∧w");

        assertTrue(json.startsWith("{\"varCount\":8,\"stepCount\":6,"), json);
        // Cada fila (y el arreglo de headers) empieza con ["
        int arrays = json.split("\\[\"", -1).length - 1;
        assertEquals(1 + 256, arrays);
        assertTrue(json.contains("\"rows\":[[\"V\",\"V\",\"V\",\"V\",\"V\",\"V\",\"V\",\"V\","), "primera fila");
        assertTrue(json.endsWith("[\"F\",\"F\",\"F\",\"F\",\"F\",\"F\",\"F\",\"F\",\"F\",\"F\",\"F\",\"F\",\"F\",\"F\",\"F\"]]}"),
                "ultima fila");
    }
}
