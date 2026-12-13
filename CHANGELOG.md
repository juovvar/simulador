# Changelog

Todos los cambios relevantes del proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

## [No publicado]

### Cambiado
- La licencia del proyecto pasa de MIT a **AGPL-3.0**. Las versiones hasta la 2.0.0 y la rama `java` siguen bajo MIT.

### Eliminado
- El backend Java de la rama `main`. Se conserva en la rama `java`, que sigue desplegada en Render.

## [2.0.0] - 2026-12-04

### Cambiado (incompatible)
- El condicional `→` ahora es **asociativo a la derecha**: `p→q→r` se evalúa como `p→(q→r)` (antes `(p→q)→r`). Cambia el resultado de las expresiones con `→` encadenado sin paréntesis; por ejemplo, la fila `p=F, q=F, r=F` de `p→q→r` pasa de F a V.
- El backend acepta **solo las variables `p`–`w`**, las mismas que ofrece la interfaz. Antes aceptaba cualquier letra `a`–`z` mediante llamadas directas a la API.
- Los **mensajes de error** indican el carácter o token que falló y su posición, por ejemplo `Carácter no permitido ' ' en la posición 2.` en lugar de los mensajes genéricos anteriores.
- El límite de variables se informa con la cantidad encontrada: `La expresión tiene N variables distintas; el máximo permitido es 8.`

### Corregido
- El parser JSON del cuerpo de la petición rechaza escapes unicode con signo (por ejemplo `\u+041`), que antes se aceptaban.

### Agregado
- Pruebas automatizadas con JUnit 5: caracterización del comportamiento, lexer, parser, operadores, API HTTP, JSON y coherencia entre el teclado virtual y el backend.
- Reporte de cobertura con JaCoCo (`target/site/jacoco/index.html`).
- Integración continua con GitHub Actions: compilación, pruebas y construcción de la imagen Docker.
- Maven Wrapper (Maven 3.9.16) para compilar sin instalar Maven.
- README con instrucciones de compilación, ejecución, configuración y sintaxis.

### Interno
- Fuente única de operadores (`Operator`: símbolo, precedencia, asociatividad y semántica) y de variables y límites (`Syntax`).
- El parser construye un AST (`sealed interface Expr` con records) con el mismo algoritmo shunting-yard; se eliminaron la evaluación RPN duplicada y el código muerto.
- La tabla se calcula como datos (`TruthTable`) y el JSON se arma en la capa HTTP (`TruthTableJson`), con escape de todas las cadenas.
- Build reproducible: `maven.compiler.release=21`, versiones de plugins fijadas y jar con nombre estable (`simulador-app.jar`) usado por el Dockerfile.

### Eliminado
- Configuración del IDE (`.idea/`) del repositorio; `.gitignore` único en la raíz.

## [1.1.0]

- Versión estable inicial publicada (commit `74a4ca7`).

[2.0.0]: https://github.com/juovvar/simulador/compare/74a4ca7...v2.0.0
