package com.simulador.logic;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

/**
 * Calcula la tabla de verdad de una expresion. No sabe nada de HTTP ni de JSON.
 */
public final class TableGenerator {

    private TableGenerator() {
    }

    public static TruthTable generate(String rawExpression) {
        return generate(rawExpression, Syntax.MAX_VARIABLES);
    }

    // Con las variables p-w el limite de 8 no se alcanza desde la entrada; este parametro permite probarlo
    static TruthTable generate(String rawExpression, int maxVariables) {
        // Validacion del alfabeto, longitud y delimitadores
        List<Token> tokens = Lexer.tokenize(rawExpression);

        // Variables distintas en orden alfabetico (columnas de la tabla)
        List<Character> vars = distinctVariables(tokens);
        if (vars.isEmpty()) {
            throw new ExpressionException("La expresión debe contener al menos una variable proposicional.");
        }

        // Control de consumo de RAM (2^n filas), tambien ante llamadas directas a la API
        if (vars.size() > maxVariables) {
            throw new ExpressionException("La expresión tiene " + vars.size()
                    + " variables distintas; el máximo permitido es " + maxVariables + ".");
        }

        Expr root = Parser.parse(tokens);

        // Pasos intermedios: subexpresiones sin duplicados, en orden de evaluacion (sin variables ni la raiz)
        List<Expr> steps = intermediateSteps(root);

        int numRows = 1 << vars.size();
        List<TruthTable.Row> rows = new ArrayList<>(numRows);
        Map<Character, Boolean> assignment = new HashMap<>();
        for (int i = 0; i < numRows; i++) {
            // La variable de la izquierda cambia mas despacio; el bit 0 significa V (la tabla empieza en V)
            List<Boolean> values = new ArrayList<>(vars.size());
            for (int j = 0; j < vars.size(); j++) {
                int shift = vars.size() - 1 - j;
                boolean value = ((i >> shift) & 1) == 0;
                assignment.put(vars.get(j), value);
                values.add(value);
            }

            List<Boolean> stepValues = new ArrayList<>(steps.size());
            for (Expr step : steps) {
                stepValues.add(step.evaluate(assignment));
            }
            rows.add(new TruthTable.Row(values, stepValues, root.evaluate(assignment)));
        }

        List<String> labels = steps.stream().map(Expr::label).toList();
        return new TruthTable(vars, labels, rawExpression, rows);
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
