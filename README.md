# Simulador de Tablas de Verdad

[![CI](https://github.com/juovvar/simulador/actions/workflows/ci.yml/badge.svg)](https://github.com/juovvar/simulador/actions/workflows/ci.yml)

Aplicación web de un simulador de tablas de verdad. El proyecto está desarrollado en **Java puro** utilizando el servidor HTTP embebido nativo del JDK y una interfaz ligera maquetada con **HTML5, CSS3 vanilla y JavaScript (ES6+)**. No tiene dependencias en tiempo de ejecución.

---

## Tecnologías Utilizadas

* **Lenguaje:** Java 21
* **Gestor de Construcción:** Apache Maven (incluido mediante Maven Wrapper)
* **Servidor Web:** `com.sun.net.httpserver.HttpServer` (Servidor HTTP nativo de Java)
* **Frontend:** HTML5, CSS3 vanilla y JavaScript (ES6+)
* **Pruebas:** JUnit 5 y cobertura con JaCoCo (solo en tiempo de pruebas)
* **Integración continua:** GitHub Actions

---

## Requisitos

* **JDK 21** (por ejemplo, Eclipse Temurin 21).
* No hace falta instalar Maven: el repositorio incluye el **Maven Wrapper** (`mvnw` / `mvnw.cmd`), que descarga la versión correcta la primera vez.
* Opcional: **Docker** para ejecutar la aplicación en un contenedor.

Todos los comandos se ejecutan dentro de la carpeta `SimuladorTablasVerdad/`.

---

## Compilar y probar

```bash
cd SimuladorTablasVerdad
./mvnw verify          # Windows: mvnw.cmd verify (cmd) o .\mvnw.cmd verify (PowerShell)
```

`verify` compila, ejecuta todas las pruebas, genera el jar en `target/simulador-app.jar` y el reporte de cobertura en `target/site/jacoco/index.html`.

## Ejecutar en local

```bash
java -jar target/simulador-app.jar
```

Luego abre <http://localhost:8080>.

## Ejecutar con Docker

```bash
docker build -t simulador SimuladorTablasVerdad
docker run --rm -p 8080:8080 simulador
```

La imagen compila con el mismo Maven Wrapper y se ejecuta con un JRE 21 y un usuario sin privilegios.

---

## Configuración

| Variable de entorno | Valor por defecto | Descripción |
|---|---|---|
| `PORT` | `8080` | Puerto HTTP (1–65535). |
| `RATE_LIMIT_PER_MINUTE` | `120` | Peticiones por minuto y por IP a `/api/evaluar`. Al superarlo se responde `429` con `Retry-After`. |
| `TRUST_PROXY` | `false` | Con `true`, la IP del cliente se toma del último valor de `X-Forwarded-For`. Actívalo **solo** detrás de un proxy inverso de confianza; si no, cualquiera podría falsear su IP y evadir el límite. |

Límites del servidor HTTP (protección ante clientes lentos), configurables con `-D`:

| Propiedad | Valor por defecto |
|---|---|
| `sun.net.httpserver.maxReqTime` | `10` (segundos para recibir la petición) |
| `sun.net.httpserver.maxRspTime` | `10` (segundos para enviar la respuesta) |
| `sun.net.httpserver.maxReqHeaders` | `50` |

Ejemplo: `PORT=9090 java -Dsun.net.httpserver.maxReqTime=5 -jar target/simulador-app.jar`

---

## Sintaxis de las expresiones

### Decisión de diseño: solo el teclado virtual

La expresión se arma **únicamente con los botones** de la interfaz (el campo de texto es de solo lectura). El backend aplica la misma regla y **rechaza a propósito** los espacios y cualquier símbolo que los botones no produzcan: no hay alias (`¬`, `!`, `&`, `->`, `⊕`… no se aceptan). Así el backend y la interfaz hablan exactamente el mismo lenguaje, incluso ante llamadas directas a la API.

Cuando algo no es válido, el error indica **qué carácter o token falló y en qué posición** (contando desde 1), por ejemplo:

* `Carácter no permitido ' ' en la posición 2.`
* `Variable no permitida 'a' en la posición 1. Variables permitidas: p, q, r, s, t, u, v, w.`
* `Delimitador ']' en la posición 3 no corresponde con '(' de la posición 1.`
* `Falta un conectivo antes de 'q' en la posición 2.`

### Operadores

De mayor a menor precedencia (se aplica antes el de mayor precedencia):

| Símbolo | Operación | Precedencia | Asociatividad |
|:---:|---|:---:|---|
| `~` | Negación | 6 | Derecha (`~~p` = `~(~p)`) |
| `∧` | Conjunción | 5 | Izquierda |
| `∨` | Disyunción | 4 | Izquierda |
| `Δ` | Disyunción exclusiva (XOR) | 3 | Izquierda |
| `→` | Condicional | 2 | **Derecha** (`p→q→r` = `p→(q→r)`) |
| `↔` | Bicondicional | 1 | Izquierda |

Ejemplos: `p∧q∨r` = `(p∧q)∨r`; `~p∧q` = `(~p)∧q`; `p→q↔r` = `(p→q)↔r`.

### Delimitadores

`( )`, `[ ]` y `{ }` agrupan igual; cada uno debe cerrar con su pareja (`[p∨q]∧{r}` es válido, `(p]` no).

### Variables y límites

* Variables: una letra minúscula entre **`p` y `w`** (`p q r s t u v w`), las mismas que ofrece la interfaz. Se definen en un único lugar del backend (`Syntax.VARIABLES`) y una prueba verifica que coincidan con los botones.
* Máximo **8 variables distintas** (256 filas) y **50 caracteres**.

### Lectura de la tabla

* Las columnas de variables van en **orden alfabético**.
* Las filas **empiezan en V**: la primera tiene todas las variables en V y la última todas en F.
* Los **pasos intermedios** (subexpresiones, sin repetir, en orden de evaluación) se muestran con el interruptor de la cabecera.

---

## API

`POST /api/evaluar` con `Content-Type: application/json` y cuerpo `{"expresion": "..."}` (máximo 1 KB).

```bash
curl -s -X POST http://localhost:8080/api/evaluar \
  -H 'Content-Type: application/json' \
  -d '{"expresion":"p∧q"}'
```

```json
{"varCount":2,"stepCount":0,"headers":["p","q","p∧q"],"rows":[["V","V","V"],["V","F","F"],["F","V","F"],["F","F","F"]]}
```

* `headers`: variables, luego pasos intermedios y al final la expresión.
* Errores: `400` con `{"error": "mensaje"}` ante una expresión o JSON inválido; `405` si no es POST; `413` si el cuerpo es muy grande; `415` si no es JSON; `429` si se supera el límite de peticiones.

---

## Estructura del Proyecto

El proyecto sigue la convención estándar de Maven:

```text
SimuladorTablasVerdad/
├── pom.xml
├── mvnw / mvnw.cmd / .mvn/              Maven Wrapper
├── Dockerfile
└── src/
    ├── main/
    │   ├── java/com/simulador/
    │   │   ├── Main.java                Arranque del servidor y configuración
    │   │   ├── handler/
    │   │   │   ├── RateLimitHandlerDecorator.java
    │   │   │   ├── SecurityHandlerDecorator.java
    │   │   │   ├── StaticFileHandler.java
    │   │   │   ├── TruthTableHandler.java   POST /api/evaluar
    │   │   │   └── TruthTableJson.java      Serialización de la tabla (contrato con app.js)
    │   │   ├── logic/
    │   │   │   ├── Syntax.java              Variables permitidas y límites
    │   │   │   ├── Operator.java            Símbolo, precedencia, asociatividad y semántica
    │   │   │   ├── Token.java / Lexer.java  Tokenización y validación con posiciones
    │   │   │   ├── Expr.java                AST (sealed interface + records)
    │   │   │   ├── Parser.java              Shunting-yard que construye el AST
    │   │   │   ├── ExpressionException.java
    │   │   │   ├── TruthTable.java          Tabla calculada (datos)
    │   │   │   └── TableGenerator.java      Genera la tabla a partir del texto
    │   │   └── util/
    │   │       ├── HttpResponses.java
    │   │       └── Json.java
    │   └── resources/static/
    │       ├── index.html
    │       ├── style.css
    │       ├── app.js
    │       └── img/
    └── test/java/com/simulador/         Pruebas JUnit 5 (lógica, API HTTP y JSON)
```

---

## Historial de cambios

Ver [CHANGELOG.md](CHANGELOG.md).

---

## Licencia

Copyright (C) 2026 Juan José Oviedo Varona

Desde la versión 3.0.0, este proyecto se distribuye bajo la licencia [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0).

Las versiones anteriores (hasta la 2.0.0) y la rama [`java`](https://github.com/juovvar/simulador/tree/java) siguen bajo la licencia MIT.

¿Necesitas usar este proyecto sin las obligaciones de la AGPL-3.0? Hay una licencia comercial disponible: escríbeme a juovvar@gmail.com
