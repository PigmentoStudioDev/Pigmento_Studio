import { describe, expect, it } from 'vitest';
import type { WorkProject } from '@/cms/projects';
import { serviceImage } from './services';

const piece = (src: string) => ({ src, alt: '', width: 100, height: 100 });
const project = (slug: string, discipline: WorkProject['discipline'], gallery?: string[]): WorkProject => ({
  slug,
  title: slug,
  client: slug,
  ...(discipline ? { discipline } : {}),
  image: piece(`/${slug}-cover.png`),
  ...(gallery ? { gallery: gallery.map(piece) } : {}),
});

describe('serviceImage', () => {
  /** La portada ya sale en Trabajo destacado: la galeria va primero para no repetirla. */
  it('toma la galeria del primer proyecto de la disciplina, cae a su portada y sin proyecto no hay foto', () => {
    const projects = [project('a', 'web'), project('b', 'branding', ['/b1.png']), project('c', 'web', ['/c1.png'])];

    expect(serviceImage(projects, 'branding')?.src).toBe('/b1.png');
    expect(serviceImage(projects, 'web')?.src).toBe('/a-cover.png');
    expect(serviceImage(projects, 'motion')).toBeNull();
  });
});
