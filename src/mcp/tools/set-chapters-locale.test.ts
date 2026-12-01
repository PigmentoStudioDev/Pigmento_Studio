import { describe, expect, it, vi } from 'vitest';
import type { PayloadRequest } from 'payload';
import { routing } from '@/i18n/routing';
import { CHAPTER_LOCALES, mergeChapters, setChaptersLocale, setChaptersParameters, type ChapterLocale } from './set-chapters-locale';
import { z } from 'zod';

/**
 * Un `payload` doble que se comporta como un array localizado de Payload: `find` con
 * `locale: 'all'` devuelve { es, en } por campo; `update` escribe SOLO el idioma de la
 * llamada y casa las filas por `id`. Sin ids las filas se recrean y el otro idioma se
 * pierde — que es exactamente el bug que la tool existe para evitar.
 */

type Localized = Partial<Record<ChapterLocale, string>>;
interface Row { id: string; key: string; title: Localized; paragraphs: Array<{ id: string; text: Localized }> }
interface Store { chapters: Row[]; status: 'draft' | 'published' }

let nextId = 100;
const newId = () => `g${nextId++}`;
const clone = <T,>(value: T): T => structuredClone(value);

function fakeReq(initial: Row[] = [], status: Store['status'] = 'draft') {
  const store: Store = { chapters: clone(initial), status };
  const find = vi.fn(async (_args: Record<string, unknown>) => ({
    docs: [{ id: 1, slug: 'mi-caso', _status: store.status, chapters: clone(store.chapters) }],
  }));
  const update = vi.fn(async (args: { data: { chapters: Array<Record<string, unknown>>; _status?: Store['status'] }; locale: ChapterLocale; draft: boolean }) => {
    const { chapters: incoming, locale } = { chapters: args.data.chapters, locale: args.locale };
    store.chapters = incoming.map((row) => {
      const prev = store.chapters.find((c) => c.id === row.id);
      const title: Localized = { ...(prev?.title ?? {}), [locale]: row.title as string };
      const paragraphs = (row.paragraphs as Array<{ id?: string; text: string }>).map((p) => {
        const prevP = prev?.paragraphs.find((x) => x.id === p.id);
        return { id: prevP?.id ?? newId(), text: { ...(prevP?.text ?? {}), [locale]: p.text } };
      });
      return { id: (row.id as string | undefined) ?? newId(), key: row.key as string, title, paragraphs };
    });
    // Como Payload: `draft` decide donde se guarda, el estado lo cambia solo `_status`.
    store.status = args.data._status ?? store.status;
    return { id: 1 };
  });
  const req = { payload: { find, update }, user: { id: 1, collection: 'users' } } as unknown as PayloadRequest;
  return { req, store, find, update };
}

const CASO: Row[] = [
  {
    id: 'c-intro',
    key: 'introduccion',
    title: { es: 'El reto' },
    paragraphs: [
      { id: 'p1', text: { es: 'Primer parrafo' } },
      { id: 'p2', text: { es: 'Segundo parrafo' } },
    ],
  },
];

const intro = (title: string, paragraphs: string[]) => ({ key: 'introduccion' as const, title, paragraphs });

