# Changelog

Todos los cambios relevantes del proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

## [No publicado]

### Agregado
- **Sección explicativa ampliada** (`site/index.html` y `site/en/index.html`, con los mismos elementos en los dos idiomas): «Precedencia y asociatividad» (orden `~`, `∧`, `∨`, `Δ`, `→`, `↔`; izquierda a derecha salvo `→`, asociativa a la derecha; recomendación de usar paréntesis) y «Variables y letras» (letras de los botones recomendadas, `a`–`z` excepto `v`, mayúsculas iguales a minúsculas, `T` y `F` son las variables `t` y `f`, la `v` se reemplaza por `∨`). El README lo documenta en «Sintaxis de las expresiones».

### Cambiado
- La fila de `Δ` en la tabla de conectivos muestra la tecla `Δ` en lugar de «solo el botón Δ» / «only the Δ button».
- README: se quita `docs/` del árbol de estructura y la referencia a la hoja de ruta.
- Pruebas: la de la fila de `Δ` (`tests/learn-section.test.js`) ya no depende del texto exacto de la celda, y la de la sección explicativa (`e2e/learn-section.spec.js`) distingue los encabezados con `id` de los dos bloques nuevos.

### Eliminado
- La carpeta `docs/` (hoja de ruta y mockups de diseño), que ya no se mantiene.

## [3.3.0] - 2026-12-18

### Agregado
- **Versión en inglés** en `/simulador/en/` (`index.html` y `privacy.html`): «Truth Table Calculator», con todo traducido (errores con las mismas posiciones, clasificación, sección explicativa, ejemplos, pie, privacidad y `aria-label`) y **T/F** en lugar de V/F. El español se queda en `/simulador/`, sin redirección automática. Un enlace «English» / «Español» con un globo, arriba a la derecha del título, lleva a la otra versión.
- **Textos por idioma:** un catálogo por idioma (`site/js/i18n/es.js` y `en.js`) y `site/js/i18n/index.js`, que elige según `<html lang>` y da formato a los errores. La lógica lanza `ExpressionError` con `code`, `params` y `position`, sin textos. Para sumar un idioma: traducir un catálogo, registrarlo y agregar su carpeta.
- **SEO del inglés:** `hreflang` (`es`, `en` y `x-default` → `en`) y `canonical` propio en las 4 páginas, `og:locale` / `og:locale:alternate` (`es_419` / `en_US`), JSON-LD en inglés, `sitemap.xml` con las dos URL y sus alternates, y `site/img/og-image-en.png` (`npm run og-image -- --idioma en`).
- **Enlace para compartir:** «Copiar enlace» copia la URL de la página (con su idioma) con la expresión de la tabla generada en el fragmento (`#expr=…`). Al abrir un enlace así, o si el fragmento cambia con la página abierta, se carga la expresión y se genera la tabla; si es inválida, se ve el error de siempre. El fragmento no se envía a ningún servidor (ni a GitHub Pages ni a GoatCounter), y la página de privacidad lo explica.
- **Copiar y exportar:** «Copiar tabla» (texto con tabulaciones, para Excel o Sheets), «CSV» (UTF-8 con BOM; «;» en español y «,» en inglés) y «LaTeX» (menú accesible para copiar o descargar un `tabular` con `\neg`, `\land`, `\lor`, `\oplus`, `\rightarrow` y `\leftrightarrow`). Exportan las columnas visibles, sin el número de fila, con las letras del idioma. Los encabezados salen de la expresión original, nunca del texto que se muestra. Archivos `tabla-de-verdad.csv` / `.tex` y `truth-table.csv` / `.tex`. Una confirmación debajo de los botones («Tabla copiada», «CSV descargado»…) se anuncia con `aria-live`. En el celular, las etiquetas se acortan.
- **Aviso de espera** «Generando tabla…» / «Generating table…» con 9 o 10 variables: aparece antes de dibujar la tabla y desaparece al terminar. Mientras tanto, «Generar tabla» queda deshabilitado. Funciona igual desde el botón, Enter, los ejemplos y `#expr`.
- **Pruebas:** todo lo que se probaba en español, también en inglés (analítica incluida), paridad entre las páginas y entre los catálogos, ninguna cadena de un idioma en el otro, enlace para compartir (ninguna petición lleva la expresión), contenido exacto de las exportaciones, cuadrícula y medidas de la tabla de 320 a 1440 px, contraste de la barra de desplazamiento, límite de variables y aviso de espera. Los tiempos con 10 variables se anotan en el informe de Playwright.

