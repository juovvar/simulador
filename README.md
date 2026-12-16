# Calculadora de tablas de verdad

[![CI](https://github.com/juovvar/simulador/actions/workflows/ci.yml/badge.svg)](https://github.com/juovvar/simulador/actions/workflows/ci.yml)

Calculadora de tablas de verdad para lógica proposicional, con los pasos intermedios. Es un **sitio 100 % estático**: la expresión se evalúa en el navegador con JavaScript, sin servidor, sin cuentas y sin base de datos. No tiene dependencias externas.

Al generar la tabla, indica si la expresión es una **tautología**, una **contradicción** o una **contingencia**. Debajo de la herramienta, una sección explica qué es una tabla de verdad, resume los conectivos (cómo se escribe cada uno con el teclado y cuándo es verdadero) y ofrece ejemplos que se cargan con un clic.

**Versión en línea:** <https://juovvar.github.io/simulador/>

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

---

## Ejecutar en local

El sitio usa módulos ES (`<script type="module">`), que los navegadores **no cargan abriendo el archivo directamente** (`file://`): hace falta servirlo por HTTP. Desde la raíz del repositorio:

```bash
python -m http.server -d site 8000
```

Luego abre <http://localhost:8000>. Sirve cualquier otro servidor estático apuntando a la carpeta `site/`.

## Pruebas

```bash
npm test          # pruebas unitarias: node --test "tests/**/*.test.js"
```

Las pruebas cubren el lexer, el parser, los operadores, la asociatividad, las variables, los mensajes de error, la tabla y su formato de salida, el formato de los encabezados, la conversión de lo que se escribe (`normalize.js`), la clasificación (tautología, contradicción o contingencia), la coherencia entre el teclado de botones y el evaluador, que la tabla de conectivos de la sección explicativa liste exactamente las teclas que acepta `normalize.js`, los ejemplos clicables y los archivos del sitio (sin imágenes sin uso ni fuentes externas, y donaciones sin widget). El CI las ejecuta en cada push a `main` y en cada pull request.

### Pruebas en navegadores (Playwright)

```bash
npm install                              # instala @playwright/test (solo desarrollo)
npx playwright install chromium webkit   # navegadores, una sola vez
npm run test:e2e                         # escritorio, Android, iPhone (WebKit) y Android de 360 px
```

Playwright levanta `e2e/static-server.mjs`, que sirve `site/` bajo `/simulador/`, igual que GitHub Pages. Las pruebas de `e2e/` revisan la tabla en celular (desborde, desplazamiento, columna de resultado y encabezado fijos, encabezados largos), el teclado, el mensaje de error bajo el campo y cuándo desaparecen la tabla y la clasificación, la píldora de clasificación, los íconos SVG, la fuente del sistema, el tema guardado al cargar (sin destello), la sección explicativa con sus ejemplos (también con el teclado) y el pie; y exigen contraste de 4,5:1 o más en los textos (3:1 en íconos y en el borde del campo), en los 2 temas. Las capturas para revisión manual se guardan en `e2e-screenshots/`, carpeta ignorada por Git. El sitio publicado sigue sin dependencias.

### Imagen para redes (Open Graph)

`site/img/og-image.png` (1200 × 630 px) es la vista previa que muestran las redes al compartir el enlace. Se genera con Playwright a partir de `tools/og-image/template.html`, con una tabla real calculada por el evaluador del sitio:

```bash
npm run og-image                                       # regenera site/img/og-image.png (tema claro)
npm run og-image -- --tema oscuro --salida oscuro.png  # variante en tema oscuro, en otro archivo
npm run og-image -- --margen --salida revision.png     # dibuja el margen seguro y el cuadrado central, para revisarlos
```

Lo imprescindible (la expresión de ejemplo, el título, el subtítulo y las clasificaciones) va en el **cuadrado central de 630 × 630 px**, porque algunas apps, como WhatsApp, recortan la vista previa al centro; la tabla, partida a los lados y atenuada, solo acompaña. El script falla si algo queda fuera de ese cuadrado o del margen seguro de 60 px por lado (algunas redes recortan los bordes), e indica el peso del PNG. Una prueba unitaria comprueba que la imagen mide 1200 × 630 px y pesa 300 KB o menos.

Hay que regenerarla si cambian el título, los colores o la tabla de ejemplo. No lleva la URL del sitio, así que no cambia con el dominio.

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

* Variables: **cualquier letra de la `a` a la `z` excepto la `v`**, que se reserva para la disyunción `∨`. Los botones ofrecen `p q r s t u w x`.
* Máximo **8 variables distintas** (256 filas) y **50 caracteres**, contados sobre la expresión ya convertida.

### Lectura de la tabla

* Las columnas de variables van en **orden alfabético**.
* Las filas **empiezan en V**: la primera tiene todas las variables en V y la última todas en F.
* Los **pasos intermedios** (subexpresiones, sin repetir, en orden de evaluación) se muestran por defecto; el interruptor de la cabecera los oculta.

---

## Estructura del Proyecto

```text
simulador/
├── site/                        Sitio publicable (la carpeta que se sirve)
│   ├── index.html
│   ├── style.css
│   ├── img/                     Favicon e imagen para redes (og-image.png)
│   └── js/
│       ├── app.js               Punto de entrada: conecta la interfaz
│       ├── logic/
│       │   ├── operators.js     Conectivos (precedencia, asociatividad, semántica), variables y límites
│       │   ├── errors.js        ExpressionError (mensaje y posición)
│       │   ├── lexer.js         Tokenización y validación con posiciones
│       │   ├── parser.js        AST y shunting-yard que lo construye
│       │   ├── table.js         Genera la tabla { varCount, stepCount, headers, rows }
│       │   ├── classify.js      Tautología, contradicción o contingencia, con los valores calculados
│       │   └── normalize.js     Espacios, mayúsculas y sinónimos, con la posición del cursor
│       └── ui/
│           ├── expression-input.js   Campo editable, cursor, retroceso y Enter
│           ├── input-error.js        Mensaje de error bajo el campo y su estado accesible
│           ├── keypad.js             Botones del teclado
│           ├── table-view.js         Dibujo de la tabla y del interruptor de pasos
│           ├── classification-view.js  Píldora de clasificación debajo de la tabla
│           ├── examples.js           Ejemplos clicables de la sección explicativa
│           ├── reveal.js             Desplaza la página hasta el campo y el resultado
│           └── theme.js              Tema claro/oscuro
├── tests/                       Pruebas con node --test
├── e2e/                         Pruebas con Playwright y servidor estático de pruebas
├── tools/og-image/              Generador de la imagen para redes (npm run og-image; no se publica)
├── docs/                        Hoja de ruta y mockups
├── .github/workflows/           Integración continua (ci.yml) y publicación en GitHub Pages (pages.yml)
├── .github/FUNDING.yml          Enlace de donación (Ko-fi) del botón «Sponsor»
├── playwright.config.js         Proyectos de Playwright (escritorio, Android, iPhone, 360 px)
└── package.json                 Scripts de pruebas (Playwright solo como devDependency)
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
