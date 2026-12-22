const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];

const partes = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number);
  return { a, m, d };
};

/** "11 y 12 de abril" o "28 de febrero y 1 de marzo" */
export function rango(inicio: string, fin: string) {
  const i = partes(inicio);
  const f = partes(fin);
  if (inicio === fin) return `${i.d} de ${MESES[i.m - 1]}`;
  if (i.m === f.m) return `${i.d} y ${f.d} de ${MESES[f.m - 1]}`;
  return `${i.d} de ${MESES[i.m - 1]} y ${f.d} de ${MESES[f.m - 1]}`;
}

/** Día de hoy en Uruguay, como AAAA-MM-DD. */
export const hoyUy = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Montevideo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export type Estado = 'corrida' | 'en-curso' | 'pendiente';

export function estado(inicio: string, fin: string, hoy: string): Estado {
  if (fin < hoy) return 'corrida';
  return inicio <= hoy ? 'en-curso' : 'pendiente';
}

export const ETIQUETA: Record<Estado, string> = {
  corrida: 'Corrida',
  'en-curso': 'Se corre ahora',
  pendiente: 'Por correr',
};
