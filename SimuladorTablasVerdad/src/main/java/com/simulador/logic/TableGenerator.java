package com.simulador.logic;

import com.simulador.util.Json;

import java.util.*;

public class TableGenerator {

    // Maximo de variables proposicionales (8 variables = 256 filas)
    private static final int MAX_VARIABLES = 8;

    public static String generateJsonTable(String rawExpression) {
        // Validaciones de seguridad estrictas antes de procesar
        Evaluator.validateStrict(rawExpression);

        // Normaliza unicamente delimitadores ([ { a ()
        String cleanExpr = Evaluator.normalizeDelimiters(rawExpression);

        // Extraccion de variables
        List<Character> vars = Evaluator.extractVariables(cleanExpr);
        if (vars.isEmpty()) {
            throw new IllegalArgumentException("La expresión debe contener al menos una variable proposicional.");
        }

        // Control de consumo de RAM (Maximo 8 variables = 256 filas)
        if (vars.size() > MAX_VARIABLES) {
            throw new IllegalArgumentException("El simulador admite un máximo de " + MAX_VARIABLES + " variables proposicionales.");
        }

        List<String> rpn = Evaluator.toRPN(cleanExpr);

        // Pasos intermedios: indice de columna por token RPN (-1 = variable o resultado final)
        List<String> stepLabels = new ArrayList<>();
        int[] stepOf = buildSteps(rpn, stepLabels);
        int stepCount = stepLabels.size();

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
        for (String label : stepLabels) {
            json.append("\"").append(Json.escape(label)).append("\",");
        }
        json.append("\"").append(Json.escape(rawExpression)).append("\"],");

        // Construccion de filas: variables, pasos intermedios y resultado
        json.append("\"rows\":[");
        Map<Character, Boolean> varMap = new HashMap<>();
        boolean[] steps = new boolean[stepCount];
        for (int i = 0; i < numRows; i++) {
            json.append("[");

            for (int j = 0; j < vars.size(); j++) {
                int shift = vars.size() - 1 - j;
                boolean val = ((i >> shift) & 1) == 0;
                varMap.put(vars.get(j), val);

                json.append("\"").append(val ? "V" : "F").append("\",");
            }

            boolean result = evaluateWithSteps(rpn, varMap, stepOf, steps);
            for (boolean step : steps) {
                json.append("\"").append(step ? "V" : "F").append("\",");
            }
            json.append("\"").append(result ? "V" : "F").append("\"");

            json.append("]").append(i < numRows - 1 ? "," : "");
        }
        json.append("]}");

        return json.toString();
    }

    private static boolean isVariable(String token) {
        return token.length() == 1 && token.charAt(0) >= 'a' && token.charAt(0) <= 'z';
    }

    // Reconstruye el texto de cada subexpresion desde el RPN, sin duplicados y en orden de evaluacion
    private static int[] buildSteps(List<String> rpn, List<String> labels) {
        int[] stepOf = new int[rpn.size()];
        Map<String, Integer> seen = new LinkedHashMap<>();
        Deque<String> text = new ArrayDeque<>();
        Deque<Boolean> binary = new ArrayDeque<>();
        int last = rpn.size() - 1;

        for (int k = 0; k < rpn.size(); k++) {
            String token = rpn.get(k);
            String label;
            boolean isBinary;

            if (isVariable(token)) {
                stepOf[k] = -1;
                text.push(token);
                binary.push(false);
                continue;
            } else if (token.equals("~")) {
                if (text.isEmpty()) throw new IllegalArgumentException("Operando faltante para ~");
                label = "~" + wrap(text.pop(), binary.pop());
                isBinary = false;
            } else {
                if (text.size() < 2) throw new IllegalArgumentException("Expresión mal formada.");
                String b = wrap(text.pop(), binary.pop());
                String a = wrap(text.pop(), binary.pop());
                label = a + " " + token + " " + b;
                isBinary = true;
            }

            text.push(label);
            binary.push(isBinary);

            // La raiz es la columna de resultado, no un paso intermedio
            if (k == last) {
                stepOf[k] = -1;
            } else {
                Integer idx = seen.get(label);
                if (idx == null) {
                    idx = labels.size();
                    seen.put(label, idx);
                    labels.add(label);
                }
                stepOf[k] = idx;
            }
        }
        return stepOf;
    }

    private static String wrap(String label, boolean isBinary) {
        return isBinary ? "(" + label + ")" : label;
    }

    // Evalua el RPN guardando el valor de cada paso intermedio en 'steps'
    private static boolean evaluateWithSteps(List<String> rpn, Map<Character, Boolean> values,
                                             int[] stepOf, boolean[] steps) {
        Deque<Boolean> stack = new ArrayDeque<>();

        for (int k = 0; k < rpn.size(); k++) {
            String token = rpn.get(k);
            boolean value;

            if (isVariable(token)) {
                stack.push(values.get(token.charAt(0)));
                continue;
            } else if (token.equals("~")) {
                if (stack.isEmpty()) throw new IllegalArgumentException("Operando faltante para ~");
                value = !stack.pop();
            } else {
                if (stack.size() < 2) throw new IllegalArgumentException("Expresión mal formada.");
                boolean b = stack.pop();
                boolean a = stack.pop();
                switch (token) {
                    case "∧": value = a && b; break;
                    case "∨": value = a || b; break;
                    case "Δ": value = a != b; break;
                    case "→": value = !a || b; break;
                    case "↔": value = a == b; break;
                    default: throw new IllegalArgumentException("Operador desconocido: " + token);
                }
            }

            stack.push(value);
            if (stepOf[k] >= 0) {
                steps[stepOf[k]] = value;
            }
        }

        if (stack.size() != 1) {
            throw new IllegalArgumentException("Sintaxis de expresión inválida.");
        }
        return stack.pop();
    }
}
