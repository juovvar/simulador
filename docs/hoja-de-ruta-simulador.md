# Hoja de ruta — Simulador de tablas de verdad

Este archivo es para Claude Code. Contiene las reglas de trabajo, las decisiones ya tomadas y las tareas en orden de importancia.

**Cómo se usa:**
1. Abrir Claude Code en el repositorio, en **modo plan**.
2. Pedir: *"Lee `docs/hoja-de-ruta-simulador.md` y propón el plan para la Fase N"*.
3. Juan revisa y ajusta el plan.
4. Con el plan aprobado, pasar a **modo auto** para que escriba el código.
5. Al terminar la fase, Claude Code entrega los comandos de Git y el mensaje de commit; Juan los ejecuta en Git Bash.

---

## Reglas obligatorias para Claude Code

1. **Prohibido ejecutar cualquier comando de Git o de GitHub CLI**: `git status`, `git add`, `git commit`, `git push`, `git pull`, `git branch`, `git checkout`, `git switch`, `git tag`, `git merge`, `git stash`, `git restore`, `git reset`, `gh`, ni ningún otro, aunque sea de solo lectura. Juan maneja Git manualmente desde Git Bash.
2. Cuando haga falta una operación de Git, **escribir los comandos en un bloque de código** para que Juan los copie y ejecute, explicando qué hace cada uno.
3. Al cerrar cada fase, **proponer el mensaje de commit en inglés**, con el estilo de los commits del repositorio.
4. Trabajar en la rama que Juan indique. No asumir ramas.
5. **El código JavaScript siempre va repartido en varios archivos** (módulos ES), con una responsabilidad por archivo.
6. Comentarios en español, con el mismo estilo que el código actual.
7. **No agregar dependencias externas sin preguntar.** Las pruebas usan el ejecutor nativo de Node (`node --test`).
8. Antes de dar una fase por terminada: ejecutar las pruebas, verificar la página en un servidor local y reportar el resultado.

> **Nota para Juan:** para que la regla 1 se cumpla aunque Claude Code esté en modo auto, agrega esta regla de permisos en `.claude/settings.local.json` del repositorio (ese archivo no se sube a GitHub):
>
> ```json
> {
>   "permissions": {
>     "deny": ["Bash(git:*)", "Bash(gh:*)"]
>   }
> }
> ```

---

## Contexto del proyecto

- Repositorio: `juovvar/simulador`. Última versión publicada: **3.0.1** (etiqueta `v3.0.1`). La 2.0.0 (etiqueta `v2.0.0`) es la última versión Java.
- **Rama `main`** (donde se trabaja la 3.0.0):
  - Ya **no tiene el backend Java**, ni Maven, ni Docker, ni workflow de CI.
  - Solo queda el frontend en `SimuladorTablasVerdad/src/main/resources/static/`: `index.html`, `app.js`, `style.css`, `img/`. Hoy no funciona por sí solo, porque `app.js` todavía llama a `POST /api/evaluar` y dibuja la respuesta `{ varCount, stepCount, headers, rows }`.
  - Licencia **AGPL-3.0** ya aplicada: `LICENSE`, pie de página, sección de licencia en el README y entrada en el CHANGELOG bajo `[No publicado]`.
  - El README todavía describe el proyecto Java: hay que reescribirlo (ver 1.6).
- **Rama `java`**: la versión 2.0.0 completa en **Java 21** sin frameworks, con Maven Wrapper, Dockerfile, 85 pruebas JUnit 5 y CI en GitHub Actions. Desplegada en **Render** (plan gratuito, auto-deploy "After CI Checks Pass"). Licencia MIT. Congelada.
  - Lógica en `SimuladorTablasVerdad/src/main/java/com/simulador/logic/`: `Syntax`, `Operator`, `Token`, `Lexer`, `Parser` (shunting-yard que arma un AST), `Expr` (sealed interface con records), `TableGenerator`, `TruthTable`, `ExpressionException`. Solo usa `java.util`.
  - Pruebas en `SimuladorTablasVerdad/src/test/java/com/simulador/`.
- `.github/portfolio.json` alimenta el portafolio de Juan (nombre, descripción y tecnologías del proyecto).

### Cómo consulta Claude Code el código Java

Como Claude Code no puede usar Git, no puede leer la rama `java` directamente. Antes de la Fase 1, **Juan** crea una copia de solo consulta en una carpeta hermana:

```bash
git worktree add ../simulador-java java
```

