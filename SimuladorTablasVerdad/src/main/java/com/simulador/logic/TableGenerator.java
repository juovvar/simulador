package com.simulador.logic;

import com.simulador.util.Json;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

public final class TableGenerator {

    private TableGenerator() {
    }

    public static String generateJsonTable(String rawExpression) {
        // Validacion del alfabeto, longitud y delimitadores
        List<Token> tokens = Lexer.tokenize(rawExpression);

        // Variables distintas en orden alfabetico (columnas de la tabla)
        List<Character> vars = distinctVariables(tokens);
        if (vars.isEmpty()) {
            throw new ExpressionException("La expresión debe contener al menos una variable proposicional.");
        }

        // Control de consumo de RAM (2^n filas)
        if (vars.size() > Syntax.MAX_VARIABLES) {
            throw new ExpressionException("El simulador admite un máximo de " + Syntax.MAX_VARIABLES + " variables proposicionales.");
        }

        Expr root = Parser.parse(tokens);

        // Pasos intermedios: subexpresiones sin duplicados, en orden de evaluacion (sin variables ni la raiz)
        List<Expr> steps = intermediateSteps(root);
        int stepCount = steps.size();

        int numRows = 1 << vars.size();

        StringBuilder json = new StringBuilder(numRows * (vars.size() + stepCount + 1) * 5 + 256);
        json.append("{");
        json.append("\"varCount\":").append(vars.size()).append(",");
        json.append("\"stepCount\":").append(stepCount).append(",");

        // Construye encabezados con escape JSON; el cliente los renderiza como texto, no como HTML
        json.append("\"headers\":[");
        for (Character var : vars) {
            json.append("\"").append(var).append("\",");
        }
        for (Expr step : steps) {
            json.append("\"").append(Json.escape(step.label())).append("\",");
        }
        json.append("\"").append(Json.escape(rawExpression)).append("\"],");

        // Construccion de filas: variables, pasos intermedios y resultado
        json.append("\"rows\":[");
        Map<Character, Boolean> varMap = new HashMap<>();
        for (int i = 0; i < numRows; i++) {
            json.append("[");

            // La variable de la izquierda cambia mas despacio; el bit 0 significa V (la tabla empieza en V)
            for (int j = 0; j < vars.size(); j++) {
                int shift = vars.size() - 1 - j;
                boolean val = ((i >> shift) & 1) == 0;
                varMap.put(vars.get(j), val);

                json.append("\"").append(val ? "V" : "F").append("\",");
            }

            for (Expr step : steps) {
                json.append("\"").append(step.evaluate(varMap) ? "V" : "F").append("\",");
            }
            json.append("\"").append(root.evaluate(varMap) ? "V" : "F").append("\"");

            json.append("]").append(i < numRows - 1 ? "," : "");
        }
        json.append("]}");

        return json.toString();
    }

    private static List<Character> distinctVariables(List<Token> tokens) {
        Set<Character> vars = new TreeSet<>();
        for (Token t : tokens) {
            if (t.kind() == Token.Kind.VARIABLE) {
                vars.add(t.symbol());
            }
        }
        return new ArrayList<>(vars);
    }

    // Recorrido en post-orden (hijos antes que el padre): el mismo orden en que se evalua la expresion
    static List<Expr> intermediateSteps(Expr root) {
        Set<Expr> steps = new LinkedHashSet<>();
        collect(root, steps);
        steps.remove(root);
        return List.copyOf(steps);
    }

    private static void collect(Expr e, Set<Expr> steps) {
        switch (e) {
            case Expr.Var v -> {
                // Las variables ya tienen su propia columna
            }
            case Expr.Not(Expr operand) -> {
                collect(operand, steps);
                steps.add(e);
            }
            case Expr.Binary(Operator op, Expr left, Expr right) -> {
                collect(left, steps);
                collect(right, steps);
                steps.add(e);
            }
        }
    }
}