describe('pigmento_set_chapters_locale', () => {
  /**
   * El bug: escribir `es`, luego `en` con la tool, y `es` debe quedar intacto. Sin ids en
   * la segunda escritura, Payload recrea las filas y el titulo en espanol desaparece.
   */
  it('escribir en en no borra el espanol ya escrito', async () => {
    const { req, store } = fakeReq();

    await setChaptersLocale({ slug: 'mi-caso', locale: 'es', chapters: [intro('El reto', ['Uno', 'Dos'])] }, req);
    await setChaptersLocale({ slug: 'mi-caso', locale: 'en', chapters: [intro('The challenge', ['One', 'Two'])] }, req);

    expect(store.chapters).toHaveLength(1);
    expect(store.chapters[0].title).toEqual({ es: 'El reto', en: 'The challenge' });
    expect(store.chapters[0].paragraphs.map((p) => p.text)).toEqual([
      { es: 'Uno', en: 'One' },
      { es: 'Dos', en: 'Two' },
    ]);
  });

  it('con la misma estructura reescribe solo su idioma y conserva los ids', async () => {
    const { req, store, update } = fakeReq(CASO);

    const out = await setChaptersLocale({ slug: 'mi-caso', locale: 'en', chapters: [intro('The challenge', ['One', 'Two'])] }, req);

    expect(out.isError).toBeUndefined();
    expect(update.mock.calls[0][0].data.chapters[0]).toMatchObject({
      id: 'c-intro',
      paragraphs: [{ id: 'p1', text: 'One' }, { id: 'p2', text: 'Two' }],
    });
    expect(store.chapters[0].id).toBe('c-intro');
    expect(store.chapters[0].title).toEqual({ es: 'El reto', en: 'The challenge' });
    expect(store.chapters[0].paragraphs[0].text).toEqual({ es: 'Primer parrafo', en: 'One' });
  });

  /**
   * Cambiar la estructura con el otro idioma ya escrito borraria ese texto. Se rechaza
   * antes de tocar el documento, sin emparejar por posicion.
   */
  it('rechaza una estructura distinta si el otro idioma ya tiene texto', async () => {
    const { req, store, update } = fakeReq(
      [{ ...CASO[0], title: { es: 'El reto', en: 'Challenge' } }],
    );
    const before = clone(store.chapters);

    const out = await setChaptersLocale(
      { slug: 'mi-caso', locale: 'es', chapters: [intro('El reto', ['Uno'])] },
      req,
    );

    expect(out.isError).toBe(true);
    expect(JSON.parse(out.content[0].text)).toMatchObject({ error: 'structure_mismatch' });
    expect(update).not.toHaveBeenCalled();
    expect(store.chapters).toEqual(before);
  });

  it('reconstruye la estructura si el otro idioma aun no tiene texto', async () => {
    const { req, store } = fakeReq(CASO);

    const out = await setChaptersLocale({ slug: 'mi-caso', locale: 'es', chapters: [intro('Nuevo', ['Solo uno'])] }, req);

    expect(out.isError).toBeUndefined();
    expect(store.chapters[0].paragraphs).toHaveLength(1);
    expect(store.chapters[0].paragraphs[0].text).toEqual({ es: 'Solo uno' });
  });

  it('crea los capitulos en el idioma pedido si el caso no los tiene', async () => {
    const { req, store, update } = fakeReq();

    await setChaptersLocale({ slug: 'mi-caso', locale: 'es', chapters: [intro('El reto', ['Uno'])] }, req);

    expect(update.mock.calls[0][0]).toMatchObject({ locale: 'es', data: { chapters: [{ title: 'El reto' }] } });
    expect(store.chapters[0].title).toEqual({ es: 'El reto' });
  });

  /** Un caso nacido borrador se quedaba borrador con `publish`: la tool decia "published" y el sitio no lo veia. */
  it('guarda como borrador por defecto y publica de verdad con publish', async () => {
    const { req, update, store } = fakeReq(CASO, 'draft');

    await setChaptersLocale({ slug: 'mi-caso', locale: 'en', chapters: [intro('T', ['P1', 'P2'])] }, req);
    expect(update.mock.calls[0][0].draft).toBe(true);
    expect(store.status).toBe('draft');

    await setChaptersLocale({ slug: 'mi-caso', locale: 'en', chapters: [intro('T', ['P1', 'P2'])], publish: true }, req);
    expect(update.mock.calls[1][0].draft).toBe(false);
    expect(store.status).toBe('published');
  });

  it('corre como el usuario de la key y con overrideAccess false', async () => {
    const { req, update, find } = fakeReq(CASO);

    await setChaptersLocale({ slug: 'mi-caso', locale: 'en', chapters: [intro('T', ['P1', 'P2'])] }, req);

    expect(find.mock.calls[0][0]).toMatchObject({ overrideAccess: false, locale: 'all', draft: true, user: req.user });
    expect(update.mock.calls[0][0]).toMatchObject({ overrideAccess: false, user: req.user });
  });

  it('responde not_found si no hay caso con esa direccion', async () => {
    const { req, update } = fakeReq();
    req.payload.find = vi.fn(async () => ({ docs: [] })) as never;

    const out = await setChaptersLocale({ slug: 'no-existe', locale: 'es', chapters: [intro('T', ['P'])] }, req);

    expect(out.isError).toBe(true);
    expect(JSON.parse(out.content[0].text)).toMatchObject({ error: 'not_found' });
    expect(update).not.toHaveBeenCalled();
  });

  it('rechaza dos capitulos con la misma clave', async () => {
    const { req, update } = fakeReq();

    const out = await setChaptersLocale(
      { slug: 'mi-caso', locale: 'es', chapters: [intro('A', ['x']), intro('B', ['y'])] },
      req,
    );

    expect(JSON.parse(out.content[0].text)).toMatchObject({ error: 'invalid_chapters' });
    expect(update).not.toHaveBeenCalled();
  });
});

describe('mergeChapters', () => {
  it('sin filas existentes crea sin ids', () => {
    expect(mergeChapters([], [intro('T', ['P'])], 'es')).toEqual({
      ok: true,
      chapters: [{ key: 'introduccion', title: 'T', paragraphs: [{ text: 'P' }] }],
    });
  });

  it('falla si una fila existente llega sin id', () => {
    const existing = [{ key: 'introduccion' as const, title: { es: 'x', en: 'y' }, paragraphs: [{ text: { es: 'p' } }] }];
    expect(mergeChapters(existing, [intro('T', ['P'])], 'en')).toMatchObject({ ok: false, error: 'missing_ids' });
  });
});

describe('contrato de la tool', () => {
  /** Los dos idiomas de la tool son los de next-intl; si se separan, la tool escribe un idioma que el sitio no sirve. */
  it('los idiomas coinciden con el routing del sitio', () => {
    expect([...CHAPTER_LOCALES]).toEqual([...routing.locales]);
  });

  it('acepta solo las tres claves de capitulo y un idioma', () => {
    const schema = z.object(setChaptersParameters);
    expect(schema.safeParse({ slug: 'a', locale: 'fr', chapters: [intro('T', ['P'])] }).success).toBe(false);
    expect(
      schema.safeParse({ slug: 'a', locale: 'es', chapters: [{ key: 'otra', title: 'T', paragraphs: ['P'] }] }).success,
    ).toBe(false);
    expect(schema.safeParse({ slug: 'a', locale: 'es', chapters: [intro('T', ['P'])] }).success).toBe(true);
  });
});