Claude Code lee el código y las pruebas Java desde `../simulador-java/` **sin modificar nada ahí**. Al terminar la 3.0.0, Juan la quita con:

```bash
git worktree remove ../simulador-java
```

---

## Decisiones ya tomadas

- El simulador pasa a ser un **sitio 100 % estático**: la evaluación se hace en el navegador con JavaScript. Sin servidor, sin cuentas, sin base de datos.
- La versión Java se conserva en una **rama `java`**, desplegada en Render como demo de portafolio, **congelada** (solo correcciones de seguridad) y con licencia **MIT**.
- `main` usa licencia **AGPL-3.0** (ya aplicada). Las versiones hasta la 2.0.0 y la rama `java` siguen bajo MIT.
- **Reglas de entrada por teclado:**
  - Los espacios se ignoran.
  - Sinónimos que se convierten **mientras se escribe**, mostrando el símbolo en el campo:

    | Símbolo | Sinónimos |
    |---|---|
    | `~` | `!`, `¬` |
    | `∧` | `&`, `^` |
    | `∨` | `\|`, `v`, `V` |
    | `→` | `->`, `=>` |
    | `↔` | `<->`, `<=>` |
    | `Δ` | sin sinónimo |

  - No se aceptan palabras (`AND`, `OR`, `NOT`): generan ambigüedad con las variables.
  - Mayúsculas y minúsculas son la misma variable; se muestra en minúscula.
  - Variables: **cualquier letra de la `a` a la `z` excepto la `v`**, con un máximo de **8 variables distintas**.
- **Teclado de botones:** la variable `v` se reemplaza por `x`. Botones de variables: `p q r s t u w x`.
- **Colores del teclado por grupo** (solo el color del símbolo):

  | Grupo | Claro | Oscuro | Estilo |
  |---|---|---|---|
  | Conectivos | `#1b4591` | `#4da3ff` | normal |
  | Agrupación | `#5f6b7c` | `#8d99aa` | normal |
  | Variables | `#6d28d9` | `#c4b5fd` | cursiva |

- Los **pasos intermedios** se muestran **activados por defecto**. El interruptor se queda sin texto.
- **Alcance por versión:** la 3.0.0 tiene un alcance mínimo fijo. Lo que entra en cada versión siguiente se decide justo antes de desarrollarla, con un mockup incremental cuando haya cambios de interfaz.

---

## Fase 0 — Rama `java` (casi terminada)

**Ya hecho por Juan:**
- ✅ Rama `java` creada desde `main`, con todo el historial.
- ✅ CI de la rama `java` configurado para ejecutarse también en `push` a `java`.
- ✅ Render despliega desde `java`, con auto-deploy "After CI Checks Pass". Verificado en línea.
- ✅ Etiqueta `v2.0.0` creada.
- ✅ Backend Java retirado de `main`.
- ✅ Licencia AGPL-3.0 aplicada en `main`.

**Pendiente (cambio pequeño en la rama `java`):**
1. Juan crea una rama temporal desde `java` (Claude Code entrega los comandos).
2. Claude Code agrega al `index.html` de esa rama:
   - `<meta name="robots" content="noindex">`, para que Google no la indexe y no compita con el sitio principal.
   - Una franja discreta arriba: "Versión Java (demo de portafolio)". El enlace a la versión actual se agrega cuando exista el dominio definitivo.
3. Juan hace commit y push, y abre un pull request **hacia `java`** (no hacia `main`). El CI lo prueba y, al fusionar, Render despliega solo si las pruebas pasan.

**El `<link rel="canonical">` hacia el dominio definitivo queda pendiente** hasta que exista el dominio.

---

## Fase 1 — Versión 3.0.0 (alcance mínimo, en este orden) ✅ terminada

**Estado:** ✅ terminada. La 3.0.0 está en `main` (ver `CHANGELOG.md`) y publicada en GitHub Pages.

Se trabaja en una rama nueva desde `main` (por ejemplo `v3`), que Juan crea.

**Referencia visual:** `docs/mockups/mockup-v3.0.0.html` muestra cómo debe verse la interfaz al terminar esta fase, y `docs/mockups/mockup-v3.0.0.md` explica el diseño. Ante cualquier duda de apariencia (colores, espacios, estados), el mockup manda. Es solo una referencia: no copiar su código tal cual al sitio, sino aplicar el diseño sobre `index.html`, `style.css` y `app.js`.

### 1.1 Migrar el evaluador a JavaScript

