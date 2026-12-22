# EnduroUy: definición de la primera versión

22 de diciembre de 2026

La primera versión de EnduroUy reúne en un solo lugar, cómodo en el celular, las categorías, el calendario, los resultados y el ranking del Campeonato Uruguayo de Enduro de motos y cuatriciclos. Hoy esa información es pública, pero está repartida entre varios sitios y formatos.

Lo marcado como **Suposición** no está confirmado. Todo lo demás sale de las fuentes enlazadas o es una propuesta.

El sitio cubre el campeonato que regula la Federación Uruguaya de Motociclismo (FUM), empezando por la temporada 2026. Existe otro [Campeonato Nacional de Enduro, el ecuestre](https://caballoscriollos.com.uy/2026/11/campeonato-nacional-de-enduro-2026-resultados-finales/), y conviene que el sitio aclare la diferencia.

Por ahora el sitio es independiente. Debe decirlo a la vista, no presentarse como oficial y enlazar a la FUM como fuente.

## Dónde está hoy la información

| Dato | Dónde se publica | Limitación |
| --- | --- | --- |
| Categorías y puntaje | [Reglamento de Enduro 2026](https://nuevo.fum.org.uy/wp-content/uploads/2026/05/enduro_2026.pdf) de la FUM | PDF |
| Calendario | [Calendarios de la FUM](https://nuevo.fum.org.uy/calendarios-2026/) | Es una imagen: no se puede buscar ni filtrar |
| Resultados | [Página de Enduro de la FUM](https://nuevo.fum.org.uy/disciplina/enduro/), con enlaces a SpeedHive, y [Motociclismo Uruguayo](https://motociclismouruguayo.com/category/enduro/) | La página de la FUM enlaza solo 3 de las 8 fechas; en las notas revisadas del otro sitio hay posiciones, sin puntos |
| Ranking | [Rankings de la FUM](https://nuevo.fum.org.uy/rankings/), con enlace a SpeedHive | El enlace es general, no lleva directo a Enduro |

## Qué muestra cada sección

### Categorías

Una ficha por categoría con edad, cilindrada, particularidades y enlace a su ranking. El reglamento 2026 define 13, más una categoría invitada:

- **Motos:** Senior, Junior, Master A (40 años o más), Master B (50 o más), Master C (60 o más), Promocional Amateur, Mecánica Nacional y Master Mecánica Nacional (40 o más).
- **Cuatriciclos:** Racing, Master (38 o más) y Mecánica Nacional.
- **Infantiles:** Junior Kids (hasta 14) y Escuela Enduro (hasta 9, de exhibición y sin ranking).

Los nombres varían según la fuente. Las crónicas de 2026, por ejemplo, separan [Enduro Kids y Cuadri Kids](https://primerapagina.com.uy/deporte/la-5a-fecha-del-campeonato-uruguayo-de-enduro-se-corrio-en-playa-pascual/). Hay que fijar una lista única.

### Calendario

Las fechas de la temporada en orden, con la próxima destacada. Cada una muestra número, días, lugar, departamento, club organizador, estado, enlace a la [inscripción de la FUM](https://app.urupro.com.uy/microfac_fum/inscripcioncarreraspilotos/) y, después de correrse, sus resultados.

El estado (confirmada, cambiada, suspendida, corrida) es necesario porque el calendario se mueve. El [previsto para 2026](https://motociclismouruguayo.com/2025/12/30/calendario-de-fechas-2026/) ponía la 6.ª fecha en Marelli, Maldonado, y la 7.ª en Minas. Al final [la 6.ª se corrió en Lavalleja y la 7.ª en Marelli](https://motociclismouruguayo.com/category/enduro/).

### Resultados

Para cada fecha y categoría: puesto, número, piloto, vueltas, tiempo o diferencia, y puntos. El sprint del sábado va aparte. Cada resultado dice si es provisorio u oficial, porque el reglamento lo considera provisorio mientras haya reclamos o verificaciones pendientes.

**Suposición:** alcanza con el resultado final. Los tiempos vuelta a vuelta quedan en SpeedHive, con un enlace.

### Rankings

Una tabla por temporada y categoría: puesto, piloto, puntos por fecha, fecha descartada y total. Al tocar un piloto se ven sus resultados de la temporada.

## Cómo se calculan los puntos

El sistema calcula el ranking a partir de los resultados, así nadie suma a mano. Estos son los valores del reglamento 2026:

| Puesto | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Carrera | 25 | 22 | 20 | 18 | 16 | 15 | 14 | 13 | 12 | 11 |
| Sprint | 13 | 10 | 8 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |

En la carrera, del puesto 11 al 20 se suman de 10 a 1 puntos, bajando de a uno.

- **Para puntuar** hay que completar la mitad de la prueba y cruzar la bandera a cuadros.
- **Descarte:** se descuenta la fecha con menos puntos, aunque sea cero. No se puede descartar una fecha no corrida ni una descalificación.
- **Varias categorías:** un piloto puede correr en más de una, con excepciones, y suma por separado en cada una (**suposición**).
- **Pilotos extranjeros invitados:** aparecen en resultados, pero no suman puntos.

Los puntos de sprint se suman a los de la carrera en el total de cada fecha. Otras dos reglas, confirmadas por el responsable del proyecto:

- **Fechas a dos mangas:** cada manga reparte la tabla completa y se suman las dos.
- **Empate en el campeonato:** no se desempata; los empatados mantienen el mismo puesto.

La tabla de puntos y el descarte se guardan por temporada, para que un cambio de reglamento no altere los años anteriores.

## Quién carga los datos

El responsable del proyecto carga los datos con archivos Excel, por ahora sin usuario ni contraseña. El público solo consulta.

1. Abre la sección de carga y elige el Excel.
2. El sitio lo revisa en el navegador, avisa si hay errores y muestra cómo quedarían los resultados y el ranking. Todavía no cambia nada público.
3. Para publicar, sube ese archivo al repositorio en GitHub. Así nadie más puede modificar los datos, aunque la sección no pida usuario.

Las columnas del Excel están en el modelo de datos del repositorio.

**Datos para empezar:** el sitio usa una temporada 2026 simulada, con pilotos inventados y las fechas reales, y la muestra con el aviso «datos simulados». Aparte hay un [Excel con los resultados reales](datos-reales/temporada-2026-parcial.xlsx) publicados de 7 de las 8 fechas. Le faltan la fecha 3, casi todos los sprints y los puestos después del quinto.

No propongo copiar datos de SpeedHive automáticamente en esta versión. Falta saber si permite exportarlos y con qué permiso.

Los nombres de los pilotos se publican. Por ahora, los nombres reales de las categorías infantiles y Teens no se suben a GitHub, porque son menores y el repositorio es público.

## Tecnología y hosting

Recomiendo **Astro y Vercel, los dos gratis**. El costo mensual es US$ 0, sin contar un dominio propio.

- **Astro** genera páginas estáticas a partir de los datos, livianas para el celular.
- **Vercel** publica el sitio desde GitHub.
- **Supabase** queda para más adelante, si se quiere publicar desde el sitio con usuario y contraseña.

El [plan gratis de Supabase](https://supabase.com/pricing) se pausa tras una semana sin actividad y no incluye copias de seguridad automáticas. Conviene tenerlo en cuenta si se llega a esa etapa.

Si va a haber publicidad o patrocinadores, hay que revisar antes si el [plan gratis de Vercel](https://vercel.com/docs/plans/hobby) lo permite.

## Fuera de la primera versión

Inscripciones y pagos, tiempos en vivo, cuentas de pilotos, campeonatos regionales, ranking por marcas o equipos, noticias y aplicación móvil.