### Cambiado
- **Límite de 10 variables distintas** (1.024 filas), antes 8. El teclado sigue con 8 variables y la sección explicativa lo menciona. Las filas se arman de una vez, lo que es algo más rápido con tablas grandes.
- **Tabla nueva:**
  - Encabezado en una sola barra y una sola línea, en cualquier ancho.
  - La columna del resultado es una columna normal (ya no queda fija), con la expresión completa.
  - Cuadrícula con líneas verticales continuas y separadores de 2 px entre número de fila, variables, pasos y resultado.
  - Tarjeta del ancho de su contenido, centrada.
  - Interruptor de pasos centrado.
  - En equipos con ratón, una barra de desplazamiento propia de 10 px (pulgar con contraste de 3:1 o más) que empieza debajo del encabezado, con el azul hasta la esquina.
  - La píldora de clasificación va en su propio renglón, con las acciones debajo.
- **Tamaños fluidos:** el campo, la tabla y los títulos cambian de tamaño con `clamp()`, sin saltos de 320 a 1440 px (la letra del campo nunca baja de 16 px). Se quitan los `!important` y las media queries del campo.

### Eliminado
- Los encabezados partidos en varias líneas y la columna del resultado fija en pantallas de hasta 650 px (de la 3.0.1), reemplazados por la tabla nueva.

## [3.2.0] - 2026-12-16

### Agregado
- **Metadatos para buscadores y redes** en `index.html`: título «Calculadora de tablas de verdad online, paso a paso» (51 caracteres), descripción de 150 caracteres, URL canónica, Open Graph (`og:type`, `og:title`, `og:description`, `og:url`, `og:locale` `es_419`, `og:site_name` e imagen con medidas y texto alternativo) y `twitter:card` `summary_large_image`.
- **Datos estructurados** (JSON-LD `WebApplication`): nombre, URL, descripción, imagen, categoría educativa, sistema `Any`, idioma, oferta gratuita (`price` 0, `priceCurrency` USD), licencia AGPL-3.0 y autor. Sin calificaciones ni reseñas.
- **Imagen para redes** (`site/img/og-image.png`, 1200 × 630 px, 43 KB), con una tabla real de `(p∧q)→r`. Lo imprescindible va en el cuadrado central de 630 × 630 px, para que se lea aunque una app (como WhatsApp) recorte la vista previa al centro, y nada sale del margen seguro de 60 px. Se regenera con `npm run og-image` (`tools/og-image/`), que falla si algo sale del margen o del cuadrado.
- **Íconos cuadrados:** `favicon-48.png`, `favicon-192.png` y `apple-touch-icon.png` (180 × 180, opaco), con el logo centrado sin deformar y el cuadrado relleno de su mismo azul. Se generan con `npm run icons` (`tools/icons/`).
- **`site/sitemap.xml`** con la URL canónica y `<lastmod>`, para enviarlo en Google Search Console.
- **Analítica sin cookies con GoatCounter:** script oficial, asíncrono, al final de `<body>`. Si no carga (por ejemplo, por un bloqueador), la página funciona igual.
- **Página de privacidad** (`site/privacidad.html`), con el estilo de la sección explicativa y los 2 temas: qué cuenta GoatCounter, qué guarda el navegador (solo el tema), el alojamiento en GitHub Pages, los enlaces externos y un correo de contacto, con enlaces a las políticas oficiales. Enlace «Privacidad» en el pie.
- **Pruebas:** metadatos, JSON-LD, imagen para redes, íconos, sitemap (con validación real del XML en el navegador), analítica y página de privacidad; el título visible con una fuente ancha forzada en los 4 proyectos y a 320 px.

