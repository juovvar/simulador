package com.simulador.logic;

import com.simulador.handler.TruthTableJson;

/**
 * Punto unico por el que las pruebas obtienen la tabla en JSON.
 * Si cambia la forma de generar el JSON (Fase 2B), solo cambia este archivo; los casos de prueba no.
 */
final class Tables {

    private Tables() {
    }

    static String json(String expression) {
        return TruthTableJson.write(TableGenerator.generate(expression));
    }

    // Parte "rows" del JSON, para comparar solo los valores de verdad entre expresiones equivalentes
    static String rows(String json) {
        return json.substring(json.indexOf("\"rows\":"));
    }
}
