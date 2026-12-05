package com.simulador.handler;

import com.simulador.logic.TruthTable;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class TruthTableJsonTest {

    @Test
    @DisplayName("Formato exacto del contrato con app.js")
    void writesContractFormat() {
        TruthTable table = new TruthTable(List.of('p'), List.of("~p"), "~~p", List.of(
                new TruthTable.Row(List.of(true), List.of(false), true),
                new TruthTable.Row(List.of(false), List.of(true), false)));

        assertEquals("{\"varCount\":1,\"stepCount\":1,\"headers\":[\"p\",\"~p\",\"~~p\"],"
                        + "\"rows\":[[\"V\",\"F\",\"V\"],[\"F\",\"V\",\"F\"]]}",
                TruthTableJson.write(table));
    }

    @Test
    @DisplayName("Todas las cadenas se escapan (comillas, barra invertida y saltos de linea)")
    void escapesAllStrings() {
        // Por la API no pueden llegar estos caracteres; se construye la tabla a mano para probar el escape
        TruthTable table = new TruthTable(List.of('"'), List.of("a\\b"), "x\ny", List.of(
                new TruthTable.Row(List.of(true), List.of(true), true)));

        assertEquals("{\"varCount\":1,\"stepCount\":1,\"headers\":[\"\\\"\",\"a\\\\b\",\"x\\ny\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\"]]}",
                TruthTableJson.write(table));
    }
}
