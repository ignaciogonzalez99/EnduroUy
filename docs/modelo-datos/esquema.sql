-- EnduroUy: modelo de datos, versión 1 (PostgreSQL 14 o posterior).
-- Los puntos NO se guardan: se calculan con las vistas del final.
-- [SUPUESTO] marca lo que el reglamento FUM 2026 no aclara.

CREATE TABLE tabla_puntos (
  id           text PRIMARY KEY,              -- 'fum-2026-carrera'
  descripcion  text NOT NULL,
  puntos_fijos int                            -- p. ej. 10 por la actividad extra (art. 36.3)
);
CREATE TABLE puntos_posicion (
  tabla_id text REFERENCES tabla_puntos,
  posicion int CHECK (posicion > 0),
  puntos   int NOT NULL CHECK (puntos >= 0),
  PRIMARY KEY (tabla_id, posicion)
);

CREATE TABLE temporada (
  anio            int PRIMARY KEY,
  nombre          text NOT NULL,
  reglamento_url  text,
  descartes       int NOT NULL DEFAULT 1 CHECK (descartes >= 0)  -- art. 6.2
);

CREATE TABLE categoria (
  id       text PRIMARY KEY,                  -- 'senior', 'master-a'
  nombre   text NOT NULL,
  vehiculo text NOT NULL CHECK (vehiculo IN ('moto','cuadriciclo'))
);
CREATE TABLE categoria_temporada (            -- requisitos: pueden cambiar cada año
  anio         int  REFERENCES temporada,
  categoria_id text REFERENCES categoria,
  edad_min     int,
  edad_max     int,
  requisitos   text,
  suma_ranking boolean NOT NULL DEFAULT true, -- Escuela Enduro: false (art. 14.10)
  PRIMARY KEY (anio, categoria_id)
);

CREATE TABLE fecha (
  id           text PRIMARY KEY,              -- '2026-08'
  anio         int  NOT NULL REFERENCES temporada,
  numero       int  NOT NULL CHECK (numero > 0),
  inicio       date NOT NULL,
  fin          date NOT NULL,
  sede         text,
  localidad    text,
  departamento text,
  estado       text NOT NULL DEFAULT 'programada'
               CHECK (estado IN ('programada','disputada','suspendida')),
  vale_puntos  boolean NOT NULL DEFAULT true, -- false si no se corrió el 50 % (art. 42)
  UNIQUE (anio, numero),
  CHECK (fin >= inicio)
);
CREATE TABLE prueba (                         -- cada salida que da un resultado dentro de la fecha
  id              text PRIMARY KEY,           -- '2026-08-carrera'
  fecha_id        text NOT NULL REFERENCES fecha,
  tipo            text NOT NULL CHECK (tipo IN ('clasificacion','sprint','actividad_extra','carrera')),
  manga           int  NOT NULL DEFAULT 1,    -- 1 y 2 cuando hay dos mangas
  tabla_puntos_id text REFERENCES tabla_puntos, -- vacío = no da puntos (clasificación)
  completa        boolean NOT NULL DEFAULT true, -- false = solo se publicó parte de las posiciones
  fuente_url      text,
  UNIQUE (fecha_id, tipo, manga)
);

CREATE TABLE piloto (
  id               text PRIMARY KEY,          -- 'nombre-apellido'
  nombre           text NOT NULL,             -- como se muestra
  otros_nombres    text[] NOT NULL DEFAULT '{}', -- variantes vistas en las fuentes
  pais             text NOT NULL DEFAULT 'UY',
  fecha_nacimiento date                       -- PRIVADO: solo para validar la categoría
);
CREATE TABLE inscripcion (                    -- un piloto en una categoría durante una temporada
  id           text PRIMARY KEY,              -- '2026-senior-nombre-apellido'
  anio         int  NOT NULL,
  categoria_id text NOT NULL,
  piloto_id    text NOT NULL REFERENCES piloto,
  club         text,
  marca        text,                          -- para el ranking de marcas (art. 38)
  modelo       text,
  suma_puntos  boolean NOT NULL DEFAULT true, -- false: extranjero invitado (art. 7.3)
  FOREIGN KEY (anio, categoria_id) REFERENCES categoria_temporada,
  UNIQUE (anio, categoria_id, piloto_id)
);

