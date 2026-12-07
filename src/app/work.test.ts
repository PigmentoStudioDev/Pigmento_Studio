import { describe, expect, it } from 'vitest';
import type { WorkProject } from '@/cms/projects';
import { getWork, getWorkCases } from './work';

const t = (key: string) => key;

const project = (n: number): WorkProject => ({
  slug: `proyecto-${n}`,
  title: `Proyecto ${n}`,
  client: `Cliente real ${n}`,
  discipline: n % 2 ? 'motion' : undefined,
  image: { src: `/p${n}.jpg`, alt: '', width: 100, height: 100 + n },
});

describe('getWork', () => {
  it('con proyectos del CMS, las filas muestran esos proyectos y no marcadores', () => {
    const { rows } = getWork(t, [project(1), project(2), project(3)]);
    const pieces = rows.flat();

    expect(pieces.every((p) => p.client.startsWith('Cliente real'))).toBe(true);
    expect(pieces[0]).toMatchObject({ client: 'Cliente real 1', discipline: 'disciplines.motion', image: { src: '/p1.jpg' } });
    expect(pieces[1].discipline).toBeUndefined();
  });

  /** Las filas necesitan mas piezas que proyectos hay: se repiten en orden. */
  it('rellena las filas repitiendo los proyectos en su orden', () => {
    const { rows } = getWork(t, [project(1), project(2)]);

    expect(rows[0].map((p) => p.image.src).slice(0, 4)).toEqual(['/p1.jpg', '/p2.jpg', '/p1.jpg', '/p2.jpg']);
  });

  /** Cada fila empieza a media coleccion de la anterior, para que no arranquen iguales. */
  it('la segunda fila no empieza con la misma pieza que la primera', () => {
    const { rows } = getWork(t, [1, 2, 3, 4].map(project));

    expect(rows[1][0].image.src).not.toBe(rows[0][0].image.src);
  });

  /** Una base vacia (el SQLite de desarrollo) no deja la seccion sin filas. */
  it('sin proyectos vuelve a los marcadores', () => {
    const { rows } = getWork(t, []);

    expect(rows.flat().length).toBeGreaterThan(0);
    expect(rows[0][0].client).toBe('placeholderClient 01');
  });
});

describe('getWorkCases', () => {
  const withGallery = (n: number): WorkProject => ({
    ...project(n),
    gallery: [
      { src: `/p${n}-a.jpg`, alt: '', width: 100, height: 100 },
      { src: `/p${n}-b.jpg`, alt: '', width: 100, height: 100 },
    ],
  });

  /** Un caso con portada sola dejaba dos columnas vacias: van primero los completos. */
  it('prefiere los casos con tres piezas y enlaza a su pagina', () => {
    const { cases } = getWorkCases(t, [project(1), withGallery(2), project(3), withGallery(4)]);

    expect(cases.map((c) => c.client).slice(0, 2)).toEqual(['Cliente real 2', 'Cliente real 4']);
    expect(cases[0]).toMatchObject({ href: '/trabajo/proyecto-2', images: [{ src: '/p2.jpg' }, { src: '/p2-a.jpg' }, { src: '/p2-b.jpg' }] });
  });
});
