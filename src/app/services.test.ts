import { describe, expect, it } from 'vitest';
import type { ServicePageContent } from './service-pages';
import { getServices } from './services';

const t = (key: string) => key;

const page = (claim: string, names: string[]) =>
  ({ hero: { title: claim }, offer: { items: names.map((name) => ({ name, paragraphs: [] })) } }) as unknown as ServicePageContent;

describe('getServices', () => {
  /** La home no reescribe la oferta: frase y placas son las de la pagina del servicio. */
  it('toma la frase y lo que se contrata de la pagina de cada disciplina', () => {
    const { services } = getServices(t, { web: page('Experiencias que funcionan.', ['Tiendas en linea', 'Diseno UX/UI']) });
    const web = services.find((s) => s.key === 'web');
    const motion = services.find((s) => s.key === 'motion');

    expect(web).toMatchObject({ claim: 'Experiencias que funcionan.', deliverables: ['Tiendas en linea', 'Diseno UX/UI'] });
    expect(motion?.claim).toBeUndefined();
    expect(motion?.deliverables).toEqual([]);
  });
});