CREATE TABLE resultado (
  prueba_id       text REFERENCES prueba,
  inscripcion_id  text REFERENCES inscripcion,
  numero          text,                       -- texto: '08' y '8' aparecen en las fuentes
  posicion        int CHECK (posicion > 0),   -- dentro de la categoría; puede repetirse (empate)
  estado          text NOT NULL DEFAULT 'clasificado'
                  CHECK (estado IN ('clasificado','no_clasificado','abandono','no_largo','descalificado')),
  vueltas         int,
  tiempo_ms       bigint,
  mejor_vuelta_ms bigint,                     -- desempata la prueba (art. 33)
  PRIMARY KEY (prueba_id, inscripcion_id),
  CHECK (estado <> 'clasificado' OR posicion IS NOT NULL)
);
CREATE TABLE ajuste_puntos (                  -- sanciones y correcciones, siempre con motivo
  id             int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fecha_id       text NOT NULL REFERENCES fecha,
  inscripcion_id text NOT NULL REFERENCES inscripcion,
  puntos         int  NOT NULL,               -- negativo si resta
  motivo         text NOT NULL
);
CREATE TABLE campeon_oficial (                -- lo que proclamó la FUM, para contrastar
  anio         int,
  categoria_id text,
  piloto_id    text REFERENCES piloto,
  fuente_url   text,
  PRIMARY KEY (anio, categoria_id),
  FOREIGN KEY (anio, categoria_id) REFERENCES categoria_temporada
);

-- 1. Puntos de cada resultado.
-- [SUPUESTO] si un invitado que no suma termina 3.º, el 4.º sigue cobrando como 4.º.
CREATE VIEW puntos_prueba AS
SELECT r.prueba_id, p.fecha_id, r.inscripcion_id, r.estado,
       CASE WHEN r.estado = 'clasificado' AND i.suma_puntos AND f.vale_puntos
                 AND f.estado = 'disputada' AND ct.suma_ranking
            THEN COALESCE(tp.puntos_fijos, pp.puntos, 0) ELSE 0 END AS puntos
FROM resultado r
JOIN prueba p       ON p.id = r.prueba_id
JOIN fecha f        ON f.id = p.fecha_id
JOIN inscripcion i  ON i.id = r.inscripcion_id
JOIN categoria_temporada ct ON (ct.anio, ct.categoria_id) = (i.anio, i.categoria_id)
LEFT JOIN tabla_puntos tp    ON tp.id = p.tabla_puntos_id
LEFT JOIN puntos_posicion pp ON pp.tabla_id = p.tabla_puntos_id AND pp.posicion = r.posicion;

-- 2. Puntos por fecha: sprint + mangas (cada una completa, confirmado por el responsable) + extra (art. 36.5) + ajustes.
CREATE VIEW puntos_fecha AS
SELECT x.fecha_id, x.inscripcion_id, SUM(x.puntos)::int AS puntos,
       bool_or(x.participo) AS participo, bool_or(x.descalificado) AS descalificado
FROM (
  SELECT fecha_id, inscripcion_id, puntos,
         estado <> 'no_largo' AS participo, estado = 'descalificado' AS descalificado
  FROM puntos_prueba
  UNION ALL
  SELECT fecha_id, inscripcion_id, puntos, false, false FROM ajuste_puntos
) x GROUP BY x.fecha_id, x.inscripcion_id;

-- 3. Fechas descartadas: la(s) de menos puntos entre las corridas, aunque sea cero;
-- nunca la última, ni una no corrida, ni una con descalificación (art. 6.2).
-- [SUPUESTO] se aplica también a quien faltó a alguna fecha.
CREATE VIEW descarte AS
SELECT fecha_id, inscripcion_id, puntos FROM (
  SELECT pf.*, t.descartes,
         row_number() OVER (PARTITION BY pf.inscripcion_id ORDER BY pf.puntos, f.numero) AS orden
  FROM puntos_fecha pf
  JOIN fecha f     ON f.id = pf.fecha_id
  JOIN temporada t ON t.anio = f.anio
  WHERE pf.participo AND NOT pf.descalificado
    AND f.numero < (SELECT max(numero) FROM fecha u WHERE u.anio = f.anio AND u.estado <> 'suspendida')
) c WHERE orden <= descartes;

-- 4. Ranking. A igual puntaje comparten puesto (confirmado por el responsable, 2026-12-22).
CREATE VIEW ranking AS
SELECT s.anio, s.categoria_id, s.piloto_id,
       rank() OVER (PARTITION BY s.anio, s.categoria_id ORDER BY s.bruto - s.descartado DESC) AS puesto,
       s.bruto, s.descartado, s.bruto - s.descartado AS puntos,
       rank() OVER (PARTITION BY s.anio, s.categoria_id ORDER BY s.bruto DESC) AS puesto_sin_descarte
FROM (
  SELECT i.anio, i.categoria_id, i.piloto_id, SUM(pf.puntos)::int AS bruto,
         COALESCE((SELECT SUM(d.puntos) FROM descarte d WHERE d.inscripcion_id = i.id), 0)::int AS descartado
  FROM inscripcion i JOIN puntos_fecha pf ON pf.inscripcion_id = i.id
  GROUP BY i.id
) s;
