import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

// Lo que el Excel no trae de cada fecha. El id es año-número, por ejemplo 2026-03.
const notasFechas = defineCollection({
  loader: file('src/data/notas-fechas.json'),
  schema: z.object({
    // false = la sede solo figura en el calendario previo
    sedeConfirmada: z.boolean(),
    sedePrevista: z.string().optional(),
    cronica: z.url().optional(),
    fuente: z.url().optional(),
  }),
});

const categorias = defineCollection({
  loader: file('src/data/categorias.json'),
  schema: z.object({
    orden: z.number(),
    nombre: z.string(),
    grupo: z.enum(['motos', 'cuadriciclos', 'chicos']),
    vehiculos: z.array(z.enum(['moto', 'cuadriciclo'])),
    edadMin: z.number().optional(),
    edadMax: z.number().optional(),
    perfil: z.string(),
    maquina: z.string(),
    nota: z.string().optional(),
    articulo: z.string(),
    // false = de exhibición, sin puntos ni ranking
    sumaPuntos: z.boolean().default(true),
    // false = tiene resultados propios, pero la guía la explica dentro de otra categoría
    enGuia: z.boolean().default(true),
    placa: z.object({
      texto: z.string(),
      fondo: z.enum(['blanco', 'negro', 'amarillo', 'rojo']).optional(),
      numero: z.enum(['blanco', 'negro', 'rojo']).optional(),
      borde: z.boolean().default(false),
    }),
  }),
});

export const collections = { notasFechas, categorias };
