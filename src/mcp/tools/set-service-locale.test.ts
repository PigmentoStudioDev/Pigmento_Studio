import { describe, expect, it, vi } from 'vitest';
import type { PayloadRequest } from 'payload';
import { setServiceLocale, type ServiceContentInput, type SetServiceArgs } from './set-service-locale';

/**
 * Un `payload` doble. `find` con `locale: 'all'` devuelve cada campo localizado como { es, en }
 * y las filas con su id; `update` se registra para mirar lo que la tool manda.
 */
const row = (id: string, es?: string, en?: string) => ({ id, text: { es, en } });

/** `withEn: false` deja el idioma en vacio en toda la pagina: el caso en que nada se pierde. */
const docWith = (paragraphs: ReturnType<typeof row>[], withEn = true) => {
  const loc = (es: string, en: string) => (withEn ? { es, en } : { es });
  return {
    id: 7,
    slug: 'branding',
    title: loc('Branding', 'Branding'),
    description: loc('Identidad.', 'Identity.'),
    hero: { title: loc('Titular', 'Headline') },
    process: { title: loc('Proceso', 'Process'), paragraphs, phases: [] },
    faq: { items: [] },
    cta: { title: loc('Hablemos', "Let's talk") },
  };
};

const fakeReq = (doc: ReturnType<typeof docWith> | undefined) => {
  const find = vi.fn(async (_args: Record<string, unknown>) => ({ docs: doc ? [doc] : [] }));
  const update = vi.fn(async (_args: { data: unknown; locale: string; draft: boolean }) => ({ id: 7 }));
  const req = { payload: { find, update }, user: { id: 1, collection: 'users' } } as unknown as PayloadRequest;
  return { req, find, update };
};

/** Lo que el agente manda en el idioma que escribe: la pagina completa en plano. */
const content = (paragraphs: string[]): ServiceContentInput => ({
  title: 'Branding',
  description: 'Identity.',
  hero: { title: 'Headline' },
  process: { title: 'Process', paragraphs, phases: [] },
  faq: { items: [] },
  cta: { title: "Let's talk" },
});

const args = (paragraphs: string[], extra: Partial<SetServiceArgs> = {}): SetServiceArgs => ({
  slug: 'branding',
  locale: 'en',
  content: content(paragraphs),
  ...extra,
});

describe('pigmento_set_service_locale', () => {
  /**
   * Las filas del otro idioma sobreviven solo si la escritura lleva el id de cada fila: el texto
   * de `es` vive bajo ese id. La prueba mira que los ids viajan en el mismo orden.
   */
  it('con la misma estructura conserva los ids de las filas', async () => {
    const { req, update } = fakeReq(docWith([row('p1', 'Uno', 'One'), row('p2', 'Dos', 'Two')]));

    const out = await setServiceLocale(args(['One', 'Two']), req);

    expect(out.isError).toBeUndefined();
    const data = update.mock.calls[0][0].data as { process: { paragraphs: Array<{ id?: string; text: string }> } };
    expect(data.process.paragraphs).toEqual([
      { id: 'p1', text: 'One' },
      { id: 'p2', text: 'Two' },
    ]);
  });

  /** Cambiar el numero de filas con el otro idioma ya escrito borraria su texto: se rechaza sin escribir. */
  it('rechaza structure_mismatch si cambia el numero de filas y el otro idioma tiene texto', async () => {
    const { req, update } = fakeReq(docWith([row('p1', 'Uno', 'One'), row('p2', 'Dos', 'Two')]));

    const out = await setServiceLocale(args(['Solo uno']), req);

    expect(out.isError).toBe(true);
    expect(JSON.parse(out.content[0].text)).toMatchObject({ error: 'structure_mismatch' });
    expect(update).not.toHaveBeenCalled();
  });

  /** Si el otro idioma aun no tiene texto, rehacer las filas no pierde nada: se escribe sin ids. */
  it('reconstruye las filas si el otro idioma aun no tiene texto', async () => {
    const { req, update } = fakeReq(docWith([row('p1', 'Uno'), row('p2', 'Dos')], false));

    const out = await setServiceLocale(args(['Solo uno'], { locale: 'es' }), req);

    expect(out.isError).toBeUndefined();
    const data = update.mock.calls[0][0].data as { process: { paragraphs: Array<Record<string, unknown>> } };
    expect(data.process.paragraphs).toEqual([{ text: 'Solo uno' }]);
  });

  /** Escribe solo el idioma pedido, y sin `publish` la pagina queda como borrador. */
  it('sin publish escribe el idioma pedido como borrador', async () => {
    const { req, update } = fakeReq(docWith([row('p1', 'Uno', 'One')]));

    await setServiceLocale(args(['One']), req);

    expect(update.mock.calls[0][0]).toMatchObject({ locale: 'en', draft: true, overrideAccess: false });
  });

  /** Las cuatro paginas nacieron borrador y `publish` las dejaba asi: el estado tiene que ir en los datos. */
  it('con publish deja la pagina publicada, no solo guardada fuera del borrador', async () => {
    const { req, update } = fakeReq(docWith([row('p1', 'Uno', 'One')]));

    await setServiceLocale({ ...args(['One']), publish: true }, req);

    expect(update.mock.calls[0][0]).toMatchObject({ draft: false, data: { _status: 'published' } });
  });

  /** Sin la pagina en el CMS no hay nada que mezclar: el error lo dice, no crea una pagina nueva. */
  it('devuelve not_found si no hay pagina con esa direccion', async () => {
    const { req, update } = fakeReq(undefined);

    const out = await setServiceLocale(args(['One']), req);

    expect(out.isError).toBe(true);
    expect(JSON.parse(out.content[0].text)).toMatchObject({ error: 'not_found' });
    expect(update).not.toHaveBeenCalled();
  });
});
