package com.simulador.logic;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * El teclado virtual (static/index.html) y el alfabeto del backend deben coincidir.
 * Si alguien agrega un boton o cambia Syntax.VARIABLES sin tocar el otro lado, esta prueba falla.
 */
class KeypadConsistencyTest {

    // <button ... btn-symbol ... data-symbol="X">X</button>
    private static final Pattern BUTTON = Pattern.compile(
            "<button[^>]*class=\"[^\"]*\\bbtn-symbol\\b[^\"]*\"[^>]*data-symbol=\"([^\"]*)\"[^>]*>([^<]*)</button>");

    private record Button(String symbol, String text) {
    }

    private static List<Button> buttons;

    @BeforeAll
    static void readKeypad() throws IOException {
        try (InputStream in = KeypadConsistencyTest.class.getResourceAsStream("/static/index.html")) {
            assertNotNull(in, "static/index.html no esta en el classpath");
            String html = new String(in.readAllBytes(), StandardCharsets.UTF_8);
            buttons = new ArrayList<>();
            Matcher m = BUTTON.matcher(html);
            while (m.find()) {
                buttons.add(new Button(m.group(1), m.group(2).strip()));
            }
        }
    }

    @Test
    @DisplayName("El teclado tiene los 20 botones de simbolos")
    void keypadHasAllButtons() {
        assertEquals(20, buttons.size(), buttons.toString());
    }

    @Test
    @DisplayName("Cada boton muestra exactamente el simbolo que inserta")
    void visibleTextMatchesInsertedSymbol() {
        for (Button b : buttons) {
            assertEquals(b.symbol(), b.text(), "boton con data-symbol=" + b.symbol());
        }
    }

    @Test
    @DisplayName("Cada simbolo del teclado es un solo caracter que el backend acepta")
    void everySymbolIsAccepted() {
        for (Button b : buttons) {
            assertEquals(1, b.symbol().length(), b.symbol());
            assertTrue(Lexer.isAlphabetSymbol(b.symbol().charAt(0)), "el backend rechaza " + b.symbol());
        }
    }

    @Test
    @DisplayName("Los botones de variables son exactamente Syntax.VARIABLES, en el mismo orden")
    void variableButtonsMatchBackend() {
        StringBuilder variables = new StringBuilder();
        for (Button b : buttons) {
            if (Character.isLetter(b.symbol().charAt(0)) && Operator.fromSymbol(b.symbol().charAt(0)).isEmpty()) {
                variables.append(b.symbol());
            }
        }
        assertEquals(Syntax.VARIABLES, variables.toString());
    }
}
