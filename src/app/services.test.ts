import { describe, expect, it } from 'vitest';
import type { WorkProject } from '@/cms/projects';
import { getServices } from './services';

const t = (key: string) => key;

const project = (slug: string, discipline: WorkProject['discipline']): WorkProject => ({
  slug,
  title: slug,
  client: slug,
  discipline,
  image: { src: `/${slug}.jpg`, alt: '', width: 100, height: 100 },
});

describe('getServices', () => {
  /** La misma foto en Trabajo destacado y en Servicios se lee como relleno. */
  it('cada disciplina toma su primer proyecto que no sale ya en Trabajo destacado', () => {
    const projects = [project('a', 'branding'), project('b', 'branding'), project('w', 'web')];
    const { services } = getServices(t, projects, ['a', 'w']);
    const image = (key: string) => services.find((s) => s.key === key)?.image?.src;

    expect(image('branding')).toBe('/b.jpg');
    expect(image('web')).toBe('/w.jpg');
    expect(image('motion')).toBeUndefined();
  });
});
