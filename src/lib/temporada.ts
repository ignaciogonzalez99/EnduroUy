// Lee una temporada desde las hojas del Excel, la valida y calcula puntos y ranking.
// Lo usan el sitio al generarse y la página /cargar en el navegador.

export type Celda = string | number | boolean | Date | null | undefined;
export interface Hoja { sheet: string; data: Celda[][] }

export interface Fecha { numero: number; inicio: string; fin: string; sede: string; localidad: string; departamento: string; estado: string; valePuntos: boolean }
export interface Resultado { fecha: number; prueba: string; manga: number; categoria: string; puesto: number | null; numero: string; piloto: string; estado: string; vueltas: string; tiempo: string; simulado: boolean; fuente: string }
export interface Ajuste { fecha: number | null; categoria: string; piloto: string; puntos: number; motivo: string }
export interface Temporada { anio: number; fechas: Fecha[]; resultados: Resultado[]; ajustes: Ajuste[]; invitados: string[]; sinPuntos: string[]; simulada: boolean }
export interface Problema { hoja: string; fila?: number; texto: string }
export interface PuestoRanking { puesto: number; piloto: string; numero: string; porFecha: Record<number, number>; ajuste: number; descarte: number | null; total: number }

// Reglamento FUM 2026, artículo 36.
const PUNTOS: Record<string, number[]> = {
  carrera: [25, 22, 20, 18, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
  sprint: [13, 10, 8, 6, 5, 4, 3, 2, 1],
};
const PUNTOS_ACTIVIDAD = 10;

export const PRUEBAS: Record<string, string> = { carrera: 'Carrera', sprint: 'Sprint', actividad_extra: 'Actividad extra', clasificacion: 'Clasificación' };
export const ESTADOS: Record<string, string> = { clasificado: 'Clasificado', no_clasificado: 'No clasificado', abandono: 'Abandono', no_largo: 'No largó', descalificado: 'Descalificado' };
const ESTADOS_FECHA = ['programada', 'disputada', 'suspendida', 'cancelada'];

const COLUMNAS: Record<string, string[]> = {
  Fechas: ['anio', 'fecha', 'inicio', 'fin', 'sede', 'localidad', 'departamento', 'estado', 'vale_puntos'],
  Resultados: ['anio', 'fecha', 'prueba', 'manga', 'categoria', 'puesto', 'numero', 'piloto', 'estado', 'vueltas', 'tiempo', 'fuente'],
  Inscripciones: ['anio', 'categoria', 'piloto', 'suma_puntos'],
  Ajustes: ['anio', 'fecha', 'categoria', 'piloto', 'puntos', 'motivo'],
};
const OPCIONALES = ['Inscripciones', 'Ajustes'];

const texto = (v: Celda) => (v === null || v === undefined ? '' : String(v).trim());
const clave = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export const clavePiloto = (categoria: string, piloto: string) => `${categoria}|${clave(piloto)}`;
const esNo = (v: Celda) => v === false || clave(texto(v)) === 'no';

function entero(v: Celda): number | null {
  const n = typeof v === 'number' ? v : /^\d+$/.test(texto(v)) ? Number(texto(v)) : NaN;
  return Number.isInteger(n) ? n : null;
}

function dia(v: Celda): string {
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v.toISOString().slice(0, 10);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto(v)) ?? undefined;
  const l = m ? undefined : /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto(v));
  const iso = m ? m[0] : l ? `${l[3]}-${l[2].padStart(2, '0')}-${l[1].padStart(2, '0')}` : '';
  const d = new Date(`${iso}T00:00:00Z`);
  return iso && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(iso) ? iso : '';
}

/** Excel guarda las horas como fracción de día o como fecha. */
function duracion(v: Celda): string {
  if (v instanceof Date) return v.toISOString().slice(11, 19);
  if (typeof v === 'number') return new Date(Math.round(v * 86400) * 1000).toISOString().slice(11, 19);
  return texto(v);
}

