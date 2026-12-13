# Mockup — Simulador de tablas de verdad, versión 3.0.0

## Objetivo

Diseñar cómo se verá el simulador de tablas de verdad después de la versión 3.0.0. Es un **rediseño incremental**: se conserva el estilo actual y solo se muestran los cambios de esta versión. Las funciones futuras se diseñarán en mockups posteriores, versión por versión.

**Principio rector: minimalista y limpio.** No agregar secciones, menús, logos, ilustraciones, colores ni elementos decorativos que no estén descritos aquí.

---

## Estilo actual (respetarlo tal cual)

### Estructura general
- Una sola columna centrada, sin menú de navegación ni barras laterales.
- Fondo plano: `#ffffff` (claro) / `#121212` (oscuro).
- Orden vertical: título → campo de expresión → teclado de botones → botones de acción → tabla → pie de página → botón de tema.

### Título
- Texto: "Simulador de tabla de verdad", centrado, en una sola línea.
- Montserrat, peso 600, tamaño adaptable (entre 1,4 rem y 2,2 rem).
- Color: `#004b87` (claro) / `#4da3ff` (oscuro).

### Campo de expresión
- Ancho 75 % de la pantalla, máximo 800 px. Alto 50 px.
- Texto de 22 px, peso 500, **centrado**.
- Fondo `#f8f9fa` (claro) / `#1e1e1e` (oscuro). Borde 1 px `#e0e0e0` / `#333333`. Radio 8 px. Sombra muy suave.
- Al enfocar: borde azul `rgb(51, 102, 204)` con un halo azul suave.
- Texto de ejemplo cuando está vacío: "Ingrese la proposición lógica...".

### Teclado de botones
- Botones de 40 × 40 px, radio 10 px, separados 8 px, centrados en filas que se acomodan al ancho.
- Fondo `#e9ecef` (claro) / `#2d2d2d` (oscuro). Texto de 15 px, peso 600.
- Sombra suave en relieve (estilo neumórfico discreto).
- Al pasar el mouse: fondo `#004884` y texto claro `#EFF3F5`.

### Botones de acción (debajo del teclado, centrados)
1. **Borrar todo:** 42 × 42 px, fondo rosado `#ffeded`, ícono de papelera roja. Al pasar el mouse: fondo `#be204a`.
2. **Generar tabla:** fondo azul `#1b4591`, texto blanco "Generar tabla", Montserrat 600, 15 px, alto 42 px, radio 8 px.
3. **Retroceder:** 42 × 42 px, mismo estilo gris del teclado, ícono de borrar un carácter.

### Tabla de verdad
- Tarjeta con radio 14 px, borde fino, sombra suave, alto máximo del 70 % de la pantalla con desplazamiento interno.
- Fondo de la tarjeta: `#ffffff` (claro) / `#151a22` (oscuro).
- **Encabezado fijo** al desplazar: fondo azul `#1b4591` (claro) / `#3a6fd8` (oscuro), texto blanco, 13 px, peso 600.
- **Celda superior izquierda:** contiene un interruptor pequeño tipo *switch* (26 × 15 px), **sin texto**. Muestra u oculta los pasos intermedios.
- **Primera columna:** número de fila, gris, 11,5 px.
- **Columnas de variables:** nombre en cursiva en el encabezado; fondo sutil (`#f9fafc` / `#171d26`).
- **Columnas de pasos intermedios:** encabezado de 12,5 px, peso 500; separadores verticales sutiles; la primera tiene un separador un poco más marcado.
- **Columna de resultado:** fija a la derecha, fondo `#f1f5fc` / `#172033`, con los valores dentro de "píldoras" (radio 7 px, fondo tenue del color del valor). Cuando se ven los pasos, tiene una sombra sutil a la izquierda.
- **Valores:** "V" en verde `#15803d` / `#4ade80` y "F" en rojo `#c0352b` / `#fb7d72`, en negrita. Píldoras con fondo `#e6f5eb` / `rgba(74,222,128,.13)` para V y `#fcebe9` / `rgba(251,125,114,.13)` para F.
- Filas alternas con un fondo apenas distinto; fila resaltada al pasar el mouse.
- Tipografía de la tabla: la del sistema (system-ui), números tabulares.

### Mensaje de error
- Debajo de los botones de acción, centrado, Montserrat 600, 14 px, color rojo oscuro (`darkred`). Se mantiene igual en esta versión.

