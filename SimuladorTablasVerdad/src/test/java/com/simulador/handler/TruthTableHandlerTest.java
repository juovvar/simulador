package com.simulador.handler;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Caracterizacion de la API HTTP con un servidor real en un puerto libre.
 * El cableado replica el de Main (seguridad + limite de peticiones + handler), con un limite alto.
 */
class TruthTableHandlerTest {

    private static HttpServer server;
    private static HttpClient client;
    private static URI endpoint;

    @BeforeAll
    static void startServer() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/api/evaluar", new SecurityHandlerDecorator(
                new RateLimitHandlerDecorator(new TruthTableHandler(), 1000, 60_000, false)));
        server.start();
        endpoint = URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/api/evaluar");
        client = HttpClient.newHttpClient();
    }

    @AfterAll
    static void stopServer() {
        server.stop(0);
    }

    private static HttpResponse<String> post(String contentType, String body) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(endpoint)
                .header("Content-Type", contentType)
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private static HttpResponse<String> postJson(String body) throws Exception {
        return post("application/json", body);
    }

    @Test
    @DisplayName("POST valido: 200, JSON UTF-8 y cabeceras de seguridad")
    void validExpression() throws Exception {
        HttpResponse<String> response = postJson("{\"expresion\":\"p∧q\"}");

        assertEquals(200, response.statusCode());
        assertEquals("application/json; charset=UTF-8", response.headers().firstValue("Content-Type").orElse(""));
        assertEquals("nosniff", response.headers().firstValue("X-Content-Type-Options").orElse(""));
        assertEquals("{\"varCount\":2,\"stepCount\":0,\"headers\":[\"p\",\"q\",\"p∧q\"],"
                        + "\"rows\":[[\"V\",\"V\",\"V\"],[\"V\",\"F\",\"F\"],[\"F\",\"V\",\"F\"],[\"F\",\"F\",\"F\"]]}",
                response.body());
    }

    @Test
    @DisplayName("Expresion con espacios: 400 indicando el caracter y su posicion")
    void expressionWithSpaces() throws Exception {
        HttpResponse<String> response = postJson("{\"expresion\":\"p ∧ q\"}");

        assertEquals(400, response.statusCode());
        // CAMBIO A PROPOSITO (Fase 3B): antes "Entrada no válida. Solo se permiten los símbolos del teclado virtual."
        assertEquals("{\"error\": \"Carácter no permitido ' ' en la posición 2.\"}", response.body());
    }

    @Test
    @DisplayName("Variable fuera de p-w por llamada directa a la API: 400")
    void variableOutsideKeypad() throws Exception {
        HttpResponse<String> response = postJson("{\"expresion\":\"a∧b\"}");

        assertEquals(400, response.statusCode());
        assertEquals("{\"error\": \"Variable no permitida 'a' en la posición 1. "
                + "Variables permitidas: p, q, r, s, t, u, v, w.\"}", response.body());
    }

    @Test
    @DisplayName("Objeto sin la clave expresion: 400 'vacia'")
    void missingKey() throws Exception {
        HttpResponse<String> response = postJson("{}");

        assertEquals(400, response.statusCode());
        assertEquals("{\"error\": \"La expresión no puede estar vacía.\"}", response.body());
    }

    @Test
    @DisplayName("Cuerpo que no es JSON: 400")
    void notJson() throws Exception {
        HttpResponse<String> response = postJson("no-json");

        assertEquals(400, response.statusCode());
        assertEquals("{\"error\": \"El cuerpo de la petición no es un JSON válido.\"}", response.body());
    }

    @Test
    @DisplayName("GET: 405 con Allow: POST")
    void getNotAllowed() throws Exception {
        HttpResponse<String> response = client.send(HttpRequest.newBuilder(endpoint).GET().build(),
                HttpResponse.BodyHandlers.ofString());

        assertEquals(405, response.statusCode());
        assertEquals("POST", response.headers().firstValue("Allow").orElse(""));
    }

    @Test
    @DisplayName("Content-Type distinto de JSON: 415")
    void wrongContentType() throws Exception {
        HttpResponse<String> response = post("text/plain", "{\"expresion\":\"p\"}");

        assertEquals(415, response.statusCode());
    }

    @Test
    @DisplayName("Cuerpo de mas de 1 KB: 413")
    void bodyTooLarge() throws Exception {
        String body = "{\"expresion\":\"" + "p".repeat(2000) + "\"}";
        HttpResponse<String> response = postJson(body);

        assertEquals(413, response.statusCode());
    }
}
