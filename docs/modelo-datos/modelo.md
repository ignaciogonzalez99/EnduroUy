# Modelo de datos de EnduroUy

Se cargan los resultados; los puntos y el ranking se calculan, nunca se guardan. El sitio usa hoy el Excel de `datos/`; el esquema SQL queda para cuando haga falta una base. Sirve igual con una base de datos o con archivos dentro del sitio.

EnduroUy es un sitio independiente. Las reglas salen del [reglamento de enduro FUM 2026](https://www.fum.org.uy/sitio/Reglamentos/enduro_2026.pdf).

## Piezas

```mermaid
flowchart TD
  Temporada --> Categoria["Categoría<br/>requisitos de cada año"]
  Temporada --> Fecha --> Prueba["Prueba<br/>sprint, carrera o manga"]
  Categoria --> Inscripcion["Inscripción<br/>piloto + categoría + año"]
  Piloto --> Inscripcion
  Inscripcion --> Resultado["Resultado<br/>puesto, número, estado"]
  Prueba --> Resultado
  Resultado --> Ranking["Ranking (calculado)"]
  Puntos["Tabla de puntos"] --> Ranking
```

- Un piloto tiene una inscripción por categoría y suma por separado en cada una.
- El número de moto va en cada resultado y no identifica al piloto: en 2026 hay números repetidos.
- El piloto guarda las variantes de su nombre.
- Dos resultados pueden compartir puesto.
- La fecha de nacimiento es privada y solo sirve para validar la categoría.

## Reglas de puntos

| Regla | Valor | Origen |
| --- | --- | --- |
| Carrera, puestos 1 a 20 | 25, 22, 20, 18, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1 | Art. 36.1 |
| Dos mangas | Cada una da el puntaje completo y se suman | Confirmado por el responsable |
| Sprint, puestos 1 a 9 | 13, 10, 8, 6, 5, 4, 3, 2, 1 | Art. 36.4 |
| Actividad extra del sábado | 10 puntos para cada participante | Art. 36.3 |
| Condición para puntuar | Correr al menos el 50 % y cruzar la bandera a cuadros | Art. 36.2 |
| Total de la fecha | Sprint más carrera | Art. 36.5 |
| Descarte | La fecha de menos puntos, aunque sea cero; nunca la última, una no corrida o una con descalificación | Art. 6.2 |
| Extranjero invitado | Corre, pero no suma | Art. 7.3 |
| Empate en el ranking anual | Comparten puesto | Confirmado por el responsable |
| Descarte de quien faltó a una fecha | Se aplica igual | **Supuesto, a confirmar** |
| Puesto detrás de un invitado | Cobra por su puesto real, no sube uno | **Supuesto, a confirmar** |

## Columnas del Excel

**Resultados:** una fila por piloto y prueba, sin puntos.

| Columna | Qué lleva | Obligatoria |
| --- | --- | --- |
| anio | 2026 | Sí |
| fecha | Número de fecha, 1 a 8 | Sí |
| prueba | carrera, sprint, actividad_extra o clasificacion | Sí |
| manga | 1 o 2; vacío equivale a 1 | No |
| categoria | id de la categoría, como senior o master-a | Sí |
| puesto | Puesto en la categoría; se repite si hay empate | Solo si clasificó |
| numero | Número de la moto, como texto | No |
| piloto | Nombre y apellido | Sí |
| estado | clasificado, no_clasificado, abandono, no_largo o descalificado | Sí |
| vueltas, tiempo, mejor_vuelta | Datos del cronometraje | No |
| fuente | Enlace o nombre de la planilla | No |

Las otras hojas:

- **Fechas:** anio, fecha, inicio, fin, sede, localidad, departamento, estado, vale_puntos.
- **Inscripciones:** anio, categoria, piloto, suma_puntos, club, marca, modelo.
- **Ajustes:** anio, fecha, categoria, piloto, puntos, motivo.
- **Categorias:** id, nombre, vehiculo, edad_min, edad_max, requisitos.

Si un nombre no coincide con ningún piloto cargado, la carga debe preguntar si es nuevo o una variante.

## Archivos

- `esquema.sql`: tablas y vistas de cálculo (PostgreSQL 14 o posterior).
- `prueba-reglas.sql`: comprueba descarte, descalificación, dos mangas, invitado y ajustes con pilotos inventados.

Los resultados reales publicados de 2026 están, solo con adultos, en [temporada-2026-parcial.xlsx](../datos-reales/temporada-2026-parcial.xlsx). Los nombres de Kids y Teens no se suben, porque son menores y el repositorio es público.
