# Hoja de ruta — Simulador de tablas de verdad

Este archivo es para Claude Code. Contiene las reglas de trabajo, las decisiones ya tomadas y las tareas en orden de importancia.

**Cómo se usa:**
1. Abrir Claude Code en el repositorio, en **modo plan**.
2. Pedir: *"Lee `docs/hoja-de-ruta-simulador.md` y propón el plan para la Fase N"*.
3. Juan revisa y ajusta el plan.
4. Con el plan aprobado, pasar a **modo auto** para que escriba el código, con una **pausa al final de cada subpaso** (pruebas, verificación, informe y comandos de commit).
5. En cada pausa, Claude Code entrega los comandos de Git y el mensaje de commit; Juan los ejecuta en Git Bash.
6. **Los commits se acumulan en la rama y el push se hace una sola vez, al final de la versión.** Claude Code no incluye `git push` en las pausas intermedias, solo en el cierre. **Excepción:** si un subpaso toca `.github/workflows/`, se hace push en esa pausa para probar el CI antes de seguir.

---

## Reglas obligatorias para Claude Code

1. **Prohibido ejecutar cualquier comando de Git o de GitHub CLI**: `git status`, `git add`, `git commit`, `git push`, `git pull`, `git branch`, `git checkout`, `git switch`, `git tag`, `git merge`, `git stash`, `git restore`, `git reset`, `gh`, ni ningún otro, aunque sea de solo lectura. Juan maneja Git manualmente desde Git Bash.
2. Cuando haga falta una operación de Git, **escribir los comandos en un bloque de código** para que Juan los copie y ejecute, explicando qué hace cada uno.
3. Al cerrar cada subpaso, **proponer el mensaje de commit en inglés**, con el estilo de los commits del repositorio.
   - **Nunca** agregar `Co-Authored-By` ni ninguna otra mención a Claude en los commits: ni en el mensaje, ni en el cuerpo, ni como trailer. El bloque de Git lleva solo `git commit -m "<mensaje>"`, y `git add` con los archivos explícitos del subpaso (nunca `git add -A`).
4. Trabajar en la rama que Juan indique. No asumir ramas.
5. **El código JavaScript siempre va repartido en varios archivos** (módulos ES), con una responsabilidad por archivo.
6. Comentarios en español, con el mismo estilo que el código actual.
7. **No agregar dependencias externas sin preguntar.** Las pruebas unitarias usan el ejecutor nativo de Node (`node --test`, `npm test`) y las de navegador usan Playwright (`npm run test:e2e`), que ya es dependencia de desarrollo.
8. Antes de dar un subpaso por terminado: ejecutar las pruebas unitarias y las de Playwright, verificar la página en un servidor local y reportar el resultado.
9. **Las pruebas no se aflojan.** Si una prueba falla, se corrige la interfaz, no lo que mide la prueba. Si una comprobación tiene que cambiar, explicar por qué antes de cambiarla.
10. Lo que ya está decidido en esta hoja de ruta se aplica sin preguntar; lo que no, se consulta.
11. Cuando haya varias opciones de diseño, prototiparlas con capturas y métricas antes de elegir.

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

