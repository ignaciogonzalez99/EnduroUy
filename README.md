# EnduroUy

Plataforma web para consultar categorías, calendarios, resultados y rankings del campeonato de Enduro en Uruguay.

## Correrlo

Hace falta Node 22.23.4 o más nuevo.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # deja el sitio listo en dist/
```

## Cambiar los datos

- `datos/temporada-AAAA.xlsx`: fechas, resultados, inscripciones y ajustes de una temporada. Los puntos y el ranking se calculan solos (`src/lib/temporada.ts`).
- `src/data/notas-fechas.json`: enlace a la crónica y aclaraciones de sede.
- `src/data/categorias.json`: edad, máquina y placa de cada categoría.

La página `/cargar` revisa un Excel y muestra cómo queda, sin enviarlo a ningún lado. Para publicarlo hay que subirlo a `datos/` con el mismo nombre. Si el Excel tiene errores, `npm run build` falla y dice en qué fila.

**Los resultados de `datos/temporada-2026.xlsx` son simulados**, con pilotos inventados. El sitio lo avisa mientras alguna fila tenga `simulado` en la columna `fuente`.

## Documentos

- [Definición de la primera versión](docs/definicion.md)
- [Modelo de datos y columnas del Excel](docs/modelo-datos/modelo.md)
- [Resultados reales de 2026, parciales y solo de adultos](docs/datos-reales/temporada-2026-parcial.xlsx). El sitio no los usa todavía.

## Fuentes

Las categorías salen del [reglamento 2026 de la FUM](https://nuevo.fum.org.uy/wp-content/uploads/2026/05/enduro_2026.pdf). Los días y las sedes, del [calendario previo](https://motociclismouruguayo.com/2025/12/30/calendario-de-fechas-2026/) y de las [crónicas de cada fecha](https://motociclismouruguayo.com/category/enduro/). La sede de la fecha 3 todavía no está confirmada con una crónica.

## Lo que falta

Reemplazar los resultados simulados por los reales y elegir dónde se aloja el sitio.
