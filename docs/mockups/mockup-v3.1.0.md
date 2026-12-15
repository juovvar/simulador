# Mockup — Simulador de tablas de verdad, versión 3.1.0

> Versión definitiva. El diseño está en `docs/mockups/mockup-v3.1.0.html`.

## Objetivo

Diseñar cómo se verá el simulador de tablas de verdad en la versión 3.1.0. Es un **rediseño incremental**: el diseño actual es el de la versión 3.0.1. Se adjunta `mockup-v3.0.0.html` como referencia, pero la 3.0.1 cambió 2 cosas que el mockup adjunto no muestra (ver «Diseño actual»). Lo demás se conserva tal cual. Solo se agregan o ajustan los elementos de esta versión.

**Principio rector: minimalista y limpio.** No agregar secciones, menús, logos, ilustraciones, colores ni elementos decorativos que no estén descritos aquí.

---

## Diseño actual (versión 3.0.1, respetarlo)

- **Estructura:** una sola columna centrada, sin menú. Orden: título → campo de expresión → teclado de botones → botones de acción → tabla → pie de página → botón de tema.
- **Fondo:** `#ffffff` (claro) / `#121212` (oscuro).
- **Título:** "Simulador de tabla de verdad", peso 600, azul `#004b87` (claro) / `#4da3ff` (oscuro).
- **Campo:** ancho 75 %, máximo 800 px, alto 50 px, texto de 22 px centrado, radio 8 px, fondo `#f8f9fa` / `#1e1e1e`. Se puede escribir con el teclado.
- **Teclado:** 20 botones de 40 × 40 px, radio 10 px, fondo `#e9ecef` / `#2d2d2d`, en 3 grupos. En escritorio van en una fila; en celular, en filas de 6 · 6 · 4 · 4.

  | Grupo | Botones | Claro | Oscuro | Estilo |
  |---|---|---|---|---|
  | Agrupación | `(` `[` `{` `}` `]` `)` | `#5f6b7c` | `#8d99aa` | normal |
  | Conectivos | `~` `∧` `∨` `Δ` `→` `↔` | `#1b4591` | `#4da3ff` | normal |
  | Variables | `p` `q` `r` `s` `t` `u` `w` `x` | `#6d28d9` | `#c4b5fd` | cursiva |

- **Botones de acción:** borrar todo (rosado `#ffeded`, ícono de papelera roja), "Generar tabla" (azul `#1b4591`, texto blanco) y retroceder (gris, ícono de borrar un carácter).
- **Tabla:** tarjeta con radio 14 px y encabezado azul fijo (`#1b4591` / `#3a6fd8`). En la celda superior izquierda, un interruptor sin texto, encendido en verde (`#5fd08a` / `#4ade80`), que muestra los pasos intermedios. Valores "V" en verde (`#15803d` / `#4ade80`) y "F" en rojo (`#c0352b` / `#fb7d72`). Columna de resultado fija a la derecha, con los valores en "píldoras".
- **Encabezados de la tabla (cambio de la 3.0.1):** todos, incluido el del resultado, llevan un espacio a cada lado de los conectivos binarios: `(p ∧ q) → r`, no `(p∧q)→r`. En celular (hasta 650 px) se parten en varias líneas, solo después de un conectivo, con un ancho máximo de 120 px para los pasos y 128 px para la columna de resultado. En escritorio van en una sola línea.
- **Mensaje de error (cambio de la 3.0.1):** rojo `#c0352b` (claro) / `#fb7d72` (oscuro), los mismos rojos de la tabla, debajo del campo.
- **Pie de página:** centrado, gris, pequeño. "Creado por **juovvar**" y debajo "© 2026 juovvar · Licencia AGPL-3.0". Debajo, el botón de tema (💡 claro / 🔌 oscuro).

---

## Alcance de la 3.1.0

### 1. Clasificación de la expresión

Cuando se genera la tabla, se indica si la expresión es:

| Clasificación | Cuándo | Color de la etiqueta |
|---|---|---|
| **Tautología** | El resultado es V en todas las filas | Verde (`#15803d` / `#4ade80`) |
| **Contradicción** | El resultado es F en todas las filas | Rojo (`#c0352b` / `#fb7d72`) |
| **Contingencia** | Hay filas V y filas F | Azul (`#1b4591` / `#4da3ff`) |

- Se muestra como **una etiqueta tipo píldora**, con el mismo estilo que las píldoras V/F de la columna de resultado: radio 7 px, fondo tenue del color y texto del color en negrita.
- **Ubicación:** justo debajo de la tarjeta de la tabla, centrada.

### 2. Sección explicativa debajo de la herramienta

Contenido de texto para quien llega desde Google, debajo de la tabla y antes del pie de página. Debe verse **claramente secundaria** a la herramienta: se descubre al desplazarse, sin competir con el simulador.

