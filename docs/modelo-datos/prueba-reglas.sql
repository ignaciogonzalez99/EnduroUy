-- PRUEBA DE REGLAS con pilotos INVENTADOS. Correr después de esquema.sql, con las tablas de puntos y las categorías ya cargadas.
-- No deja nada guardado: termina en ROLLBACK.
BEGIN;
INSERT INTO temporada(anio,nombre) VALUES (1900,'PRUEBA INVENTADA');
INSERT INTO categoria_temporada(anio,categoria_id) VALUES (1900,'senior');
INSERT INTO piloto(id,nombre) SELECT 'x-'||c, 'Inventado '||c FROM unnest('{A,B,C,D}'::text[]) c;
INSERT INTO inscripcion(id,anio,categoria_id,piloto_id,suma_puntos) SELECT 'i'||c,1900,'senior','x-'||c, c<>'D' FROM unnest('{A,B,C,D}'::text[]) c;
INSERT INTO fecha(id,anio,numero,inicio,fin,estado) SELECT 'x'||n,1900,n,'1900-01-01','1900-01-01','disputada' FROM generate_series(1,3) n;
INSERT INTO prueba(id,fecha_id,tipo,manga,tabla_puntos_id) VALUES ('x1a','x1','carrera',1,'fum-2026-carrera'),('x1b','x1','carrera',2,'fum-2026-carrera'),('x2q','x2','clasificacion',1,NULL),('x2a','x2','carrera',1,'fum-2026-carrera'),('x3e','x3','actividad_extra',1,'fum-2026-extra'),('x3a','x3','carrera',1,'fum-2026-carrera');
INSERT INTO resultado(prueba_id,inscripcion_id,posicion,estado) VALUES
('x1a','iA',1,'clasificado'),('x1b','iA',2,'clasificado'),('x2a','iA',NULL,'abandono'),('x3a','iA',2,'clasificado'),
('x1a','iB',2,'clasificado'),('x1b','iB',1,'clasificado'),('x2a','iB',NULL,'descalificado'),('x3a','iB',1,'clasificado'),('x3e','iB',9,'clasificado'),
('x2q','iC',1,'clasificado'),('x2a','iC',NULL,'no_largo'),('x3a','iC',4,'clasificado'),('x1a','iC',4,'clasificado'),
('x1a','iD',3,'clasificado');
INSERT INTO ajuste_puntos(fecha_id,inscripcion_id,puntos,motivo) VALUES ('x3','iC',-5,'inventado');
SELECT * FROM ranking WHERE anio=1900 ORDER BY puesto;
-- Esperado: A 69, B 35 (descarta 47, porque su fecha 2 fue descalificación), C 31, D 0 (invitado).
ROLLBACK;