### Pie de página
- Centrado, gris, 0,85 rem.
- Línea 1: "Creado por **juovvar**" (enlace).
- Línea 2, más pequeña y tenue: "© 2026 juovvar · Licencia AGPL-3.0" (enlace subrayado).
- Debajo, el botón de tema: un emoji pequeño, 💡 en modo claro y 🔌 en modo oscuro, sin fondo.

### Tipografías
- Títulos y botón principal: Montserrat 600.
- Texto general: Work Sans, 13 px.
- Tabla: tipografía del sistema.

---

## Cambios de la versión 3.0.0 que debe mostrar el mockup

### 1. El campo se puede escribir con el teclado
- Visualmente es el mismo campo, pero ahora editable: debe verse el **cursor de texto** cuando está enfocado.
- Mientras se escribe, los sinónimos se convierten en símbolos: `->` pasa a `→`, `&` a `∧`, `|` a `∨`, etc. El mockup debe mostrar un campo ya convertido.
- **Variante opcional para evaluar:** una línea de ayuda muy discreta debajo del campo (gris, 12 px), por ejemplo: "Puedes escribir -> <-> & | ! o usar los botones". Mostrar el diseño con y sin esta línea para decidir.

### 2. Teclado con colores por grupo
Solo cambia el **color del símbolo**; el fondo, la forma y el efecto al pasar el mouse siguen iguales.

| Grupo | Botones (en este orden) | Claro | Oscuro | Estilo |
|---|---|---|---|---|
| Agrupación | `(` `[` `{` `}` `]` `)` | `#5f6b7c` | `#8d99aa` | normal |
| Conectivos | `~` `∧` `∨` `Δ` `→` `↔` | `#1b4591` | `#4da3ff` | normal |
| Variables | `p` `q` `r` `s` `t` `u` `w` `x` | `#6d28d9` | `#c4b5fd` | cursiva |

**La variable `v` desaparece** de los botones (se confundía con `∨`) y se reemplaza por `x`.

### 3. Pasos intermedios visibles por defecto
La tabla aparece con el interruptor **encendido** y las columnas de pasos intermedios visibles.

### 4. Licencia en el pie
El pie dice "Licencia AGPL-3.0" en lugar de "Licencia MIT".

---

## Estados a diseñar

Usar siempre la expresión de ejemplo `(p∧q)→r`.

| # | Estado | Qué se ve |
|---|---|---|
| A | **Vacío** | Campo vacío con su texto de ejemplo, teclado, botones de acción, pie. Sin tabla. |
| B | **Escribiendo** | Campo enfocado con cursor, mostrando `(p∧q)→` (ya convertido). Sin tabla. |
| C | **Tabla generada** | Campo con `(p∧q)→r` y la tabla completa con los pasos visibles. |
| D | **Error** | Campo con `p∧` y, debajo de los botones, el mensaje: "La expresión termina sin operando después de '∧' en la posición 2." |

### Datos exactos de la tabla del estado C

Columnas: `#`, `p`, `q`, `r`, `p ∧ q` (paso intermedio), `(p∧q)→r` (resultado).

| # | p | q | r | p ∧ q | (p∧q)→r |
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
| 1 | Escritorio (1440 px) | A, B, C, D | Claro |
| 2 | Escritorio (1440 px) | C | Oscuro |
| 3 | Celular (390 px) | A, C | Claro |
| 4 | Celular (390 px) | C | Oscuro |

En celular, cuidar especialmente:
- Que los 20 botones del teclado se acomoden en filas ordenadas, sin desbordarse.
- Que la tabla con pasos intermedios se desplace horizontalmente dentro de su tarjeta, con la columna de resultado siempre visible a la derecha.

---

## Fuera de alcance de este mockup

No dibujar nada de esto (se diseñará en versiones futuras, si se decide hacerlo):
- Selector de idioma.
- Sección explicativa o de contenido debajo de la herramienta.
- Enlaces de donación o de afiliados.
- Modo 1/0, exportar, copiar, compartir, historial o clasificación de tautologías.

**Única previsión:** la celda superior izquierda del encabezado de la tabla, donde está el interruptor, debe tener espacio para que más adelante quepa un segundo control pequeño junto a él, sin rediseñar la tabla.
