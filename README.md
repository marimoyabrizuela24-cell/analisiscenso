# analisiscenso

Tablero web interactivo con los datos del **Censo Nacional 2022** de Argentina (INDEC),
más el libro de Excel original con el que se armaron los indicadores.

**Sitio:** HTML, CSS y JavaScript puro + Chart.js. Sin backend, sin build: se publica
directo en Vercel (o en cualquier hosting estático).

## Estructura del proyecto

| Archivo | Descripción |
|---|---|
| `index.html` | Página del tablero: encabezado, KPIs, gráficos y tablas |
| `style.css` | Tema oscuro, grilla responsive y estilos de tablas |
| `script.js` | Carga de datos, gráficos (Chart.js), buscador y orden de tablas |
| `data.json` | Todos los datos usados por la página, extraídos del Excel |
| `datos_censo_2022.xlsx` | Libro original con 14 hojas del Censo 2022 |

## Cómo verlo localmente

El `index.html` no puede abrirse con doble clic, porque el navegador bloquea
`fetch('data.json')` con el protocolo `file://`. Hay que servirlo:

```bash
python -m http.server 8000
```

y abrir `http://localhost:8000`.

## Qué muestra el tablero

- **Encabezado** violeta con el título "Censo 2022 - Tableros" y datos destacados.
- **6 tarjetas KPI** con contador animado: población total, hogares, densidad, edad
  mediana, internet en la vivienda y cloaca (Argentina + referencia de Catamarca).
- **Gráficos**:
  1. Barras verticales: población por provincia (2022).
  2. Dona: combustible principal para cocinar (agregado nacional).
  3. Líneas: población total en cada censo, 1869-2022.
  4. Barras horizontales: pirámide de población por edad y sexo.
  5. Líneas: % de población de 65 años y más (Argentina vs. Catamarca).
  6. Radar: Catamarca vs. país en servicios del hogar y cobertura de salud.
- **Tabla de provincias** con buscador y orden por cualquiera de sus 11 columnas.
- **Tabla de departamentos de Catamarca** con orden por columnas.
- **Pie** con la fuente INDEC y los enlaces oficiales.

## Diseño

- Tema oscuro: fondo `#0F172A`, tarjetas `#1E293B`, texto `#F8FAFC`,
  texto secundario `#CBD5E1`, líneas de grilla `#334155`.
- Encabezado violeta profundo `#2E1065` con título amarillo `#FACC15` y borde inferior de
  4 px (contraste del título: 9,95:1; con el violeta original `#6D28D9` era 4,64:1).
- Paleta de gráficos en orden fijo: `#FACC15`, `#8B5CF6`, `#E879F9`, `#2DD4BF`.
- Tipografías de Google Fonts: Poppins 600 (títulos) e Inter (texto y números).
- Bordes de 12 px, línea superior de color de 3 px, sin sombras pesadas y adaptable
  a celular.

## Publicar en Vercel

1. Subir el proyecto a un repositorio de GitHub (por ejemplo `analisiscenso`).
2. Entrar a <https://vercel.com/new>, conectar GitHub e importar el repositorio.
3. Framework preset: **Other**. Build command: vacío. Output directory: `.` (raíz).
4. Deploy. Vercel sirve `index.html` y `data.json` como archivos estáticos.

Alternativa con CLI:

```bash
npm i -g vercel
vercel --prod
```

## Datos

### Hojas del Excel

| Hoja | Contenido | Gráficos sugeridos |
|---|---|---|
| `Inicio` | Índice del libro | — |
| `1 Totales` | Números clave de Argentina y Catamarca (2022) | KPI con contador, velocímetro, barra de progreso |
| `2 Provincias` | Población 2010/2022, crecimiento, mujeres, varones, superficie y densidad por provincia | Barras, barras horizontales, burbujas, tabla |
| `3 Cocina` | Hogares según combustible principal para cocinar, por provincia | Barras apiladas |
| `4 Servicios` | % de hogares con agua de red, cloaca, gas de red, internet y computadora, por provincia | Mapa de calor |
| `5 Catamarca vs pais` | Catamarca comparada con el total del país | Gráfico de radar |
| `6 Densidad e internet` | Densidad de población y % de hogares con internet, por provincia | Dispersión |
| `7 Censos 1869-2022` | Población total del país en cada censo nacional | Líneas, área |
| `8 Mayores de 65` | % de población de 65 años y más (Argentina y Catamarca, 1970-2022) | Líneas |
| `9 Salud y sexo` | Población por cobertura de salud y por sexo (2022) | Torta, dona, área polar |
| `10 Educacion` | Máximo nivel educativo alcanzado (embudo) | Embudo |
| `11 Nivel educativo` | Nivel educativo alcanzado, completo e incompleto | Barras apiladas, tabla |
| `12 Edades` | Población por grupo de edad y sexo registrado al nacer | Pirámide (barras horizontales) |
| `13 Deptos Catamarca` | Población por departamento de Catamarca (2010 y 2022) | Barras, tabla |

### Fuente

- INDEC, Censo Nacional de Población, Hogares y Viviendas 2022. Resultados definitivos:
  <https://censo.gob.ar/index.php/datos_definitivos/>
- Censos históricos (1869-2010): Dirección General de Estadística y Censos de Entre Ríos,
  <https://www.entrerios.gov.ar/dgec/censos-historicos/>

### Notas

- Los porcentajes de hogares están calculados sobre el total de hogares de cada provincia.
- La Ciudad Autónoma de Buenos Aires tiene una densidad muy alta: conviene leer los
  gráficos de dispersión con y sin ella.
- Los datos se incluyen con fines educativos.

## Historial de modificaciones

- **2026-12-06**: se crea el repositorio y se agrega `datos_censo_2022.xlsx` (14 hojas,
  datos INDEC Censo 2022) junto con esta descripción.
- **2026-12-06**: se agrega el tablero web (`index.html`, `style.css`, `script.js` y
  `data.json`): 6 KPIs, 6 gráficos con Chart.js, tabla de provincias con buscador y
  orden, tabla de departamentos de Catamarca y pie con la fuente INDEC.
- **2026-12-06**: se oscurece el encabezado de `#6D28D9` a `#4C1D95` y luego a `#2E1065`
  para que el título amarillo gane contraste (de 4,64:1 a 9,95:1).