Objetivo: **el mismo comportamiento que la versión Java**, ahora en el navegador.

- Portar la lógica a módulos ES separados. Estructura sugerida (Claude Code puede proponer ajustes en el plan):
  - `operators.js`: conectivos, precedencia, asociatividad y semántica (equivale a `Operator`), variables y límites (equivale a `Syntax`).
  - `lexer.js`, `parser.js`, `table.js`: la lógica (equivalen a `Lexer`, `Parser` + `Expr`, `TableGenerator` + `TruthTable`).
  - `app.js`: solo la interfaz.
- Conservar:
  - La salida `{ varCount, stepCount, headers, rows }`, para que `renderTable()` no cambie.
  - Los **mensajes de error, con el mismo texto y las mismas posiciones**.
  - Los límites: 50 caracteres y 8 variables distintas.
  - `→` asociativo a la derecha y la precedencia actual: `~` > `∧` > `∨` > `Δ` > `→` > `↔`.
- Reemplazar el `fetch('/api/evaluar')` por una llamada directa a la función local.
- El código Java de referencia está en `../simulador-java/` (ver "Cómo consulta Claude Code el código Java").
- **Pruebas:** portar las pruebas de lógica de Java a `node --test` cubriendo los mismos casos (lexer, parser, operadores, expresiones, asociatividad, variables, validación de entrada, tabla y formato de salida). Las pruebas propias del servidor HTTP, JSON, seguridad y límite de peticiones no se portan.
- **Ubicación de los archivos:** el frontend sigue en `SimuladorTablasVerdad/src/main/resources/static/`, una ruta que ya no tiene sentido sin Java. Proponer en el plan la nueva estructura de carpetas (sitio, pruebas, documentación), teniendo en cuenta que el hosting estático todavía no está decidido.
- **CI:** `main` no tiene workflow. Crear uno nuevo, `.github/workflows/ci.yml`, que ejecute `node --test` en `push` a `main` y en pull requests.

### 1.2 Escribir con el teclado

Implementar las reglas de entrada de "Decisiones ya tomadas":

- Quitar `readonly` del campo.
- Crear `normalize.js` (espacios, sinónimos, mayúsculas, `v` como `∨`), con sus propias pruebas.
- La conversión ocurre mientras se escribe y **conserva la posición del cursor**. También aplica al pegar texto.
- Los botones del teclado insertan el símbolo **en la posición del cursor**, ya no solo al final.
- El botón de retroceder borra el carácter **antes del cursor**.
- La tecla **Enter** genera la tabla.
- El límite de 50 caracteres se mide sobre la expresión ya normalizada.
- Las posiciones de los mensajes de error corresponden a lo que se ve en el campo.
- Variables aceptadas: `a`–`z` sin `v`, máximo 8 distintas.

### 1.3 Teclado de botones

- Reemplazar el botón de la variable `v` por `x`.
- Agregar una clase de grupo a cada botón (`key-group`, `key-op`, `key-var`) y los colores definidos, con variables CSS en `:root` y en `body.dark-mode`.
- Mantener el efecto actual al pasar el mouse.
- Ajustar la prueba de coherencia del teclado: los botones deben ser un **subconjunto** de los símbolos y variables aceptados.

### 1.4 Pasos intermedios visibles por defecto

- El interruptor empieza encendido (`aria-pressed="true"`, `aria-label` "Ocultar pasos intermedios") y el contenedor de la tabla empieza con la clase `show-steps`.

### 1.5 Avisos de licencia en el código

El `LICENSE` (AGPL-3.0), el pie de página y la sección de licencia del README **ya están hechos**: no tocarlos.

- Agregar al inicio de cada archivo JavaScript nuevo un aviso de copyright: `Copyright (C) 2026 Juan José Oviedo Varona`, licencia AGPL-3.0 y enlace al repositorio.

### 1.6 Documentación

- **README:** reescribir las partes que describen el proyecto Java (compilación con Maven, Docker, estructura de carpetas Java, pruebas JUnit). Debe explicar que el proyecto ahora es estático, cómo abrirlo en local con un servidor simple (los módulos ES no funcionan abriendo el archivo directo) y cómo ejecutar las pruebas. Mencionar que la versión Java vive en la rama `java`. **Conservar sin cambios** la sección "Licencia" del final.
- **CHANGELOG:** ya existe una sección `[No publicado]` con el cambio de licencia y el retiro del backend Java. Agregar ahí lo de la 3.0.0: los cambios incompatibles (nuevas reglas de entrada y variables `a`–`z` sin `v`) y lo agregado. Al cerrar la versión, Juan decide cuándo renombrar `[No publicado]` a `[3.0.0]` con su fecha.
- **`.github/portfolio.json`:** actualizar la descripción y las tecnologías (ya no lleva Java ni Docker en `main`).