### Cambiado
- **Nombre:** el título visible pasa a «Calculadora de tablas de verdad» (antes «Simulador de tabla de verdad»), igual que el README, `.github/portfolio.json` y la descripción de `package.json`. El repositorio y la URL no cambian.
- **El título visible ya no desborda en pantallas angostas:** con `white-space: nowrap`, una fuente del sistema más ancha (como la del CI) lo sacaba de la pantalla. Ahora, si no cabe, se parte solo después de «Calculadora».
- **Pruebas en navegador sin red externa:** todas las pruebas de Playwright interceptan las peticiones a GoatCounter (`gc.zgo.at` y `*.goatcounter.com`) y comprueban que ninguna llegue a la red. Una prueba unitaria exige que todas las specs usen el `test` de `e2e/helpers.js`.
- El pie tiene 4 enlaces (se suma «Privacidad»).

### Eliminado
- `site/img/logo.png` deja de publicarse: pasa a `tools/icons/logo.png`, como origen de los íconos. El favicon anterior (`shortcut icon`, de 106 × 79 px) se reemplaza por los íconos cuadrados.

## [3.1.1] - 2026-12-16

### Corregido
- **Fundido al cargar en tema oscuro en equipos lentos:** si el navegador ya había dado a la página su estilo claro cuando el script del tema agregaba el oscuro, el fondo pasaba de claro a oscuro con la transición de 0,3 s en los primeros cuadros. Ahora la transición de colores solo ocurre al cambiar de tema con el botón (clase `theme-transition`, que agrega `theme.js`) y nunca con `prefers-reduced-motion: reduce`.
- **Pruebas del tema estables con la CPU lenta:** las de carga comparan con el primer pintado real (Paint Timing) y anotan cuándo aparece el tema oscuro (`MutationObserver`) y cualquier transición del fondo, en vez de usar el primer `requestAnimationFrame`; la del botón escucha `transitionrun` antes del clic, y una nueva comprueba que con movimiento reducido no haya transición. `textContrasts()` espera a que terminen las animaciones del elemento y de sus ancestros antes de medir el contraste.

## [3.1.0] - 2026-12-14

