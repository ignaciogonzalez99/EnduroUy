import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { getCollection } from 'astro:content';
import leerExcel from 'read-excel-file/node';
import { leerTemporada, type Hoja, type Temporada } from './temporada';

export const CARPETA = join(process.cwd(), 'datos');

export const idFecha = (anio: number, numero: number) => `${anio}-${String(numero).padStart(2, '0')}`;

export const archivos = async () => (await readdir(CARPETA)).filter((a) => /^temporada-\d{4}\.xlsx$/.test(a)).sort().reverse();

async function leerTodo(): Promise<Temporada[]> {
  const categorias = (await getCollection('categorias')).map((c) => ({ id: c.id, sumaPuntos: c.data.sumaPuntos }));
  const lista = await Promise.all(
    (await archivos()).map(async (archivo) => {
      const { temporada, problemas } = leerTemporada((await leerExcel(join(CARPETA, archivo))) as Hoja[], categorias);
      if (!temporada) {
        const detalle = problemas.slice(0, 20).map((p) => `  ${p.hoja}${p.fila ? `, fila ${p.fila}` : ''}: ${p.texto}`);
        throw new Error(`datos/${archivo} tiene ${problemas.length} errores:\n${detalle.join('\n')}`);
      }
      if (archivo !== `temporada-${temporada.anio}.xlsx`) throw new Error(`datos/${archivo} trae datos de ${temporada.anio}.`);
      return temporada;
    }),
  );
  if (!lista.length) throw new Error('No hay ningún datos/temporada-AAAA.xlsx.');
  return lista;
}

let cache: Promise<Temporada[]> | undefined;
/** Temporadas de la carpeta datos/, de la más nueva a la más vieja. */
export const cargarTemporadas = () => (import.meta.env.DEV ? leerTodo() : (cache ??= leerTodo()));
