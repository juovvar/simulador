package com.simulador.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

/**
 * Caracterizacion de las utilidades JSON minimas.
 * Ojo: en este archivo los escapes unicode del JSON se escriben con doble barra para que javac no los traduzca.
 */
class JsonTest {

    private static final String INVALID = "El cuerpo de la petición no es un JSON válido.";

    @Test
    @DisplayName("escape: comillas, barra invertida y saltos de linea")
    void escapesSpecialCharacters() {
        assertEquals("a\\\"b\\\\c\\n", Json.escape("a\"b\\c\n"));
    }

    @Test
    @DisplayName("escape: otros caracteres de control como \\u00XX")
    void escapesControlCharacters() {
        assertEquals("\\u0001", Json.escape("\u0001"));
    }

    @Test
    @DisplayName("escape: null se convierte en cadena vacia y los simbolos logicos no se tocan")
    void escapeNullAndUnicode() {
        assertEquals("", Json.escape(null));
        assertEquals("p∧q", Json.escape("p∧q"));
    }

    @Test
    @DisplayName("parseFlatObject: lee la clave expresion, con espacios entre tokens")
    void parsesFlatObject() {
        assertEquals(Map.of("expresion", "p∧q"), Json.parseFlatObject(" { \"expresion\" : \"p∧q\" } "));
    }

    @Test
    @DisplayName("parseFlatObject: decodifica escapes unicode (\\u2227 -> ∧)")
    void decodesUnicodeEscape() {
        assertEquals("p∧q", Json.parseFlatObject("{\"expresion\":\"p\\u2227q\"}").get("expresion"));
    }

    @Test
    @DisplayName("parseFlatObject: objeto vacio")
    void parsesEmptyObject() {
        assertEquals(Map.of(), Json.parseFlatObject("{}"));
    }

    @Test
    @DisplayName("parseFlatObject: claves duplicadas, valores no texto y basura final se rechazan")
    void rejectsInvalidJson() {
        for (String body : new String[]{
                "{\"a\":\"1\",\"a\":\"2\"}",
                "{\"expresion\":5}",
                "{\"expresion\":\"p\"} x",
                "",
                "[]"}) {
            IllegalArgumentException e = assertThrows(IllegalArgumentException.class,
                    () -> Json.parseFlatObject(body), body);
            assertEquals(INVALID, e.getMessage());
        }
    }

    // CAMBIO A PROPOSITO (Fase 3B): antes un escape con signo se aceptaba (\\u+041 se leia como 'A')
    @Test
    @DisplayName("Escapes unicode con signo o digitos no hexadecimales se rechazan")
    void rejectsMalformedUnicodeEscapes() {
        for (String escape : new String[]{"\\u+041", "\\u-001", "\\u00g1", "\\u12"}) {
            String body = "{\"k\":\"" + escape + "\"}";
            IllegalArgumentException e = assertThrows(IllegalArgumentException.class,
                    () -> Json.parseFlatObject(body), body);
            assertEquals(INVALID, e.getMessage());
        }
    }

    @Test
    @DisplayName("Escapes unicode validos, en mayusculas o minusculas, se siguen aceptando")
    void acceptsValidUnicodeEscapes() {
        assertEquals("∧A", Json.parseFlatObject("{\"k\":\"\\u2227\\u0041\"}").get("k"));
        assertEquals("ÿ", Json.parseFlatObject("{\"k\":\"\\u00FF\"}").get("k"));
    }
}