- Ancho máximo 800 px, alineada a la izquierda, separada de la herramienta por un espacio generoso o una línea fina.
- Texto de 15–16 px, interlineado cómodo. Subtítulos en peso 600, con el azul del título.
- Bloques:
  1. **¿Qué es una tabla de verdad?** — 1 párrafo corto.
  2. **Conectivos** — una tabla sencilla, sin el estilo de la tabla del simulador (sin encabezado azul), con 4 columnas: símbolo, nombre, cómo escribirlo con el teclado (todos los sinónimos que acepta el simulador), cuándo es verdadero.

     | Símbolo | Nombre | Se escribe con | Es verdadero cuando |
     |---|---|---|---|
     | `~` | Negación | `~` `!` `¬` | p es falso |
     | `∧` | Conjunción | `&` `^` | p y q son verdaderos |
     | `∨` | Disyunción | `\|` `v` `V` | al menos uno es verdadero |
     | `Δ` | Disyunción exclusiva | solo el botón Δ | exactamente uno es verdadero |
     | `→` | Condicional | `->` `=>` | p es falso o q es verdadero |
     | `↔` | Bicondicional | `<->` `<=>` | p y q tienen el mismo valor |

  3. **Ejemplos** — 3 expresiones que se pueden tocar para cargarlas en el simulador: `p∨~p` (tautología), `p∧~p` (contradicción) y `(p∧q)→r` (contingencia). Se muestran como botones discretos tipo chip, con el estilo de los botones del teclado pero más anchos.

### 3. Pie de página con enlace de donación

Agregar una línea discreta al pie, con el mismo estilo gris y pequeño:
"¿Te sirvió? Invítame un café ☕" (enlace subrayado, igual que el de la licencia).

**Botón de tema:** igual que en el diseño actual: solo el ícono (💡 / 🔌), sin círculo ni fondo, con el mismo tamaño y posición, en los 2 temas y en todas las pantallas.

### 4. Ajustes de legibilidad

- **Íconos de los botones de acción:** se mantienen los SVG de papelera y retroceso, que toman el color del texto de su botón.
- **Ícono de retroceso en tema oscuro:** hoy se ve oscuro sobre el botón gris. Debe verse claro, con el mismo tono que el texto de los botones en tema oscuro.
- **Campo vacío:** muestra el texto de ayuda "Ingrese la proposición lógica...", centrado, en gris (`#8a9099` claro / `#6f7680` oscuro), con el mismo tamaño de letra del campo (22 px). El cursor va centrado, encima del texto de ayuda, porque el texto del campo está centrado. Aplica en escritorio y celular, en los 2 temas.

### 5. Tipografía

Se usa la **fuente del sistema** (`system-ui`) en todas las pantallas. Se eliminan las declaraciones de Montserrat y Work Sans, y no se carga Google Fonts.

---

## Estados a diseñar

| # | Estado | Qué se ve |
|---|---|---|
| A | **Vacío con contenido** | Campo vacío con el texto de ayuda y el cursor centrado, teclado, botones de acción y, debajo, la sección explicativa completa; luego el pie con el enlace de donación. Sin tabla. |
| C1 | **Tautología** | Campo con `p∨~p`, tabla con pasos visibles y la etiqueta "Tautología". |
| C2 | **Contradicción** | Campo con `p∧~p`, tabla y la etiqueta "Contradicción". |
| C3 | **Contingencia** | Campo con `(p∧q)→r`, tabla y la etiqueta "Contingencia". |
| D | **Error** | Campo con `p∧` y el mensaje "La expresión termina sin operando después de '∧' en la posición 2." con el rojo actual. |

### Datos exactos de las tablas

**C1 — `p∨~p`** (columnas `#`, `p`, `~p`, `p ∨ ~p`)

| # | p | ~p | p ∨ ~p |
|---|---|---|---|
| 1 | V | F | V |
| 2 | F | V | V |

**C2 — `p∧~p`** (columnas `#`, `p`, `~p`, `p ∧ ~p`)

| # | p | ~p | p ∧ ~p |
|---|---|---|---|
| 1 | V | F | F |
| 2 | F | V | F |

**C3 — `(p∧q)→r`** (columnas `#`, `p`, `q`, `r`, `p ∧ q`, `(p ∧ q) → r`)

| # | p | q | r | p ∧ q | (p ∧ q) → r |
|---|---|---|---|---|---|
| 1 | V | V | V | V | V |
| 2 | V | V | F | V | F |
| 3 | V | F | V | F | V |
| 4 | V | F | F | F | V |
| 5 | F | V | V | F | V |
| 6 | F | V | F | F | V |
| 7 | F | F | V | F | V |
| 8 | F | F | F | F | V |

---

## Pantallas y temas

| Prioridad | Pantalla | Estados | Temas |
|---|---|---|---|
| 1 | Escritorio (1440 px) | A, C1, C2, C3, D | Claro |
| 2 | Escritorio (1440 px) | C3 y D | Oscuro (aquí se ve el ícono de retroceso corregido) |
| 3 | Celular (390 px) | A y C3 | Claro |
| 4 | Celular (390 px) | C3 | Oscuro |

En celular, cuidar especialmente:
- Que la tabla de conectivos de la sección explicativa no se desborde (puede desplazarse dentro de su contenedor o apilarse).
- Que los chips de ejemplo se acomoden en filas.
- Que la etiqueta de clasificación no quede tapada por el desplazamiento horizontal de la tabla.

---

## Fuera de alcance de este mockup

No dibujar nada de esto (se diseñará en versiones futuras, si se decide hacerlo):
- Selector de idioma.
- Enlaces de afiliados.
- Modo 1/0, exportar, copiar, compartir o historial.

**Previsión que se mantiene:** la celda superior izquierda del encabezado de la tabla conserva espacio para un segundo control pequeño junto al interruptor.
