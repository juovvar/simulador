# Mockup v3.3.0 — Calculadora de tablas de verdad

Mockup hecho con Claude Design el 17-12-2026. Resultado final: `mockup-v3.3.0.html`.
Referencia de partida: el sitio publicado (https://juovvar.github.io/simulador/, versión 3.2.0) y el código del repositorio (`site/`).

**Es solo una referencia visual.** No se copia su código: se aplica el diseño sobre `site/`.

---

## Decisiones finales

### 1. Columna del resultado

- El encabezado de la tabla es **una sola barra azul continua**: todas sus celdas tienen la misma altura, posición, color, relleno, letra y bordes.
- Ninguna celda del encabezado se parte en varias líneas, con ninguna expresión ni en ningún ancho.
- La columna del resultado es **una columna normal**: no queda fija, se desplaza con la tabla y está alineada fila por fila con las demás. Su encabezado muestra **la expresión generada completa**, en una línea, sin «…» y sin la palabra «Resultado».
- Sin franja «EXPRESIÓN» arriba de la tabla.
- Los valores del resultado van en píldora, centrada en su celda.
- Consecuencia aceptada: en el celular, con una expresión larga, hay que desplazar hacia la derecha para ver el resultado; la píldora de clasificación lo resume debajo.

### 2. Cuadrícula (variante 2-B, marcada)

- Líneas horizontales y verticales visibles en los dos temas.
- Las líneas verticales son **continuas** desde el encabezado azul hasta abajo y del **mismo gris** en todo su recorrido (un gris por tema).
- **Separadores gruesos**, del mismo gris, entre los cuatro grupos: números de fila | variables | pasos | resultado. También cuando los pasos están ocultos.

### 3. Barra de desplazamiento propia

- Delgada, dentro del borde redondeado de la tarjeta.
- La vertical empieza **exactamente** donde termina el encabezado azul, sin solaparse ni dejar hueco.
- El encabezado se ve azul de borde a borde, incluida la franja de la barra vertical, sin escalón en la esquina inferior derecha. Esa franja usa la misma medida de altura que el encabezado.
- Colores: claro `#1b45914d` (hover `#1b4591a6`), oscuro `#4da3ff40` (hover `#4da3ff8c`).
- En Chromium, `scrollbar-color` / `scrollbar-width` anulan `::-webkit-scrollbar`: hay que separarlos (por ejemplo con `@supports`). En el celular se usan las barras superpuestas del sistema.

### 4. Tamaños fluidos

- El campo de la proposición, la letra y el relleno de la tabla y la tarjeta se achican **de forma continua** (clamp(), unidades de ancho o container queries), sin saltos en 768/650/480 px.
- La letra del campo nunca baja de 16 px en el celular (iOS hace zoom).
- Solo el teclado cambia de disposición en ≤ 650 px.
- La tarjeta de la tabla toma el **ancho de su contenido** y queda centrada; solo ocupa todo el ancho cuando la tabla es más ancha que la pantalla (y ahí se desplaza).

### 5. Acciones (variante 5-A)

- La píldora de clasificación va **sola en su renglón**, centrada debajo de la tabla. Nunca en el mismo renglón que los botones.
- Debajo, la fila de botones: «Copiar enlace», «Copiar tabla», «CSV» y «LaTeX» (menú: copiar o descargar `.tex`). En el celular las etiquetas se acortan («Enlace», «Tabla»…).
- Confirmación **específica**, como un mensaje corto debajo de los botones durante unos 2 s, en un espacio reservado desde el principio (nada salta), con `aria-live="polite"`: «Enlace copiado», «Tabla copiada», «LaTeX copiado», «CSV descargado», «LaTeX descargado». Los botones no cambian de texto ni de tamaño.

### 6. Idioma (variante 6-A)

- Enlace «English» / «Español» con ícono de globo, arriba a la derecha del título. En ≤ 650 px pasa a su propia línea, alineado a la derecha.
- Versión en inglés: «Truth Table Calculator», T/F en lugar de V/F, «Tautology / Contradiction / Contingency» y todos los textos traducidos.

### Otros

- El interruptor de los pasos intermedios queda **centrado** en su celda (horizontal y verticalmente) en cualquier estado.

---

## Correcciones pedidas durante el mockup (en orden)

1. Columna del resultado dibujada como un bloque aparte (encabezado más bajo, hueco encima, filas desalineadas, rayita vertical, píldoras corridas) → columna normal dentro de la misma `<table>`, sin `sticky`/`absolute`/`transform` ni medidas propias, verificada midiendo los bordes de cada fila.
2. Franja blanca en el encabezado a la altura de la barra vertical → azul de borde a borde.
3. Líneas verticales blancas dentro del encabezado y grises en el cuerpo → continuas y del mismo gris.
4. Separador del resultado delgado → separador grueso de grupo.
5. Separador entre los números de fila y las variables → también grueso.
6. Interruptor descentrado → centrado.
7. Escalón oscuro en la esquina inferior derecha del encabezado → misma altura que el encabezado.
8. Confirmación genérica «¡Copiado!» dentro del botón y píldora en el mismo renglón que los botones → mensaje específico debajo, y píldora en su propio renglón.
9. Tabla estirada a todo el ancho con la expresión corta en 1440 px → ancho del contenido, centrada.

## Variantes descartadas

- 1a (resultado fijo solo si cabe), 1b (expresión arriba y encabezado recortado con «…»), 1c («Resultado» como encabezado).
- 2-A (cuadrícula suave).
- 5-B (menú «Exportar» en la tarjeta).
- 6-B (selector de idioma en el pie).
