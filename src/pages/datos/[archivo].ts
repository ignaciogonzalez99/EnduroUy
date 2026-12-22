import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { archivos, CARPETA } from '../../lib/datos';

// Permite descargar desde /cargar el mismo Excel con el que se generó el sitio.
export const getStaticPaths = async () => (await archivos()).map((archivo) => ({ params: { archivo } }));

export const GET: APIRoute = async ({ params }) =>
  new Response(new Uint8Array(await readFile(join(CARPETA, params.archivo!))), {
    headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  });
