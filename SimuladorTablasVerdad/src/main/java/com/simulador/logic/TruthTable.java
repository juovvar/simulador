package com.simulador.logic;

import java.util.List;
import java.util.Objects;

/**
 * Tabla de verdad ya calculada, sin formato de salida (el JSON lo arma la capa HTTP).
 *
 * @param variables  variables en orden alfabetico (una columna cada una)
 * @param steps      etiquetas de los pasos intermedios, en orden de evaluacion
 * @param expression texto original de la expresion (encabezado de la columna de resultado)
 * @param rows       filas en orden: la primera con todas las variables en V y la ultima con todas en F
 */
public record TruthTable(List<Character> variables, List<String> steps, String expression, List<Row> rows) {

    public TruthTable {
        variables = List.copyOf(variables);
        steps = List.copyOf(steps);
        Objects.requireNonNull(expression, "expression");
        rows = List.copyOf(rows);
    }

    /**
     * @param values valor de cada variable, en el mismo orden que {@link TruthTable#variables()}
     * @param steps  valor de cada paso intermedio, en el mismo orden que {@link TruthTable#steps()}
     * @param result valor de la expresion completa
     */
    public record Row(List<Boolean> values, List<Boolean> steps, boolean result) {
        public Row {
            values = List.copyOf(values);
            steps = List.copyOf(steps);
        }
    }
}