- Repositorio: `juovvar/simulador`. Última versión publicada: **3.3.0** (etiqueta `v3.3.0`, sobre el commit del merge en `main`). La 2.0.0 (etiqueta `v2.0.0`) es la última versión Java.
- **Rama `main`**: sitio 100 % estático, licencia **AGPL-3.0-only**, publicado en **GitHub Pages** (https://juovvar.github.io/simulador/) con `.github/workflows/pages.yml` en cada push a `main` (o a mano con `workflow_dispatch`), solo si pasan las pruebas.
  - `pages.yml` tiene dos jobs: `build` (pruebas unitarias, `configure-pages` y `upload-pages-artifact`) y `deploy` (`needs: build`, `deploy-pages`), con permisos mínimos por job. Si `deploy` falla, se usa **Re-run failed jobs**, nunca *Re-run all jobs*: repetir `build` sube un segundo artefacto y la publicación falla por «Multiple artifacts».
  - `site/`: lo único que se publica (`index.html`, `privacidad.html`, `en/` con `index.html` y `privacy.html`, `sitemap.xml`, `style.css`, `img/` con `og-image.png` y `og-image-en.png`, `js/app.js`, `js/privacy.js`, `js/i18n/`, `js/logic/` y `js/ui/`).
  - `tools/`: generadores solo de desarrollo, que no se publican: `og-image/` (`npm run og-image`, imagen para redes) e `icons/` (`npm run icons`, íconos cuadrados a partir de `tools/icons/logo.png`).
  - `tests/`: pruebas unitarias con `node --test`.
  - `e2e/` y `playwright.config.js`: pruebas en navegador con Playwright (escritorio con Chromium a 1440 px, Android con el perfil «Pixel 7», iPhone con el perfil «iPhone 17» y WebKit, y Android pequeño con el perfil «Pixel 10» llevado a 360 × 780 px).
  - `.github/workflows/ci.yml`: jobs `test` (unitarias) y `e2e` (Playwright) en push a `main` y en pull requests.
  - `docs/`: esta hoja de ruta y los mockups (`docs/mockups/`).
  - Los encabezados de la tabla se muestran con `formatHeader()` (`site/js/ui/table-view.js`), que agrega espacios y caracteres invisibles (U+2060); desde la 3.3.0 van en una sola línea. **Ese texto es solo para mostrar:** la clasificación, compartir o exportar deben usar la expresión original y los valores calculados, nunca el texto del encabezado.
- **Rama `java`**: la versión 2.0.0 completa en **Java 21** sin frameworks, con Maven Wrapper, Dockerfile, 85 pruebas JUnit 5 y CI en GitHub Actions. Desplegada en **Render** (https://simulador-445j.onrender.com, plan gratuito, auto-deploy "After CI Checks Pass"), con `noindex` y la franja "Versión Java (demo de portafolio) · Usa la versión actual", que enlaza a GitHub Pages. Sin `canonical`. Licencia MIT. Congelada.
  - Lógica en `SimuladorTablasVerdad/src/main/java/com/simulador/logic/`: `Syntax`, `Operator`, `Token`, `Lexer`, `Parser` (shunting-yard que arma un AST), `Expr` (sealed interface con records), `TableGenerator`, `TruthTable`, `ExpressionException`. Solo usa `java.util`.
  - Pruebas en `SimuladorTablasVerdad/src/test/java/com/simulador/`.
- `.github/portfolio.json` alimenta el portafolio de Juan (nombre, descripción y tecnologías del proyecto).

### Cómo consulta Claude Code el código Java

Como Claude Code no puede usar Git, no puede leer la rama `java` directamente. Si hace falta consultarla, **Juan** crea una copia de solo consulta en una carpeta hermana:

```bash
git worktree add ../simulador-java java
```

Claude Code lee el código y las pruebas Java desde `../simulador-java/` **sin modificar nada ahí**. Al terminar, Juan la quita con:

```bash
git worktree remove ../simulador-java
```

---

## Decisiones ya tomadas

- El simulador es un **sitio 100 % estático**: la evaluación se hace en el navegador con JavaScript. Sin servidor, sin cuentas, sin base de datos. Si algún día hay historial, va en `localStorage`.
- **Hosting:** GitHub Pages en `juovvar.github.io/simulador/` mientras no haya dominio propio. Cuando exista, se le asigna al portafolio (sitio de usuario) y el simulador lo hereda como `midominio.com/simulador/`, con redirección automática desde github.io. **El dominio propio es lo último de la lista:** no se planea antes que todo lo demás.
- **`robots.txt`:** en un sitio de proyecto de GitHub Pages, `robots.txt` solo se lee en la raíz del dominio (`juovvar.github.io/robots.txt`), que pertenece al repositorio del portafolio, no a este. Un `robots.txt` dentro de `site/` no tendría efecto. El sitemap del simulador se envía por Google Search Console.
- **Analítica:** **GoatCounter**, sin cookies. Cloudflare Web Analytics se reconsidera cuando haya dominio propio.
- La versión Java se conserva en una **rama `java`**, desplegada en Render como demo de portafolio, **congelada** (solo correcciones de seguridad) y con licencia **MIT**.
  - Lleva `noindex` y un enlace a la versión actual, pero **no `canonical`**: Google recomienda no mezclar `noindex` con `canonical` (son señales contradictorias, y el `noindex` podría pasar al sitio principal), y las dos versiones ya no tienen el mismo contenido.
- `main` usa licencia **AGPL-3.0-only**. Las versiones hasta la 2.0.0 y la rama `java` siguen bajo MIT. El README ofrece licencia comercial.
- **Idiomas** (decidido en la 3.3.0): el español se queda en `/simulador/` y cada idioma nuevo va en su carpeta (`/simulador/en/`…), con `hreflang` recíproco y `x-default` hacia el inglés. **No se mueve el español a `/es/`:** GitHub Pages no permite redirecciones 301, y la URL actual ya está indexada. **Sin redirección automática** por el idioma del navegador: un enlace «English» / «Español» junto al título. Los textos de JavaScript van en un módulo por idioma (`site/js/i18n/`), elegido según `<html lang>`; la lógica no tiene textos. Agregar un idioma = traducir su módulo, registrarlo y sumar su carpeta con las páginas traducidas.
- **Monetización:** donaciones solo por **Ko-fi** (https://ko-fi.com/juovvar), con enlace simple, sin widget. GitHub Sponsors descartado por ahora. **Sin publicidad** hasta que haya dominio propio, sección explicativa publicada y tráfico real medido.
- **Reglas de entrada por teclado:**
  - Los espacios se ignoran.
  - Sinónimos que se convierten **mientras se escribe**, mostrando el símbolo en el campo (la fuente es `site/js/logic/normalize.js`):

    | Símbolo | Sinónimos |
    |---|---|
    | `~` | `!`, `¬` |
    | `∧` | `&`, `^` |
    | `∨` | `\|`, `v`, `V` |
    | `→` | `->`, `=>` |
    | `↔` | `<->`, `<=>` |
    | `Δ` | sin sinónimo (solo el botón) |

  - No se aceptan palabras (`AND`, `OR`, `NOT`): generan ambigüedad con las variables.
  - Mayúsculas y minúsculas son la misma variable; se muestra en minúscula.
  - Variables: **cualquier letra de la `a` a la `z` excepto la `v`**, con un máximo de **10 variables distintas** (8 hasta la 3.2.0).
- **Teclado de botones:** la variable `v` se reemplaza por `x`. Botones de variables: `p q r s t u w x`.
- **Colores del teclado por grupo** (solo el color del símbolo):

  | Grupo | Claro | Oscuro | Estilo |
  |---|---|---|---|
  | Conectivos | `#1b4591` | `#4da3ff` | normal |
  | Agrupación | `#5f6b7c` | `#8d99aa` | normal |
  | Variables | `#6d28d9` | `#c4b5fd` | cursiva |

- Los **pasos intermedios** se muestran **activados por defecto**. El interruptor se queda sin texto.
- **Alcance por versión:** lo que entra en cada versión se decide justo antes de desarrollarla, con un mockup incremental cuando haya cambios de interfaz. Los mockups van en `docs/mockups/`. Son solo referencia visual: no se copia su código tal cual.

---

## Fase 0 — Rama `java` ✅ terminada

**Ya hecho:**
- ✅ Rama `java` creada desde `main`, con todo el historial.
- ✅ CI de la rama `java` configurado para ejecutarse también en `push` a `java`.
- ✅ Render despliega desde `java`, con auto-deploy "After CI Checks Pass". Verificado en línea.
- ✅ Etiqueta `v2.0.0` creada.
- ✅ Backend Java retirado de `main`.
- ✅ Licencia AGPL-3.0 aplicada en `main`.
- ✅ `<meta name="robots" content="noindex">` y franja "Versión Java (demo de portafolio)" en el `index.html` de `java`.
- ✅ Enlace "Usa la versión actual" en la franja, hacia `https://juovvar.github.io/simulador/` (2026-12-14), con la clase `.java-banner-link` en `style.css` y contraste ≥ 4,5 en los 2 temas.
- ✅ **Decidido: sin `<link rel="canonical">`** (ver "Decisiones ya tomadas").

**Ojo para cualquier cambio futuro en `java`:** la política CSP del backend (`style-src 'self'`) no permite estilos en línea; todo el estilo va en `style.css`. Los cambios se hacen en una rama temporal desde `java` y el pull request va **hacia `java`** (no hacia `main`); Render despliega solo si pasa el CI.

Cuando exista el dominio propio, el enlace de la franja se actualiza a la nueva dirección.

---

## Fase 1 — Versión 3.0.0 ✅ terminada (con la corrección 3.0.1)

**Estado:** ✅ terminada. La 3.0.0 y la 3.0.1 están en `main` (ver `CHANGELOG.md`) y publicadas en GitHub Pages. Lo que sigue es el registro de lo que se pidió; describe `main` como estaba **antes** de esta fase (rutas de la época de Java incluidas).

**Referencia visual:** `docs/mockups/mockup-v3.0.0.html` y `docs/mockups/mockup-v3.0.0.md`.

### 1.1 Migrar el evaluador a JavaScript

Objetivo: **el mismo comportamiento que la versión Java**, ahora en el navegador.

- Portar la lógica a módulos ES separados (`operators.js`, `lexer.js`, `parser.js`, `table.js`; `app.js` solo la interfaz).
- Conservar:
  - La salida `{ varCount, stepCount, headers, rows }`.
  - Los **mensajes de error, con el mismo texto y las mismas posiciones**.
  - Los límites: 50 caracteres y 8 variables distintas (10 desde la 3.3.0).
  - `→` asociativo a la derecha y la precedencia: `~` > `∧` > `∨` > `Δ` > `→` > `↔`.
- Reemplazar el `fetch('/api/evaluar')` por una llamada directa a la función local.
- **Pruebas:** portar las pruebas de lógica de Java a `node --test`.
- **Estructura de carpetas:** el frontend estaba en `SimuladorTablasVerdad/src/main/resources/static/`; pasó a `site/`, `tests/` y `docs/`.
- **CI:** crear `.github/workflows/ci.yml` con `node --test` en `push` a `main` y en pull requests.

### 1.2 Escribir con el teclado

- Quitar `readonly` del campo.
- Crear `normalize.js` (espacios, sinónimos, mayúsculas, `v` como `∨`), con sus propias pruebas.
- La conversión ocurre mientras se escribe y **conserva la posición del cursor**. También aplica al pegar texto.
- Los botones insertan el símbolo **en la posición del cursor**; retroceder borra el carácter **antes del cursor**; **Enter** genera la tabla.
- El límite de 50 caracteres se mide sobre la expresión ya normalizada, y las posiciones de error corresponden a lo que se ve en el campo.

### 1.3 Teclado de botones

- Reemplazar la `v` por `x`, clases de grupo (`key-group`, `key-op`, `key-var`) con sus colores en `:root` y `body.dark-mode`, y prueba de coherencia (botones como **subconjunto** de lo aceptado).

### 1.4 Pasos intermedios visibles por defecto

- El interruptor empieza encendido (`aria-pressed="true"`, `aria-label` "Ocultar pasos intermedios") y el contenedor de la tabla con la clase `show-steps`.

### 1.5 Avisos de licencia en el código

- Al inicio de cada archivo JavaScript: `Copyright (C) 2026 Juan José Oviedo Varona`, licencia AGPL-3.0 y enlace al repositorio. **Se mantiene para todo archivo JavaScript nuevo.**

### 1.6 Documentación

- README reescrito para el proyecto estático (servidor local y pruebas), CHANGELOG y `.github/portfolio.json` actualizados.

### 3.0.1 — Tabla legible en celular

- En pantallas de hasta 650 px, los encabezados se parten en varias líneas, solo después de un conectivo (pasos de 120 px como máximo y resultado de 128 px), en un solo bloque `@media (max-width: 650px)` de `style.css`. **Revertido en la 3.3.0 (bloque D):** el encabezado va en una sola línea y la columna del resultado ya no es fija.
- `formatHeader()` agrega espacios alrededor de los conectivos y uniones de ancho cero (U+2060).
- Color del error: `#c0352b` (claro) / `#fb7d72` (oscuro).
- Pruebas de Playwright con su job en el CI.

---

## Fase 2 — Versión 3.1.0 ✅ terminada

**Estado:** ✅ terminada y publicada el 2026-12-14 (ver `CHANGELOG.md`). Se trabajó en la rama `v3.1.0`, se fusionó en `main` con «Squash and merge» y la etiqueta `v3.1.0` está sobre ese commit.

**Después de publicar:** la primera publicación falló porque `upload-pages-artifact` y `deploy-pages` estaban en el mismo job (`deploy-pages` no encontraba el artefacto recién subido). Se corrigió separando `pages.yml` en los jobs `build` y `deploy`, y después se recortaron los permisos por job.

**Referencia visual:** `docs/mockups/mockup-v3.1.0.html` (versión final) y `docs/mockups/mockup-v3.1.0.md` (prompts y ajustes). Ante cualquier duda de apariencia, el mockup manda, salvo en lo que esta sección diga otra cosa.

### Alcance

1. **Clasificación de la expresión:** Tautología (verde), Contradicción (rojo) o Contingencia (azul), en una píldora **centrada debajo de la tarjeta de la tabla** (no dentro de la tarjeta).
   - Se calcula con los **valores booleanos de la columna del resultado**, nunca leyendo el texto del encabezado ni de las celdas.
   - Se actualiza al generar una tabla nueva y desaparece al borrar la expresión o cuando hay un error.
2. **Sección explicativa** debajo de la herramienta:
   - Qué es una tabla de verdad.
   - Tabla de conectivos: símbolo, nombre, cómo se escribe con el teclado y cuándo es verdadero. Los sinónimos se toman de `normalize.js` (ver la tabla de "Decisiones ya tomadas"), no del mockup. El condicional se explica como «p es falso o q es verdadero».
   - 3 ejemplos clicables que cargan la expresión en el campo y generan la tabla: `p∨~p`, `p∧~p`, `(p∧q)→r`.
   - En celular, la tabla de conectivos se desplaza dentro de su contenedor sin desbordar la página.
3. **Pie de página:** línea «¿Te sirvió? Invítame un café ☕» con enlace simple (sin widget) a https://ko-fi.com/juovvar. Además, `.github/FUNDING.yml` con `ko_fi: juovvar`.
4. **Íconos de papelera y retroceso en SVG** en línea con `stroke="currentColor"`, para que tomen el color del texto (corrige el ícono oscuro en tema oscuro). Reemplazan los PNG; se borran los que queden sin uso.
5. **Fuente del sistema** (`system-ui`): se quitan las declaraciones de Montserrat y Work Sans. No se carga nada externo.
6. **Campo vacío** con el texto de ayuda «Ingrese la proposición lógica...», centrado y en gris (`placeholder` nativo). Ese texto ya está decidido.
7. **Botón de tema** (💡 / 🔌): solo el ícono, sin fondo.
8. **Mensaje de error debajo del campo**, como en el mockup, con el borde del campo en rojo (`#c0352b` claro / `#fb7d72` oscuro).
   - Accesibilidad: `aria-invalid="true"` en el campo mientras haya error, `aria-describedby` apuntando al mensaje y `role="alert"` para que se anuncie.
   - El mensaje y el borde rojo desaparecen al editar el campo, al borrarlo o al generar una tabla válida. Con error no se muestran la tabla ni la píldora de clasificación.
   - El texto y la posición de los errores no cambian; en celular el mensaje se parte en varias líneas dentro del ancho del campo.
   - La tabla (con su píldora) también desaparece cuando el campo queda vacío, por cualquier medio (papelera, retroceso o teclado).

### Reglas de implementación

- Los encabezados siguen usando `formatHeader()`. No se copia `headLabel` ni nada del lienzo del mockup (etiquetas de estado, `href="#"`, cursor simulado, controles de zoom).
- Los mensajes de error son los reales de `errors.js`, no el texto de ejemplo del mockup.
- ✅ Decidido: la pista de los ejemplos dice «Elige un ejemplo para ver su tabla.» (el mockup decía «Toca un ejemplo…», que solo encaja en celular).

### Decisiones tomadas durante la fase

- **Ejemplos:** al elegir uno, la página sube hasta el campo; si así la píldora de clasificación no se ve entera, baja lo justo para mostrarla con 16 px de margen. No se enfoca el campo (en celular abriría el teclado).
- **Contraste exigido por las pruebas:** 4,5:1 en los textos (píldoras, texto de ayuda, sección explicativa, ejemplos y todo el pie) y 3:1 en los íconos y el borde del campo, en los 2 temas. Por eso cambiaron el texto de las píldoras (`--pill-v` / `--pill-f`), el borde del campo (`--input-border`) y el pie (`--footer-text`, sin `opacity`, con sus 3 enlaces subrayados).
- **Tema guardado sin destello:** un script mínimo en línea al inicio de `<body>` aplica el tema oscuro antes del primer pintado. Ver la tarea 15 de «Después de la 3.1.0» (LibreJS y CSP).
- **Fundido al cargar en oscuro (corregido en la 3.1.1):** en equipos lentos, `body` podía tener ya su estilo claro cuando el script agregaba `dark-mode`, y la transición de 0,3 s hacía un fundido. La transición de colores pasó a la clase `theme-transition`, que solo se agrega al tocar el botón (y no se aplica con movimiento reducido).
- **Papelera en tema oscuro:** fondo `#3b2424` e ícono `#fb7d72`, como el mockup.

### Fuera de alcance

Etiquetas LibreJS, SEO, analítica, las variables `--shadow-dark` y `--shadow-light`, y el resto de la lista de "Después de la 3.1.0".

### Pruebas

- **Unitarias:** clasificación en los 3 casos, con una sola variable y con 8 variables, sin depender del texto del encabezado.
- **Playwright** en los 4 proyectos (incluido Android de 360 px): píldora correcta y centrada; que se actualiza o desaparece al cambiar o borrar la expresión y al mostrar un error; ejemplos que cargan y generan; tabla de conectivos sin desbordar la página; íconos SVG visibles en tema claro y oscuro; enlace a Ko-fi en el pie.

### Cierre

- CHANGELOG: sección `[3.1.0]` con su fecha y enlace de comparación.
- Versión 3.1.0 en `package.json` y `package-lock.json`.
- Esta hoja de ruta: marcar la Fase 2 como terminada.
- La etiqueta `v3.1.0` la crea Juan sobre el commit del merge en `main`.

---

## Fase 3 — Versión 3.2.0: SEO básico y analítica ✅ terminada

**Estado:** ✅ terminada el 2026-12-16 (ver `CHANGELOG.md`). Se trabajó en la rama `v3.2.0`, con los commits acumulados y un solo push al cerrar la versión. La etiqueta `v3.2.0` va sobre el commit del merge en `main`.

**Objetivo:** que Google entienda y muestre bien el simulador, y medir el tráfico real sin cookies. Es la base para decidir después la versión en inglés.

### Alcance

1. **Metadatos en `site/index.html`:**
   - `<title>`: **«Calculadora de tablas de verdad online, paso a paso»** (51 caracteres; Google corta cerca de 60).
   - `<meta name="description">`: **«Genera la tabla de verdad de cualquier proposición lógica con sus pasos intermedios y descubre si es tautología, contradicción o contingencia. Gratis.»** (entre 120 y 160 caracteres).
   - `<link rel="canonical" href="https://juovvar.github.io/simulador/">` (apunta a sí misma; no es lo mismo que el `canonical` descartado en la rama `java`).
   - `<html lang="es">` (confirmar que ya está).
   - **Open Graph y Twitter:** `og:type` (`website`), `og:title`, `og:description`, `og:url`, `og:locale` (`es_419`), `og:site_name`, `og:image` (URL absoluta) con `og:image:width`, `og:image:height` y `og:image:alt`; `twitter:card` = `summary_large_image`.
   - **Imagen para redes:** `site/img/og-image.png`, de 1200 × 630 px, con el título y una tabla de ejemplo, generada con Playwright a partir de una página temporal (que no se publica). Debe leerse bien en miniatura.
   - **Datos estructurados** (JSON-LD, `type="application/ld+json"`): `WebApplication` con `name`, `url`, `description`, `applicationCategory` (`EducationalApplication`), `operatingSystem` (`Any`), `inLanguage` (`es`), `offers` con precio 0 y `license` (AGPL-3.0). No es código ejecutable, así que no afecta a LibreJS ni a una futura CSP.
   - **Título visible (`h1`):** ✅ decidido: «Calculadora de tablas de verdad», alineado con el `<title>`. En pantallas angostas no debe desbordar con ninguna fuente (en el CI, Ubuntu, `system-ui` es otra fuente que en Windows).
2. **`site/sitemap.xml`** con la URL canónica del simulador. Sin `robots.txt` (ver "Decisiones ya tomadas").
3. **Google Search Console** (lo hace Juan): la propiedad `https://juovvar.github.io/simulador/` ya está verificada a través de la del portafolio (`juovvar.github.io`), así que no hace falta etiqueta de verificación. Solo queda enviar el sitemap después de publicar.
4. **GoatCounter:**
   - Código del sitio: `juovvar`. Script oficial al final de `<body>`, sin cookies:
     `<script data-goatcounter="https://juovvar.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`
   - En las pruebas no se hace ninguna petición a GoatCounter: Playwright bloquea `gc.zgo.at` y `*.goatcounter.com`, para que las pruebas no dependan de la red. Una prueba comprueba que el script está en la página y otra que la página funciona igual si no carga.
5. **Página de privacidad** (`site/privacidad.html`) con el mismo estilo del sitio, tema claro y oscuro y el script del tema guardado:
   - Qué mide GoatCounter (visitas agregadas, sin cookies ni datos personales) y enlace a su política.
   - Qué guarda el navegador (`localStorage`: solo el tema elegido).
   - Que GitHub Pages aloja el sitio y que los enlaces externos (Ko-fi, GitHub) tienen sus propias políticas.
   - Enlace «Privacidad» en el pie de `index.html`, con el mismo estilo y contraste de los demás enlaces del pie.
   - Sin mockup de Claude Design: es una página de texto con los estilos de la sección explicativa. Claude Code muestra capturas antes de cerrar el subpaso.

### Decisiones tomadas durante la fase

- **Título visible:** «Calculadora de tablas de verdad». Si no cabe en una línea, solo se parte después de «Calculadora» (espacios de no separación); una prueba fuerza una fuente ancha (Verdana) en los 4 proyectos y a 320 px.
- **Nombre del proyecto alineado:** README, `.github/portfolio.json` ("Truth Table Calculator") y la descripción de `package.json`. El repositorio y la URL `/simulador/` no cambian.
- **Imagen para redes:** diseño centrado y tema claro. Lo imprescindible (expresión, título, subtítulo y clasificaciones) va en el cuadrado central de 630 × 630 px, porque WhatsApp, el canal principal, recorta la vista previa al centro; la tabla, partida a los lados, solo acompaña. Sin URL ni dominio. El generador falla si algo sale del margen de 60 px o del cuadrado.
- **JSON-LD:** con `image`, `offers.priceCurrency` (`USD`) y `creator`; sin `aggregateRating` ni reseñas (no hay reales).
- **Íconos cuadrados** (fuera del alcance inicial, en su propio commit): `favicon-48.png`, `favicon-192.png` y `apple-touch-icon.png`, con el cuadrado relleno del azul del logo (sin franjas). El logo pasó a `tools/icons/logo.png`, porque ya no se publica.
- **Sitemap:** con `<lastmod>` (fecha de la versión).
- **GoatCounter en las pruebas:** todas las specs importan `test` de `e2e/helpers.js`, que intercepta sus peticiones en el contexto del navegador; una prueba unitaria impide importar el `test` de `@playwright/test`.
- **Página de privacidad:** indexable, fuera del sitemap. Lo que dice de GoatCounter y de GitHub Pages sale de su documentación oficial, enlazada. Contacto por correo y fecha de «Última actualización».

### Pruebas

- **Unitarias** (`tests/site-files.test.js` o un archivo nuevo): longitud del `<title>` (≤ 60) y de la descripción (120–160); `canonical` y `og:url` con la misma URL absoluta; todas las etiquetas Open Graph y Twitter presentes, con URL absolutas; `og-image.png` existe y mide 1200 × 630; el JSON-LD es JSON válido y tiene los campos del alcance; `sitemap.xml` es XML válido y contiene la URL canónica; el script de GoatCounter tiene `async` y `data-goatcounter`.
- **Playwright** (4 proyectos × 2 temas): la página de privacidad carga sin errores de consola, respeta el tema guardado, no desborda en 360 px y tiene contraste ≥ 4,5 en sus textos; el enlace «Privacidad» del pie funciona y cumple el contraste; ninguna prueba hace peticiones a GoatCounter.

### Cierre

- CHANGELOG: sección `[3.2.0]` con su fecha y enlace de comparación.
- Versión 3.2.0 en `package.json` y `package-lock.json`.
- README: mencionar la analítica sin cookies y la página de privacidad.
- Esta hoja de ruta: marcar la Fase 3 como terminada.
- Push de la rama y pull request hacia `main`. La etiqueta `v3.2.0` la crea Juan sobre el commit del merge.

---

## Fase 4 — Versión 3.3.0: inglés, compartir, exportar y tabla nueva ✅ terminada

**Estado:** ✅ terminada el 2026-12-18 (ver `CHANGELOG.md`), con los 4 bloques (A, B, C y D) y el opcional E. Se trabajó en la rama `v3.3.0`, con los commits acumulados y un solo push al cerrar la versión. La etiqueta `v3.3.0` va sobre el commit del merge en `main`.

**Referencia visual:** `docs/mockups/mockup-v3.3.0.md` (decisiones finales, manda) y `docs/mockups/mockup-v3.3.0.html` (solo referencia visual: no se copia su código).

**Prioridad:** los bloques van en este orden (A, B, C, D). **Cada bloque termina con todas las pruebas en verde y sin trabajo a medias**, para poder cerrar la versión en cualquier punto. Si se acaba el tiempo antes de D, el cierre se hace con A, B y C, y D pasa a la 3.4.0.

**Pausas:** subpaso 0 + A1 · A2 + A3 · B · C1 + C2 · explicación de las pruebas de D que cambian (antes de tocar nada) · D completo · E (opcional) · cierre. Cada pausa lleva informe, capturas antes/después y comandos de Git.

### A — Versión en inglés

- El español se queda en `/simulador/`; el inglés va en `/simulador/en/` (`index.html` y `privacy.html`). Ver «Idiomas» en "Decisiones ya tomadas".
- Enlace «English» / «Español» con ícono de globo arriba a la derecha del título (variante 6-A del mockup); en ≤ 650 px, en su propia línea, alineado a la derecha. Sin redirección automática.
- Nombre «Truth Table Calculator»; `<title>` **«Truth Table Calculator Online, Step by Step»** (43 caracteres); `<meta name="description">` **«Generate the truth table of any logical proposition with its intermediate steps and find out if it is a tautology, contradiction or contingency. Free.»** (150 caracteres).
- **T/F** en inglés y **V/F** en español, a partir de `TRUE_VALUE` / `FALSE_VALUE` (`site/js/logic/table.js`), que siguen siendo los valores internos. Errores con el mismo significado y las mismas posiciones en los dos idiomas.
- Todo traducido: errores, clasificación, sección explicativa, ejemplos, pista, texto de ayuda, `aria-label`, pie y privacidad.
- **Estructura:** `site/js/i18n/es.js` y `en.js` (un catálogo por idioma) y `site/js/i18n/index.js` (elige según `<html lang>` y da formato a los errores). La lógica lanza `ExpressionError` con `code`, `params` y `position`, sin textos.
- **SEO:** `hreflang` (`es`, `en` y `x-default` → `en`) en las dos versiones de cada página, `canonical` propio, `og:locale` (`es_419` / `en_US`) y `og:locale:alternate`, JSON-LD en inglés, `sitemap.xml` con las dos URL y sus alternates, y `site/img/og-image-en.png` generada con `npm run og-image`.

### B — Enlace para compartir (`#expr=`)

- ✅ **Decidido: fragmento `#expr=…`, no `?expr=…`.** Según la documentación y el código de GoatCounter, `count.js` envía la ruta (`pathname + search`, salvo que se cambie con `canonical` o la opción `path`) y además, **siempre**, `q: location.search`, que ninguna opción oficial desactiva. El fragmento no se envía a ningún servidor (ni a GitHub Pages ni a GoatCounter), así que GoatCounter no necesita configuración.
- Al abrir la página con `#expr=…` (y si el fragmento cambia con la página abierta, evento `hashchange`), la expresión se carga en el campo y se genera la tabla; si es inválida, se muestra el error normal bajo el campo.
- «Copiar enlace» arma la URL de la página actual (con su idioma) con la expresión normalizada de la tabla generada, codificada. La URL de la barra no cambia mientras se escribe.
- Privacidad (es y en): la expresión sigue sin salir del navegador, tampoco al compartir un enlace (va después de `#`).

### C — Copiar y exportar

- «Copiar tabla» (texto separado por tabulaciones, para Excel o Sheets), «CSV» (UTF-8 con BOM; separador «;» en español y «,» en inglés) y «LaTeX» (menú: copiar o descargar `.tex`; un `tabular` con `\neg`, `\land`, `\lor`, `\oplus`, `\rightarrow`, `\leftrightarrow`).
- Exportan exactamente las columnas visibles (variables, pasos si el interruptor está encendido, resultado), **sin el número de fila**, con V/F o T/F según el idioma. Los encabezados salen de la expresión original y las etiquetas de los pasos, **nunca** del texto de `formatHeader()`.
- Archivos: `tabla-de-verdad.csv` / `.tex` en español y `truth-table.csv` / `.tex` en inglés.
- Confirmación específica debajo de los botones (variante 5-A del mockup), en un espacio reservado, con `aria-live="polite"`.

### D — Tabla y campo según el mockup (decisiones 1 a 6)

- Encabezado en una sola barra, sin saltos de línea; columna del resultado normal (no fija) con la expresión completa; cuadrícula 2-B con separadores gruesos en los 4 grupos; barra de desplazamiento propia sin escalón en el encabezado; tamaños fluidos sin saltos; tarjeta del ancho de su contenido; píldora en su propio renglón y acciones debajo; interruptor centrado.
- **Revierte decisiones de la 3.0.1** (encabezados partidos en celular y columna del resultado fija). Las pruebas que cambian se explican antes de cambiarlas.

### E (opcional) — Límite de 10 variables

Solo si D está cerrado con todas las pruebas en verde. `MAX_VARIABLES` de 8 a 10 (1.024 filas), sin virtualización ni paginación. Si en algún proyecto generar la tabla (o exportarla) pasa de 1 s o la página deja de responder, no se aplica y se anotan aquí las mediciones. El teclado se queda con 8 variables. Cambio de decisión (18-12-2026): se aplica aunque WebKit pase de 1 s, con un aviso de espera.

**Resultado (18-12-2026): aplicado, con aviso de espera.** El límite pasa a 10 variables (1.024 filas). La sección explicativa dice «hasta 10 variables» en es y en; el teclado sigue con 8.

- **Primera medición (sin aviso):** en iPhone (WebKit), generar la tabla más pesada tardaba 0,85–0,99 s sola y 1,2–1,6 s con la suite en paralelo, por encima de 1 s. Por eso se agregó el aviso.
- **Aviso «Generando tabla…» / «Generating table…»** con 9 o 10 variables:
  - aparece y se pinta un cuadro antes de construir la tabla, en una región `role="status"` con `aria-live`;
  - «Generar tabla» queda deshabilitado mientras tanto y recupera el foco si lo tenía;
  - con 8 o menos no aparece;
  - funciona igual desde el botón, Enter, los ejemplos y `#expr`.
- **Construcción más eficiente:** las filas se arman como un solo texto HTML en lugar de celda por celda. En WebKit, la parte de JavaScript baja de ~85 a ~55 ms, pero el total casi no cambia: lo que tarda es el diseño (layout) del navegador, ~450 ms en WebKit y ~240 ms en Chromium. Se deja porque mejora un poco en todos los proyectos.

Mediciones con la expresión más pesada que cabe en 50 caracteres (`((a∧b)∨(c∧d))↔((e→f)Δ(~g∨h))∧(~(i→j)∨(a↔~b))∨~c`: 1.024 filas × 27 columnas), desde el clic en «Generar tabla» hasta la tabla pintada, 5 repeticiones:

| Proyecto | Antes, sola (ms) | Antes, en paralelo (ms) | Filas de una vez, sola (ms) | Filas de una vez, en paralelo (ms) | Final con aviso, sola (ms) | Final con aviso, en paralelo (ms) |
|---|---|---|---|---|---|---|
| desktop | 370–381 | 576–668 | 366–371 | 575–623 | 386–390 | 618–654 |
| android | 372–383 | 533–643 | 368–375 | 578–672 | 385–393 | 589–674 |
| iphone (WebKit) | 834–886 | 1.456–1.573 | 814–844 | 1.401–1.463 | 856–933 | 1.448–1.496 |
| android-small | 373–379 | 623–678 | 368–382 | 575–651 | 387–416 | 572–651 |

- La columna final incluye el cuadro que se deja para pintar el aviso (unos 16–30 ms).
- Exportar (copiar tabla, CSV y LaTeX) tarda menos de 17 ms en todos los proyectos.
- La página no deja de responder: el aviso se ve desde el primer cuadro, y el botón no acepta otro clic hasta que la tabla está lista.

### Pruebas

- **A:** todo lo que se prueba en español, también en inglés; `hreflang`; enlace de idioma; ninguna cadena en español en la versión en inglés ni al revés; analítica (script presente, peticiones interceptadas, sin cookies) también en las páginas en inglés.
- **B:** abrir con `#expr=` válida e inválida; el enlace copiado reproduce la misma tabla; ninguna petición de la página lleva la expresión.
- **C:** contenido exacto de TSV, CSV y LaTeX con y sin pasos, en los dos idiomas; sin U+2060; nombres de archivo; confirmaciones.
- **D:** cada `<th>` en una sola línea de 320 a 1440 px; bordes de cada fila alineados en todas sus celdas (medidos); recorrido de 320 a 1440 px de 10 en 10 sin saltos en el ancho del campo ni en el tamaño de letra; sin desborde de la página; contraste de las líneas de la cuadrícula y de la barra informado.
- En los 4 proyectos × 2 temas cuando aplique, con capturas antes/después en cada pausa.

### Cierre

- CHANGELOG `[3.3.0]`, `npm version 3.3.0 --no-git-tag-version`, README, esta hoja de ruta (Fase 4 terminada) y `<lastmod>` del sitemap.
- Push de la rama y pull request hacia `main`. La etiqueta `v3.3.0` la crea Juan sobre el commit del merge.

---

## Después de la 3.2.0 (decidir antes de desarrollar cada una)

En orden de importancia sugerido. **Ninguna se desarrolla sin que Juan la apruebe primero.** Las que cambian la interfaz llevan antes su mockup incremental.

| # | Tarea | Pendiente de decidir |
|---|---|---|
| 1 | **Dominio propio:** se movió al final de la lista (tarea 20) | — |
| 2 | ✅ **SEO básico:** hecho en la 3.2.0 | — |
| 3 | ✅ **Sección explicativa:** hecha en la 3.1.0 | — |
| 4 | ✅ **Analítica sin cookies (GoatCounter)** + página de privacidad: hechas en la 3.2.0 | — |
| 5 | ✅ **Contraste del mensaje de error:** hecho en la 3.0.1 | — |
| 6 | **Detalles del CSS:** ✅ las fuentes pasaron a `system-ui` en la 3.1.0. Siguen pendientes las variables `--shadow-dark` y `--shadow-light`, que se usan pero no están definidas | Definirlas o quitar su uso |
| 7 | ✅ **Versión en inglés:** hecha en la 3.3.0 | — |
| 8 | ✅ **Clasificación:** hecha en la 3.1.0 | — |
| 9 | **Modo 1/0**, con las filas en orden binario ascendente | Ubicación del control |
| 10 | ✅ **Enlace para compartir:** hecho en la 3.3.0, con `#expr=…` (GoatCounter envía siempre el query string; el fragmento no sale del navegador) | — |
| 11 | ✅ **Copiar y exportar:** hecho en la 3.3.0 | — |
| 12 | **Historial** de expresiones en `localStorage` (máximo 10, sin duplicados, botón para borrarlo) | Ubicación en la interfaz |
| 13 | ✅ **Donaciones:** enlace a Ko-fi en el pie y `.github/FUNDING.yml` con `ko_fi: juovvar`, hechos en la 3.1.0. GitHub Sponsors descartado por ahora | — |
| 14 | **Afiliados:** 1 o 2 cursos recomendados (Coursera o Udemy vía Impact) en la sección explicativa, con aviso de enlace de afiliado | Cursos y aprobación en Impact |
| 15 | **Etiquetas LibreJS** (`@license` / `@license-end`) en cada archivo JavaScript. **Ojo:** desde la 3.1.0 hay un script en línea al inicio de `<body>` (aplica el tema guardado antes del primer pintado); también necesitará su etiqueta `@license`, y si algún día se agrega una **Content-Security-Policy** sin `'unsafe-inline'`, habrá que permitirlo con su hash (`'sha256-…'`), que cambia con cualquier cambio del script. Desde la 3.2.0, esa CSP también tendrá que permitir GoatCounter: `https://gc.zgo.at` en `script-src` y `https://juovvar.goatcounter.com` para el envío de las visitas | Confirmar si se hace |
| 16 | **Portugués y ruso** | Orden y quién revisa las traducciones |
| 17 | **Funciones avanzadas:** equivalencia de 2 expresiones, validación de argumentos, NAND/NOR, FND/FNC | Cuáles y en qué orden |
| 18 | **Suite de herramientas de matemáticas discretas** (largo plazo) | — |
| 19 | ✅ **Ancho máximo del resultado en escritorio:** resuelto en la 3.3.0: la columna del resultado dejó de ser fija | — |
| 20 | **Dominio propio (lo último de todo).** Hosting decidido: GitHub Pages. Al comprar el dominio: actualizar `canonical`, `og:url`, `og:image`, el JSON-LD y el sitemap, el enlace de la franja de la rama `java` y la propiedad de Search Console; reconsiderar Cloudflare Web Analytics | Nombre del dominio |
| 21 | **Logo en SVG (prioridad baja):** redibujar el logo (la compuerta lógica sobre el azul) en SVG para que los íconos queden nítidos a cualquier tamaño. Hoy `npm run icons` parte de `tools/icons/logo.png`, de 106 × 79 px, y en `favicon-192.png` y `apple-touch-icon.png` se agranda unas 1,8 veces (bordes suaves) | Si se hace, y si se conserva el degradado del azul |