export function leerTemporada(hojas: Hoja[], categorias: { id: string; sumaPuntos?: boolean }[]): { temporada: Temporada | null; problemas: Problema[] } {
  const problemas: Problema[] = [];
  const error = (hoja: string, texto: string, fila?: number) => problemas.push({ hoja, fila, texto });

  const filas = (hoja: string) => {
    const h = hojas.find((x) => clave(x.sheet) === clave(hoja));
    if (!h) {
      if (!OPCIONALES.includes(hoja)) error(hoja, 'Falta esta hoja.');
      return [];
    }
    const cabezal = (h.data[0] ?? []).map((c) => clave(texto(c)));
    const faltan = COLUMNAS[hoja].filter((c) => !cabezal.includes(c));
    if (faltan.length) {
      error(hoja, `Faltan columnas: ${faltan.join(', ')}.`, 1);
      return [];
    }
    return h.data
      .slice(1)
      .map((datos, i) => ({ fila: i + 2, d: Object.fromEntries(cabezal.map((c, k) => [c, datos[k]])) as Record<string, Celda> }))
      .filter(({ d }) => Object.values(d).some((v) => texto(v) !== ''));
  };

  let anio: number | null = null;
  const mismoAnio = (hoja: string, fila: number, v: Celda) => {
    const a = entero(v);
    if (!a || a < 2000 || a > 2100) return error(hoja, 'El año falta o no es válido.', fila);
    anio ??= a;
    if (a !== anio) error(hoja, `Dice ${a}, pero el archivo es de ${anio}. Cada temporada va en su propio Excel.`, fila);
  };
  const categoriaOk = (hoja: string, fila: number, v: Celda) => {
    const c = texto(v);
    if (!categorias.some((x) => x.id === c)) error(hoja, c ? `No existe la categoría "${c}".` : 'Falta la categoría.', fila);
    return c;
  };

  const fechas: Fecha[] = [];
  for (const { fila, d } of filas('Fechas')) {
    mismoAnio('Fechas', fila, d.anio);
    const numero = entero(d.fecha);
    const inicio = dia(d.inicio);
    const fin = dia(d.fin);
    const estado = clave(texto(d.estado)) || 'programada';
    if (!numero) { error('Fechas', 'Falta el número de fecha.', fila); continue; }
    if (fechas.some((f) => f.numero === numero)) error('Fechas', `La fecha ${numero} está repetida.`, fila);
    if (!inicio || !fin) error('Fechas', 'El inicio o el fin no es un día válido.', fila);
    else if (fin < inicio) error('Fechas', 'El fin es anterior al inicio.', fila);
    if (!texto(d.sede) && !texto(d.localidad)) error('Fechas', 'Falta la sede o la localidad.', fila);
    if (!ESTADOS_FECHA.includes(estado)) error('Fechas', `No existe el estado "${estado}". Usá ${ESTADOS_FECHA.join(', ')}.`, fila);
    fechas.push({ numero, inicio, fin, sede: texto(d.sede), localidad: texto(d.localidad), departamento: texto(d.departamento), estado, valePuntos: !esNo(d.vale_puntos) });
  }
  if (!fechas.length && !problemas.length) error('Fechas', 'No hay ninguna fecha cargada.');

  const resultados: Resultado[] = [];
  const vistos = new Map<string, number>();
  for (const { fila, d } of filas('Resultados')) {
    mismoAnio('Resultados', fila, d.anio);
    const categoria = categoriaOk('Resultados', fila, d.categoria);
    const fecha = entero(d.fecha);
    const prueba = clave(texto(d.prueba)) || 'carrera';
    const estado = clave(texto(d.estado)).replaceAll(' ', '_') || 'clasificado';
    const manga = texto(d.manga) ? entero(d.manga) : 1;
    const puesto = entero(d.puesto);
    const piloto = texto(d.piloto).replace(/\s+/g, ' ');
    if (!fecha || (fechas.length && !fechas.some((f) => f.numero === fecha))) error('Resultados', `La fecha "${texto(d.fecha)}" no está en la hoja Fechas.`, fila);
    if (!PRUEBAS[prueba]) error('Resultados', `No existe la prueba "${prueba}".`, fila);
    if (!ESTADOS[estado]) error('Resultados', `No existe el estado "${estado}".`, fila);
    if (!manga || manga > 2) error('Resultados', 'La manga tiene que ser 1 o 2.', fila);
    if (!piloto) error('Resultados', 'Falta el nombre del piloto.', fila);
    if (texto(d.puesto) ? !puesto : estado === 'clasificado' && prueba !== 'actividad_extra') error('Resultados', 'El puesto falta o no es un número.', fila);
    const k = [fecha, prueba, manga, clavePiloto(categoria, piloto)].join('|');
    if (piloto && vistos.has(k)) error('Resultados', `${piloto} ya está en la fila ${vistos.get(k)} para la misma prueba.`, fila);
    else vistos.set(k, fila);
    const fuente = texto(d.fuente);
    resultados.push({
      fecha: fecha ?? 0, prueba, manga: manga ?? 1, categoria, puesto, piloto, estado, fuente,
      numero: texto(d.numero), vueltas: texto(d.vueltas), tiempo: duracion(d.tiempo), simulado: clave(fuente).startsWith('simulado'),
    });
  }

  const invitados: string[] = [];
  for (const { fila, d } of filas('Inscripciones')) {
    mismoAnio('Inscripciones', fila, d.anio);
    const c = categoriaOk('Inscripciones', fila, d.categoria);
    if (!texto(d.piloto)) error('Inscripciones', 'Falta el nombre del piloto.', fila);
    if (esNo(d.suma_puntos)) invitados.push(clavePiloto(c, texto(d.piloto)));
  }

  const ajustes: Ajuste[] = [];
  for (const { fila, d } of filas('Ajustes')) {
    mismoAnio('Ajustes', fila, d.anio);
    const c = categoriaOk('Ajustes', fila, d.categoria);
    const puntos = typeof d.puntos === 'number' ? d.puntos : /^-?\d+$/.test(texto(d.puntos)) ? Number(texto(d.puntos)) : NaN;
    const fecha = entero(d.fecha);
    // Sin fecha, el ajuste vale para toda la temporada.
    if (texto(d.fecha) && !(fecha && (!fechas.length || fechas.some((f) => f.numero === fecha)))) error('Ajustes', `La fecha "${texto(d.fecha)}" no está en la hoja Fechas.`, fila);
    if (!texto(d.piloto)) error('Ajustes', 'Falta el nombre del piloto.', fila);
    if (!Number.isInteger(puntos)) error('Ajustes', 'Los puntos no son un número entero.', fila);
    ajustes.push({ fecha, categoria: c, piloto: texto(d.piloto), puntos, motivo: texto(d.motivo) });
  }

  if (problemas.length || anio === null) return { temporada: null, problemas };
  fechas.sort((a, b) => a.numero - b.numero);
  return { temporada: { anio, fechas, resultados, ajustes, invitados, sinPuntos: categorias.filter((c) => c.sumaPuntos === false).map((c) => c.id), simulada: resultados.some((r) => r.simulado) }, problemas };
}

