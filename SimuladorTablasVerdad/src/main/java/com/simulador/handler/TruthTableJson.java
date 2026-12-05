package com.simulador.handler;

import com.simulador.logic.TruthTable;
import com.simulador.util.Json;

import java.util.List;

/**
 * Serializa una {@link TruthTable} con el formato que consume app.js:
 * {"varCount":n,"stepCount":m,"headers":[variables..., pasos..., expresion],"rows":[["V","F",...],...]}
 * Todas las cadenas pasan por el escape JSON; el cliente las muestra como texto, no como HTML.
 */
public final class TruthTableJson {

    private TruthTableJson() {
    }

    public static String write(TruthTable table) {
        int columns = table.variables().size() + table.steps().size() + 1;
        StringBuilder json = new StringBuilder(table.rows().size() * columns * 5 + 256);

        json.append("{\"varCount\":").append(table.variables().size())
                .append(",\"stepCount\":").append(table.steps().size())
                .append(",\"headers\":[");
        for (Character variable : table.variables()) {
            json.append(Json.quote(String.valueOf(variable))).append(',');
        }
        for (String step : table.steps()) {
            json.append(Json.quote(step)).append(',');
        }
        json.append(Json.quote(table.expression())).append("],\"rows\":[");

        List<TruthTable.Row> rows = table.rows();
        for (int i = 0; i < rows.size(); i++) {
            TruthTable.Row row = rows.get(i);
            json.append('[');
            for (boolean value : row.values()) {
                json.append(truth(value)).append(',');
            }
            for (boolean value : row.steps()) {
                json.append(truth(value)).append(',');
            }
            json.append(truth(row.result())).append(']');
            if (i < rows.size() - 1) {
                json.append(',');
            }
        }
        return json.append("]}").toString();
    }

    private static String truth(boolean value) {
        return value ? "\"V\"" : "\"F\"";
    }
}
