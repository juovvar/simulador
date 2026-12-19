# Calculadora de tablas de verdad

[![CI](https://github.com/juovvar/simulador/actions/workflows/ci.yml/badge.svg)](https://github.com/juovvar/simulador/actions/workflows/ci.yml)

Calculadora de tablas de verdad para lógica proposicional, con los pasos intermedios. Es un **sitio 100 % estático**: la expresión se evalúa en el navegador con JavaScript, sin servidor, sin cuentas y sin base de datos. No tiene dependencias externas.

Al generar la tabla, indica si la expresión es una **tautología**, una **contradicción** o una **contingencia**. La tabla se puede **compartir con un enlace**, **copiar** (para Excel o Sheets) y **exportar a CSV y LaTeX**. Debajo de la herramienta, una sección explica qué es una tabla de verdad, resume los conectivos (cómo se escribe cada uno con el teclado y cuándo es verdadero), explica la precedencia y el uso de las letras como variables, y ofrece ejemplos que se cargan con un clic.

**Versión en línea:** <https://juovvar.github.io/simulador/> (español) y <https://juovvar.github.io/simulador/en/> (inglés, *Truth Table Calculator*)

**Privacidad:** sin cookies ni cuentas. Las visitas se cuentan de forma agregada con [GoatCounter](https://www.goatcounter.com/), y la [página de privacidad](https://juovvar.github.io/simulador/privacidad.html) explica qué datos se usan. La expresión no sale del navegador, tampoco al compartir un enlace: va en el fragmento (`#expr=…`), que el navegador no envía a ningún servidor.

> La versión anterior (2.0.0), con un backend en **Java 21** sin frameworks, se conserva en la rama [`java`](https://github.com/juovvar/simulador/tree/java) como demo de portafolio.

---

## Tecnologías Utilizadas

* **Frontend:** HTML5, CSS3 vanilla y JavaScript (módulos ES), sin frameworks ni dependencias.
* **Pruebas:** ejecutor nativo de Node.js (`node --test`) y Playwright en navegadores (solo como dependencia de desarrollo).
* **Integración continua:** GitHub Actions.

---

## Requisitos

* Un navegador actual.
* Para servir el sitio en local: cualquier servidor estático (por ejemplo, Python 3).
* Para las pruebas: **Node.js 24** (no hace falta `npm install`: no hay dependencias).
* Para las pruebas en navegadores y los generadores (`npm run og-image`, `npm run icons`): `npm install` y el Chromium de Playwright (ver abajo).

---

## Ejecutar en local

El sitio usa módulos ES (`<script type="module">`), que los navegadores **no cargan abriendo el archivo directamente** (`file://`): hace falta servirlo por HTTP. Desde la raíz del repositorio:

```bash
python -m http.server -d site 8000
```

Luego abre <http://localhost:8000> (español) o <http://localhost:8000/en/> (inglés). Sirve cualquier otro servidor estático apuntando a la carpeta `site/`.

## Pruebas

```bash
npm test          # pruebas unitarias: node --test "tests/**/*.test.js"
```

Las pruebas cubren el lexer, el parser, los operadores, la asociatividad, las variables, los mensajes de error, la tabla y su formato de salida, el formato de los encabezados, la conversión de lo que se escribe (`normalize.js`), la clasificación (tautología, contradicción o contingencia), el límite de 10 variables, las exportaciones (contenido exacto de TSV, CSV y LaTeX, con y sin pasos, en los dos idiomas), el enlace para compartir, los textos por idioma (los dos catálogos con las mismas claves, los errores en inglés con las mismas posiciones, las páginas en español y en inglés con los mismos elementos y ninguna cadena de un idioma en el otro), las reglas de estilo de la tabla, la coherencia entre el teclado de botones y el evaluador, que la tabla de conectivos de la sección explicativa liste exactamente las teclas que acepta `normalize.js`, los ejemplos clicables, los archivos del sitio (sin imágenes sin uso ni fuentes externas, y donaciones sin widget), los metadatos para buscadores y redes (título, descripción, URL canónica, `hreflang`, Open Graph y JSON-LD), las imágenes para redes y los íconos (medidas exactas), el sitemap, el script de GoatCounter y las páginas de privacidad, en los dos idiomas. Una prueba además exige que todas las pruebas de Playwright usen el `test` de `e2e/helpers.js`, que bloquea la analítica. El CI las ejecuta en cada push a `main` y en cada pull request.

### Pruebas en navegadores (Playwright)

```bash
npm install                              # instala @playwright/test (solo desarrollo)
npx playwright install chromium webkit   # navegadores, una sola vez
npm run test:e2e                         # escritorio, Android, iPhone (WebKit) y Android de 360 px
```

Playwright levanta `e2e/static-server.mjs`, que sirve `site/` bajo `/simulador/`, igual que GitHub Pages. Las pruebas de `e2e/` se repiten en español y en inglés (8 proyectos). Revisan la tabla (encabezado en una línea de 320 a 1440 px, filas alineadas, cuadrícula, tarjeta del ancho de su contenido, barra de desplazamiento, desborde y desplazamiento en celular, encabezado fijo), los tamaños fluidos sin saltos, el enlace para compartir (ninguna petición lleva la expresión), copiar y exportar (texto copiado y archivos descargados), el límite de 10 variables con el aviso de espera, el enlace de idioma, el teclado, el mensaje de error bajo el campo y cuándo desaparecen la tabla y la clasificación, la píldora de clasificación, los íconos SVG, la fuente del sistema, el tema guardado al cargar (sin destello), la sección explicativa con sus ejemplos (también con el teclado), el pie, el título visible con una fuente ancha forzada (también a 320 px), el sitemap (XML bien formado), la analítica y las páginas de privacidad; y exigen contraste de 4,5:1 o más en los textos (3:1 en íconos y en el borde del campo), en los 2 temas. Las capturas para revisión manual se guardan en `e2e-screenshots/`, carpeta ignorada por Git. El sitio publicado sigue sin dependencias.

**Ninguna prueba contacta a GoatCounter:** el `test` de `e2e/helpers.js` intercepta las peticiones a `gc.zgo.at` y `*.goatcounter.com` (responde un script vacío) y comprueba al final de cada prueba que ninguna llegó a la red. Una prueba aborta el script a propósito para comprobar que la página funciona igual sin él.

### Imagen para redes (Open Graph)

`site/img/og-image.png` y `og-image-en.png` (1200 × 630 px) son la vista previa que muestran las redes al compartir el enlace. Se genera con Playwright a partir de `tools/og-image/template.html`, con una tabla real calculada por el evaluador del sitio:

```bash
npm run og-image                                       # regenera site/img/og-image.png (tema claro)
npm run og-image -- --idioma en                        # regenera site/img/og-image-en.png (inglés, con T/F)
npm run og-image -- --tema oscuro --salida oscuro.png  # variante en tema oscuro, en otro archivo
npm run og-image -- --margen --salida revision.png     # dibuja el margen seguro y el cuadrado central, para revisarlos
```

Lo imprescindible (la expresión de ejemplo, el título, el subtítulo y las clasificaciones) va en el **cuadrado central de 630 × 630 px**, porque algunas apps, como WhatsApp, recortan la vista previa al centro; la tabla, partida a los lados y atenuada, solo acompaña. El script falla si algo queda fuera de ese cuadrado o del margen seguro de 60 px por lado (algunas redes recortan los bordes), e indica el peso del PNG. Una prueba unitaria comprueba que las imágenes miden 1200 × 630 px y pesan 300 KB o menos.

Hay que regenerarla si cambian el título, los colores o la tabla de ejemplo. No lleva la URL del sitio, así que no cambia con el dominio.

### Íconos (favicons)

`site/img/favicon-48.png`, `favicon-192.png` y `apple-touch-icon.png` (180 × 180, para la pantalla de inicio de iOS) se generan a partir de `tools/icons/logo.png`, que es el origen y no se publica:

```bash
npm run icons   # regenera los 3 íconos en site/img/
```

El logo se centra sin deformarlo y el resto del cuadrado se rellena con su mismo azul (se estiran su primera y su última fila, porque el azul tiene un degradado), así que los 3 íconos son opacos. Una prueba unitaria comprueba sus medidas y que `index.html` los enlace. Como el origen mide 106 × 79 px, los de 192 y 180 px quedan algo suaves; redibujar el logo en SVG mejoraría su nitidez.

---

## Buscadores, analítica y privacidad

* **Metadatos:** título, descripción, URL canónica, Open Graph, Twitter/X y datos estructurados (JSON-LD `WebApplication`) en `site/index.html` y `site/en/index.html`.
* **Idiomas:** español en `/simulador/` e inglés en `/simulador/en/`, con `hreflang` (`es`, `en` y `x-default` → `en`) en las 4 páginas y un enlace de idioma arriba a la derecha del título. Sin redirección automática.
* **Sitemap:** `site/sitemap.xml`, con las URL canónicas de los dos idiomas, sus alternates y la fecha de la última versión (`<lastmod>`). Se envía en Google Search Console. No hay `robots.txt`: en un sitio de proyecto de GitHub Pages solo se lee el de la raíz del dominio.
* **Analítica:** [GoatCounter](https://www.goatcounter.com/), sin cookies, con el script oficial al final de `<body>` de las 4 páginas. Si no carga, el sitio funciona igual.
* **Privacidad:** `site/privacidad.html` (y `site/en/privacy.html`) explica qué cuenta GoatCounter, qué guarda el navegador (solo el tema), que la expresión de un enlace compartido no sale del navegador y el alojamiento en GitHub Pages, con enlaces a sus políticas. Si cambia lo que se mide o se guarda, hay que actualizarla.
* **No contar tus propias visitas:** abre <https://juovvar.github.io/simulador/#toggle-goatcounter> en cada navegador que uses. Si lo escribes en la barra de direcciones, puede hacer falta recargar con F5; debería aparecer un aviso. Ver [Prevent tracking my own pageviews](https://www.goatcounter.com/help/skip-dev) en la documentación de GoatCounter.

---

## Sintaxis de las expresiones

### Escribir con el teclado o con los botones

La expresión se puede **escribir con el teclado**, **pegar** o armar con los **botones** de la interfaz. Los botones insertan el símbolo en la posición del cursor, el botón de retroceder borra el carácter antes del cursor y **Enter** genera la tabla.

Mientras se escribe, el campo convierte lo escrito y conserva la posición del cursor:

* Los **espacios se ignoran**.
* **Mayúsculas y minúsculas** son la misma variable: se muestra en minúscula (`A & B` → `a∧b`).
* **Sinónimos** que se convierten en el símbolo:

| Símbolo | Sinónimos |
|:---:|---|
| `~` | `!`, `¬` |
| `∧` | `&`, `^` |
| `∨` | `\|`, `v`, `V` |
| `→` | `->`, `=>` |
| `↔` | `<->`, `<=>` |
| `Δ` | sin sinónimo |

Por ejemplo, `(P & q) -> r` se convierte en `(p∧q)→r`. No se aceptan palabras (`AND`, `OR`, `NOT`), porque se confundirían con las variables.

Cuando algo no es válido, el error indica **qué carácter o token falló y en qué posición** (contando desde 1, sobre lo que se ve en el campo), por ejemplo:

* `Carácter no permitido '#' en la posición 2.`
* `Delimitador ']' en la posición 3 no corresponde con '(' de la posición 1.`
* `Falta un conectivo antes de 'q' en la posición 2.`
* `La expresión termina sin operando después de '∧' en la posición 2.`

### Operadores

De mayor a menor precedencia (se aplica antes el de mayor precedencia). Entre operadores del mismo nivel se evalúa de izquierda a derecha, excepto `→`, que es asociativa a la derecha: `p→q→r` equivale a `p→(q→r)` (la negación `~` también agrupa a la derecha, como se ve en la tabla). Ante la duda, usa paréntesis.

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
* Variables: se recomiendan las letras de los botones (`p q r s t u w x`), por ser las más comunes, pero se acepta **cualquier letra de la `a` a la `z` excepto la `v`**, que se reserva para la disyunción `∨` (al escribirla se reemplaza por `∨`).
* Mayúsculas y minúsculas son la misma variable (`P` y `p`). `T` y `F` **no** son constantes lógicas: son las variables `t` y `f`.
* Máximo **10 variables distintas** (1.024 filas) y **50 caracteres**, contados sobre la expresión ya convertida. Con 9 o 10 variables, la tabla tarda un poco más en dibujarse y se muestra el aviso «Generando tabla…».

### Lectura de la tabla

* Las columnas de variables van en **orden alfabético**.
* Las filas **empiezan en V**: la primera tiene todas las variables en V y la última todas en F.
* Los **pasos intermedios** (subexpresiones, sin repetir, en orden de evaluación) se muestran por defecto; el interruptor de la cabecera los oculta.
* La última columna es el **resultado**, con la expresión completa como encabezado.

### Compartir, copiar y exportar

Debajo de la tabla:

* **Copiar enlace:** la URL de la página con la expresión en el fragmento, por ejemplo `https://juovvar.github.io/simulador/#expr=p%E2%88%A7q`. Al abrirla se genera la misma tabla.
* **Copiar tabla:** texto separado por tabulaciones, para pegar en Excel o Google Sheets.
* **CSV:** descarga `tabla-de-verdad.csv` (`truth-table.csv` en inglés), en UTF-8 con BOM, con «;» como separador en español y «,» en inglés.
* **LaTeX:** copia o descarga `tabla-de-verdad.tex` con un entorno `tabular`.

Se exportan las columnas visibles (los pasos solo si el interruptor está encendido), sin el número de fila, con V/F en español y T/F en inglés.

---

## Estructura del Proyecto

```text
simulador/
├── site/                        Sitio publicable (la carpeta que se sirve)
│   ├── index.html
│   ├── privacidad.html          Página de privacidad
│   ├── en/                      Versión en inglés (index.html y privacy.html)
│   ├── sitemap.xml              URL canónicas de los dos idiomas para Google Search Console
│   ├── style.css
│   ├── img/                     Íconos (favicon-48, favicon-192, apple-touch-icon) e imágenes para redes (og-image.png, og-image-en.png)
│   └── js/
│       ├── app.js               Punto de entrada: conecta la interfaz
│       ├── privacy.js           Punto de entrada de la página de privacidad (botón de tema)
│       ├── i18n/
│       │   ├── es.js, en.js     Un catálogo de textos por idioma (letras V/F o T/F, errores, botones, avisos)
│       │   └── index.js         Elige el catálogo según <html lang> y da formato a los errores
│       ├── logic/
│       │   ├── operators.js     Conectivos (precedencia, asociatividad, semántica), variables y límites
│       │   ├── errors.js        ExpressionError (código, datos y posición; sin textos)
│       │   ├── lexer.js         Tokenización y validación con posiciones
│       │   ├── parser.js        AST y shunting-yard que lo construye
│       │   ├── table.js         Genera la tabla { varCount, stepCount, headers, rows }
│       │   ├── classify.js      Tautología, contradicción o contingencia, con los valores calculados
│       │   ├── normalize.js     Espacios, mayúsculas y sinónimos, con la posición del cursor
│       │   └── export.js        Tabla a TSV, CSV y LaTeX (columnas visibles)
│       └── ui/
│           ├── expression-input.js   Campo editable, cursor, retroceso y Enter
│           ├── input-error.js        Mensaje de error bajo el campo y su estado accesible
│           ├── keypad.js             Botones del teclado
│           ├── table-view.js         Dibujo de la tabla y del interruptor de pasos
│           ├── classification-view.js  Píldora de clasificación debajo de la tabla
│           ├── result-actions.js     Copiar enlace, copiar tabla, CSV y menú de LaTeX, con su confirmación
│           ├── share-link.js         Lee y arma el enlace para compartir (#expr=)
│           ├── examples.js           Ejemplos clicables de la sección explicativa
│           ├── reveal.js             Desplaza la página hasta el campo y el resultado
│           └── theme.js              Tema claro/oscuro
├── tests/                       Pruebas con node --test
├── e2e/                         Pruebas con Playwright y servidor estático de pruebas
├── tools/og-image/              Generador de la imagen para redes (npm run og-image; no se publica)
├── tools/icons/                 Generador de los íconos y su origen, logo.png (npm run icons; no se publica)
├── .github/workflows/           Integración continua (ci.yml) y publicación en GitHub Pages (pages.yml)
├── .github/FUNDING.yml          Enlace de donación (Ko-fi) del botón «Sponsor»
├── playwright.config.js         Proyectos de Playwright (escritorio, Android, iPhone, 360 px; cada uno en español y en inglés)
└── package.json                 Scripts de pruebas y generadores (Playwright solo como devDependency)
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
