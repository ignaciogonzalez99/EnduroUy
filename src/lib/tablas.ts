// Tablas en HTML, compartidas por las páginas del sitio y la vista previa de /cargar.
import { ESTADOS, PRUEBAS, puntosDe, ranking, type Temporada } from './temporada';

const esc = (v: string | number) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function tablaRanking(t: Temporada, categoria: string): string {
  if (t.sinPuntos.includes(categoria)) return '<p class="aviso">Esta categoría es de exhibición: no suma puntos ni tiene ranking.</p>';
  const filas = ranking(t, categoria);
  if (!filas.length) return '<p class="aviso">Todavía no hay resultados en esta categoría.</p>';
  const conAjuste = filas.some((p) => p.ajuste);
  const fechas = t.fechas.map((f) => f.numero);
  return `<div class="desliza" tabindex="0" role="region" aria-label="Tabla del ranking"><table class="ranking"><thead><tr><th>Puesto</th><th>Piloto</th><th class="n">Total</th>${fechas
    .map((n) => `<th class="n"><abbr title="Fecha ${n}">F${n}</abbr></th>`)
    .join('')}${conAjuste ? '<th class="n">Ajuste</th>' : ''}</tr></thead><tbody>${filas
    .map(
      (p) => `<tr><td>${p.puesto}</td><td><strong>${esc(p.piloto)}</strong>${p.numero ? ` <span class="num">${esc(p.numero)}</span>` : ''}</td><td class="n"><strong>${p.total}</strong></td>${fechas
        .map((n) => `<td class="n">${p.descarte === n ? `<del title="Fecha descartada">${p.porFecha[n]}</del>` : (p.porFecha[n] ?? '–')}</td>`)
        .join('')}${conAjuste ? `<td class="n">${p.ajuste || '–'}</td>` : ''}</tr>`,
    )
    .join('')}</tbody></table></div>`;
}

export function tablasResultados(t: Temporada, fecha: number, categoria: string): string {
  const todos = t.resultados.filter((r) => r.fecha === fecha && r.categoria === categoria);
  const pruebas = Object.keys(PRUEBAS).flatMap((p) => [1, 2].map((m) => [p, m] as const));
  const dosMangas = todos.some((r) => r.manga === 2);
  return pruebas
    .map(([prueba, manga]) => {
      const filas = todos
        .filter((r) => r.prueba === prueba && r.manga === manga)
        .sort((a, b) => (a.puesto ?? 999) - (b.puesto ?? 999));
      if (!filas.length) return '';
      const vueltas = filas.some((r) => r.vueltas);
      const tiempo = filas.some((r) => r.tiempo);
      const puntos = prueba !== 'clasificacion' && !t.sinPuntos.includes(categoria);
      return `<h4>${PRUEBAS[prueba]}${dosMangas && prueba === 'carrera' ? `, manga ${manga}` : ''}</h4><div class="desliza"><table><thead><tr><th>Puesto</th><th>Piloto</th>${
        vueltas ? '<th class="n">Vueltas</th>' : ''
      }${tiempo ? '<th class="n">Tiempo</th>' : ''}${puntos ? '<th class="n">Puntos</th>' : ''}</tr></thead><tbody>${filas
        .map(
          (r) => `<tr><td>${r.estado === 'clasificado' ? (r.puesto ?? '–') : ESTADOS[r.estado]}</td><td><strong>${esc(r.piloto)}</strong>${
            r.numero ? ` <span class="num">${esc(r.numero)}</span>` : ''
          }</td>${vueltas ? `<td class="n">${esc(r.vueltas || '–')}</td>` : ''}${tiempo ? `<td class="n">${esc(r.tiempo || '–')}</td>` : ''}${
            puntos ? `<td class="n">${puntosDe(t, r)}</td>` : ''
          }</tr>`,
        )
        .join('')}</tbody></table></div>`;
    })
    .join('');
}