export function puntosDe(t: Temporada, r: Resultado): number {
  if (t.sinPuntos.includes(r.categoria)) return 0;
  if (r.estado !== 'clasificado' || t.invitados.includes(clavePiloto(r.categoria, r.piloto))) return 0;
  if (!t.fechas.find((f) => f.numero === r.fecha)?.valePuntos) return 0;
  if (r.prueba === 'actividad_extra') return PUNTOS_ACTIVIDAD;
  return (r.puesto && PUNTOS[r.prueba]?.[r.puesto - 1]) || 0;
}

/**
 * Fechas que se pueden descartar (artículo 6.2): todas menos la última, y recién cuando ya se corrió la anteúltima.
 * SUPUESTO a confirmar: también descarta quien faltó a alguna fecha.
 */
function descartables(t: Temporada): number[] {
  const validas = t.fechas.filter((f) => f.valePuntos && f.estado !== 'suspendida' && f.estado !== 'cancelada').map((f) => f.numero);
  const previas = validas.slice(0, -1);
  const anteultima = previas.at(-1);
  return t.resultados.some((r) => r.fecha === anteultima && r.prueba === 'carrera') ? previas : [];
}

export function ranking(t: Temporada, categoria: string): PuestoRanking[] {
  if (t.sinPuntos.includes(categoria)) return [];
  type Fila = Omit<PuestoRanking, 'puesto'> & { corrio: Set<number>; descalificado: Set<number> };
  const tabla = new Map<string, Fila>();
  const de = (piloto: string) => {
    const k = clavePiloto(categoria, piloto);
    if (!tabla.has(k)) tabla.set(k, { piloto, numero: '', porFecha: {}, ajuste: 0, descarte: null, total: 0, corrio: new Set(), descalificado: new Set() });
    return tabla.get(k)!;
  };
  for (const r of t.resultados) {
    if (r.categoria !== categoria || t.invitados.includes(clavePiloto(categoria, r.piloto))) continue;
    const p = de(r.piloto);
    p.numero = r.numero || p.numero;
    p.porFecha[r.fecha] = (p.porFecha[r.fecha] ?? 0) + puntosDe(t, r);
    if (r.estado !== 'no_largo') p.corrio.add(r.fecha);
    if (r.estado === 'descalificado') p.descalificado.add(r.fecha);
  }
  for (const a of t.ajustes) {
    if (a.categoria !== categoria) continue;
    const p = de(a.piloto);
    if (a.fecha) p.porFecha[a.fecha] = (p.porFecha[a.fecha] ?? 0) + a.puntos;
    else p.ajuste += a.puntos;
  }
  const previas = descartables(t);
  const orden = [...tabla.values()].map(({ corrio, descalificado, ...p }) => {
    const opciones = previas.filter((n) => corrio.has(n) && !descalificado.has(n));
    // Se descarta la fecha de menos puntos, aunque sea cero.
    const descarte = opciones.length ? opciones.reduce((a, b) => (p.porFecha[b] < p.porFecha[a] ? b : a)) : null;
    const suma = Object.values(p.porFecha).reduce((a, b) => a + b, 0) + p.ajuste;
    return { ...p, descarte, total: suma - (descarte ? p.porFecha[descarte] : 0) };
  });
  orden.sort((a, b) => b.total - a.total || a.piloto.localeCompare(b.piloto, 'es'));
  // El campeonato no se desempata: quienes empatan comparten el puesto.
  return orden.map((p) => ({ ...p, puesto: orden.findIndex((x) => x.total === p.total) + 1 }));
}