### Agregado
- **Clasificación de la expresión:** al generar la tabla, una píldora centrada debajo de la tarjeta indica si es *Tautología* (verde), *Contradicción* (rojo) o *Contingencia* (azul). Se calcula con los valores de la columna del resultado (`site/js/logic/classify.js`), nunca con el texto de los encabezados, y se anuncia a los lectores de pantalla (`role="status"`).
- **Sección explicativa** debajo de la herramienta: qué es una tabla de verdad y una tabla de conectivos (símbolo, nombre, cómo se escribe con el teclado y cuándo es verdadero). Las teclas listadas son las que acepta la conversión de la entrada (`normalize.js`), y una prueba comprueba que no falte ni sobre ninguna. En celular, la tabla se desplaza dentro de su contenedor, también con el teclado.
- **Ejemplos clicables** en la sección explicativa (`p∨~p`, `p∧~p`, `(p∧q)→r`): cargan la expresión en el campo, generan la tabla y suben la página hasta el campo; si así la clasificación no se ve entera, bajan lo justo para mostrarla con 16 px de margen. Se pueden usar con el teclado (Tab, Enter y Espacio).
- **Enlace de donación** en el pie: «¿Te sirvió? Invítame un café ☕», enlace simple a Ko-fi (<https://ko-fi.com/juovvar>), sin widget ni scripts de terceros, con contraste de 4,5:1 o más. Y `.github/FUNDING.yml` con `ko_fi: juovvar` para el botón «Sponsor» de GitHub.

### Cambiado
- **Fuente del sistema** (`system-ui`) en toda la página, también en el campo y los botones. Se quitan las declaraciones de Montserrat y Work Sans, que nunca se cargaban; no se descarga ninguna fuente.
- **Campo de la expresión:** el texto de ayuda pasa a `#6b7280` (claro) / `#8a9099` (oscuro), con contraste de 4,5:1 o más, y el borde a `#868e96` / `#6b7280` (variable `--input-border`), con 3:1 o más contra la página y el campo. Antes el borde era `#bababa` en los 2 temas (1,9:1 en tema claro).
- El botón de tema no muestra fondo al tocarlo en celular.
- El **mensaje de error** aparece justo debajo del campo, que se marca con borde rojo (`aria-invalid` y `aria-describedby`, y el mensaje se anuncia con `role="alert"`). Desaparece al editar o borrar el campo y al generar una tabla válida; mientras se ve, no se muestra ninguna tabla.
- La tabla desaparece también cuando el campo queda vacío (con el teclado o con el botón de retroceder), no solo con la papelera.

### Eliminado
- `site/img/delete.png` y `site/img/backspace.png`, reemplazados por los SVG.

### Corregido
- **Destello al cargar en tema oscuro:** con el tema oscuro guardado, la página se pintaba en blanco y pasaba a oscuro con una transición de 0,3 s en cada carga. Un script mínimo al inicio de `<body>` aplica el tema guardado antes del primer pintado; la transición al cambiar de tema con el botón se mantiene.
- **Contraste de las píldoras** en tema claro: el texto de las píldoras V/F de la columna de resultado y de la clasificación pasa a `#166534` (V) y `#a82d24` (F), con variables comunes (`--pill-v`, `--pill-f`). Antes la V de la tabla quedaba en 4,45:1 sobre su fondo; ahora todas superan 4,5:1 en los 2 temas. Las celdas V/F sin píldora no cambian.
- **Íconos de papelera y retroceso:** pasan de PNG a SVG en línea que toman el color del texto del botón (`currentColor`); el de retroceso ya no se ve oscuro en tema oscuro. El botón de borrar todo usa fondo `#3b2424` con ícono `#fb7d72` en tema oscuro. Los botones tienen nombre accesible (`aria-label`) y los íconos son decorativos.
- **Pie legible:** «Creado por», la línea de copyright y el enlace de la licencia tenían poco contraste (la línea de copyright se atenuaba con `opacity: 0.7`; en oscuro bajaba a 2,21:1). Ahora todo el pie usa un mismo gris por tema, sin opacidad (5,74:1 en claro y 7,09:1 en oscuro), y sus tres enlaces van subrayados.

## [3.0.1] - 2026-12-14

### Agregado
- Publicación del sitio en **GitHub Pages** (<https://juovvar.github.io/simulador/>): el workflow `pages.yml` ejecuta las pruebas y, solo si pasan, publica la carpeta `site/` en cada push a `main` (también se puede lanzar a mano).
- Enlace a la versión en línea al inicio del README.
- **Pruebas en navegadores con Playwright** (`npm run test:e2e`, carpeta `e2e/`): escritorio (Chromium, 1440 px), Android (Pixel 7), iPhone (WebKit) y Android de 360 px, con el sitio servido bajo `/simulador/` por un servidor estático en Node sin dependencias. `@playwright/test` es la única dependencia y solo de desarrollo; `npm test` sigue ejecutando solo las pruebas unitarias.
- Job `e2e` en el CI (`ci.yml`): ejecuta las pruebas de Playwright en cada push a `main` y en cada pull request, con caché de los navegadores, y si fallan sube el informe como artefacto durante 7 días. `pages.yml` no cambia.

### Cambiado
- El enlace del título apunta a `./` en lugar de `/`, para que funcione con el sitio publicado en una subcarpeta (`/simulador/`).
- El encabezado de la columna de resultado usa el mismo formato que los pasos intermedios: un espacio a cada lado de los conectivos (`p ∧ q` en vez de `p∧q`).

### Corregido
- **Tabla de verdad en celular:** con expresiones largas, la columna de resultado fija ocupaba casi todo el ancho (hasta el 99 % en 360 px) y tapaba el resto de la tabla. En pantallas de hasta 650 px los encabezados se parten en varias líneas, solo después de un conectivo, con un ancho máximo de 120 px para los pasos y de 128 px para el resultado.
- Contraste del mensaje de error: `#c0352b` en tema claro y `#fb7d72` en tema oscuro (antes `darkred`, poco legible sobre fondo oscuro).

## [3.0.0] - 2026-12-13

### Cambiado (incompatible)
- El simulador pasa a ser un **sitio 100 % estático**: la expresión se evalúa en el navegador con JavaScript (módulos ES), con el mismo comportamiento, los mismos mensajes de error y las mismas posiciones que la versión Java. Ya no existe la API `POST /api/evaluar`.
- **Variables:** se acepta cualquier letra de la `a` a la `z` excepto la `v` (antes solo `p`–`w`), con un máximo de 8 distintas. El error de una variable no permitida ahora dice `Variables permitidas: a–z excepto v.`
- **Nuevas reglas de entrada:** los espacios se ignoran, las mayúsculas se convierten en minúsculas y los sinónimos se convierten en símbolos mientras se escribe (`!` `¬` → `~`; `&` `^` → `∧`; `|` `v` `V` → `∨`; `->` `=>` → `→`; `<->` `<=>` → `↔`). La `v` ya no es una variable: es la disyunción `∨`.
- El límite de 50 caracteres se mide sobre la expresión ya convertida.

### Cambiado
- La licencia del proyecto pasa de MIT a **AGPL-3.0**. Las versiones hasta la 2.0.0 y la rama `java` siguen bajo MIT.
- Los **pasos intermedios** se muestran por defecto; el interruptor de la cabecera los oculta.
- El frontend se mueve de `SimuladorTablasVerdad/src/main/resources/static/` a `site/`.

### Agregado
- El campo de la expresión **se puede escribir y pegar** con el teclado, con conversión de sinónimos que conserva la posición del cursor.
- Los botones del teclado insertan el símbolo **en la posición del cursor**, y el botón de retroceder borra el carácter **antes del cursor**.
- La tecla **Enter** genera la tabla.
- El teclado de botones usa **colores por grupo** (agrupación, conectivos y variables, estas en cursiva) y la variable `v` se reemplaza por `x`.
- Pruebas con el ejecutor nativo de Node (`node --test`), portadas de las pruebas de lógica de Java, más pruebas de la conversión de la entrada y de la coherencia del teclado.
- Integración continua con GitHub Actions que ejecuta las pruebas en cada push a `main` y en cada pull request.
- Aviso de copyright y licencia AGPL-3.0 al inicio de cada archivo JavaScript.

### Eliminado
- El backend Java de la rama `main`. Se conserva en la rama `java`, que sigue desplegada en Render.
- Las reglas de Maven Wrapper en `.gitattributes` y las secciones de Java e IDEs en `.gitignore`.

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

[3.0.0]: https://github.com/juovvar/simulador/compare/v2.0.0...v3.0.0

[3.0.1]: https://github.com/juovvar/simulador/compare/v3.0.0...v3.0.1

[3.1.0]: https://github.com/juovvar/simulador/compare/v3.0.1...v3.1.0

[3.1.1]: https://github.com/juovvar/simulador/compare/v3.1.0...v3.1.1

[3.2.0]: https://github.com/juovvar/simulador/compare/v3.1.1...v3.2.0

[3.3.0]: https://github.com/juovvar/simulador/compare/v3.2.0...v3.3.0

[No publicado]: https://github.com/juovvar/simulador/compare/v3.3.0...HEAD
