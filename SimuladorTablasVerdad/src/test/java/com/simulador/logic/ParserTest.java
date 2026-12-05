package com.simulador.logic;

import com.simulador.logic.Expr.Binary;
import com.simulador.logic.Expr.Not;
import com.simulador.logic.Expr.Var;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.simulador.logic.Operator.AND;
import static com.simulador.logic.Operator.IMPLIES;
import static com.simulador.logic.Operator.OR;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ParserTest {

    private static final Var P = new Var('p');
    private static final Var Q = new Var('q');
    private static final Var R = new Var('r');

    private static Expr parse(String text) {
        return Parser.parse(Lexer.tokenize(text));
    }

    @Test
    @DisplayName("p∧q∨r = (p∧q)∨r")
    void precedence() {
        assertEquals(new Binary(OR, new Binary(AND, P, Q), R), parse("p∧q∨r"));
    }

    @Test
    @DisplayName("~p∧q = (~p)∧q")
    void negationBindsTightest() {
        assertEquals(new Binary(AND, new Not(P), Q), parse("~p∧q"));
    }

    @Test
    @DisplayName("~~p = ~(~p)")
    void doubleNegation() {
        assertEquals(new Not(new Not(P)), parse("~~p"));
    }

    // CAMBIO A PROPOSITO (Fase 3A): antes era Binary(IMPLIES, Binary(IMPLIES, p, q), r)
    @Test
    @DisplayName("p→q→r = p→(q→r): el condicional asocia a la derecha")
    void conditionalAssociativity() {
        assertEquals(new Binary(IMPLIES, P, new Binary(IMPLIES, Q, R)), parse("p→q→r"));
    }

    @Test
    @DisplayName("p∧q∧r = (p∧q)∧r: los demas binarios siguen asociando a la izquierda")
    void conjunctionStaysLeftAssociative() {
        assertEquals(new Binary(AND, new Binary(AND, P, Q), R), parse("p∧q∧r"));
    }

    @Test
    @DisplayName("p→q↔r = (p→q)↔r: la precedencia no cambia")
    void precedenceStillAppliesWithRightAssociativity() {
        assertEquals(new Binary(Operator.IFF, new Binary(IMPLIES, P, Q), R), parse("p→q↔r"));
    }

    @Test
    @DisplayName("[p∨q]∧{r}: corchetes y llaves agrupan igual que parentesis")
    void bracketsGroup() {
        assertEquals(new Binary(AND, new Binary(OR, P, Q), R), parse("[p∨q]∧{r}"));
    }

    @Test
    @DisplayName("pq: falta un conectivo en la posicion 2")
    void missingConnective() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> parse("pq"));

        // CAMBIO A PROPOSITO (Fase 3B): antes "Expresión mal formada: falta un conectivo antes de 'q' (posición 2)."
        assertEquals("Falta un conectivo antes de 'q' en la posición 2.", e.getMessage());
        assertEquals(2, e.position());
    }

    @Test
    @DisplayName("p[q]: el mensaje muestra el delimitador original '['")
    void messageShowsOriginalDelimiter() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> parse("p[q]"));

        // CAMBIO A PROPOSITO (Fase 3B): antes se mostraba el delimitador normalizado '('
        assertEquals("Falta un conectivo antes de '[' en la posición 2.", e.getMessage());
    }

    @Test
    @DisplayName("p∧: termina sin operando")
    void endsWithoutOperand() {
        ExpressionException e = assertThrows(ExpressionException.class, () -> parse("p∧"));

        // CAMBIO A PROPOSITO (Fase 3B): antes "Expresión mal formada: la expresión termina sin operando."
        assertEquals("La expresión termina sin operando después de '∧' en la posición 2.", e.getMessage());
        assertEquals(2, e.position());
    }
}
