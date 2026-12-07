# analisiscenso

Este archivo contiene datos del Censo 2022 de Argentina (INDEC), preparados para armar
tableros y visualizaciones (curso *IA Generativa para Todos* — Clase 08, Paso 38:
"Tablero: gráficos y números").

## Contenido

| Archivo | Descripción |
|---|---|
| `datos_censo_2022.xlsx` | Libro de Excel con 14 hojas de datos del Censo Nacional de Población, Hogares y Viviendas 2022 |

## Hojas del Excel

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

## Fuente

- INDEC, Censo Nacional de Población, Hogares y Viviendas 2022. Resultados definitivos:
  https://censo.gob.ar/index.php/datos_definitivos/
- Censos históricos (1869-2010): Dirección General de Estadística y Censos de Entre Ríos,
  https://www.entrerios.gov.ar/dgec/censos-historicos/

## Notas

- Los porcentajes de hogares están calculados sobre el total de hogares de cada provincia.
- La Ciudad Autónoma de Buenos Aires tiene una densidad muy alta: conviene probar los
  gráficos de dispersión con y sin ella.
- Los datos se incluyen con fines educativos.

## Historial de modificaciones

- **2026-12-06**: se crea el repositorio y se agrega `datos_censo_2022.xlsx` (14 hojas,
  datos INDEC Censo 2022) junto con esta descripción.