### Verificación de la Fase 1

- Todas las pruebas pasan con `node --test`.
- En un servidor local, comprobar a mano:
  - `(p∧q)→r` genera las 8 filas con los pasos visibles.
  - Escribir `(P & q) -> r` se convierte a `(p∧q)→r` y da la misma tabla.
  - `p v q` se interpreta como `p∨q`.
  - `A & B` funciona con las variables `a` y `b`.
  - `p∧` muestra el mismo error que la versión Java.
  - 9 variables distintas muestran el error de límite.
  - Tema claro y oscuro.
  - Ancho de celular. ✅ Corregido en la 3.0.1: con expresiones largas, la columna de resultado fija tapaba el resto de la tabla. Ahora los encabezados se parten en varias líneas, solo después de un conectivo, con un ancho máximo en celular. Lo cubren las pruebas de Playwright (`npm run test:e2e`, carpeta `e2e/`) en escritorio, Android, iPhone (WebKit) y Android de 360 px, que también corren en el CI.

---

## Después de la 3.0.0 (decidir antes de desarrollar cada una)

En orden de importancia sugerido. **Ninguna se desarrolla sin que Juan la apruebe primero.** Las que cambian la interfaz llevan antes su mockup incremental.

| # | Tarea | Pendiente de decidir |
|---|---|---|
| 1 | **Dominio y hosting estático** + `canonical` y enlace en la rama `java` | Nombre, estructura (raíz o subdominio, carpetas por idioma) y hosting (GitHub Pages, Cloudflare Pages o Render) |
| 2 | **SEO básico:** título descriptivo, meta descripción, datos para redes, `robots.txt`, `sitemap.xml` | Textos finales |
| 3 | **Sección explicativa** debajo de la herramienta: qué es una tabla de verdad, operadores y ejemplos | Contenido |
| 4 | **Analítica sin cookies** + página de privacidad | Herramienta (Cloudflare Web Analytics o GoatCounter) |
| 5 | ✅ **Contraste del mensaje de error:** `#c0352b` (claro) / `#fb7d72` (oscuro). Hecho en la 3.0.1, junto con la corrección de la tabla en celular | — |
| 6 | **Detalles del CSS detectados:** las fuentes Montserrat y Work Sans se declaran pero no se cargan, y las variables `--shadow-dark` y `--shadow-light` no están definidas | Cargar las fuentes o usar las del sistema |
| 7 | **Versión en inglés** (`/en/`, T/F en lugar de V/F, `hreflang`) | Estructura de traducción |
| 8 | **Clasificación:** tautología, contradicción o contingencia | Ubicación en la interfaz |
| 9 | **Modo 1/0**, con las filas en orden binario ascendente | Ubicación del control |
| 10 | **Enlace para compartir** (`?expr=...`) | — |
| 11 | **Copiar y exportar** (CSV, LaTeX) | Formatos |
| 12 | **Historial** de expresiones en `localStorage` (máximo 10, sin duplicados, botón para borrarlo) | Ubicación en la interfaz |
| 13 | **Donaciones:** enlace simple a Ko-fi en el pie + `.github/FUNDING.yml` para GitHub Sponsors | Cuentas creadas |
| 14 | **Afiliados:** 1 o 2 cursos recomendados (Coursera o Udemy vía Impact), con aviso de enlace de afiliado | Cursos y aprobación en Impact |
| 15 | **Etiquetas LibreJS** (`@license` / `@license-end`) en cada archivo JavaScript | Confirmar si se hace |
| 16 | **Portugués y ruso** | Orden y quién revisa las traducciones |
| 17 | **Funciones avanzadas:** equivalencia de 2 expresiones, validación de argumentos, NAND/NOR, FND/FNC | Cuáles y en qué orden |
| 18 | **Suite de herramientas de matemáticas discretas** (largo plazo) | — |
| 19 | **Ancho máximo del resultado en escritorio, si molesta:** con los espacios alrededor de los conectivos, la columna de resultado fija es más ancha (por ejemplo, 399 px con una expresión cerca de los 50 caracteres) y tapa más columnas al abrir la tabla. En celular ya tiene un ancho máximo | Si hace falta, y qué ancho |
