package com.simulador.logic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.simulador.logic.Tables.json;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

/**
 * Caracterizacion de las variables: hoy el backend acepta cualquier letra a-z,
 * aunque la interfaz solo ofrece p-w.
 */
class VariablesTest {

    @Test
    @DisplayName("a∧b se acepta hoy, aunque la interfaz no tiene esas letras")
    void acceptsLettersOutsideKeypad() {
        assertEquals("{\"varCount\":2,\"stepCount\":0,\"headers\":[\"a\",\"b\",\"a∧b\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\"],[\"V\",\"F\",\"F\"],[\"F\",\"V\",\"F\"],[\"F\",\"F\",\"F\"]]}",
                json("a∧b"));
    }

    @Test
    @DisplayName("9 variables distintas se rechazan (maximo 8)")
    void rejectsMoreThanEightVariables() {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class,
                () -> json("a∧b∧c∧d∧e∧f∧g∧h∧i"));
        assertEquals("El simulador admite un máximo de 8 variables proposicionales.", e.getMessage());
    }
}
