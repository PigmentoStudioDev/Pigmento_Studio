import type { PayloadRequest } from 'payload';
import { z } from 'zod';
import { CHAPTER_KEYS, type ChapterKey } from '@/collections/chapters';

/**
 * Escribe los capitulos de un caso en UN idioma. El plugin de MCP no puede: su
 * `updateProjects` rechaza el `id` de cada fila, y sin ese `id` Payload rehace las filas
 * al actualizar un array y el texto del otro idioma se pierde. Esta tool manda las filas
 * con sus ids, que es lo que el plugin no deja decir.
 */

/** Mismos dos idiomas que `payload.config.ts`. El test los compara con `routing.locales`. */
export const CHAPTER_LOCALES = ['es', 'en'] as const;
export type ChapterLocale = (typeof CHAPTER_LOCALES)[number];

export interface ChapterInput {
  key: ChapterKey;
  title: string;
  paragraphs: string[];
}

/** Un valor localizado tal como lo devuelve Payload con `locale: 'all'`. */
type LocalizedText = Partial<Record<ChapterLocale, string | null>> | null | undefined;

export interface ExistingChapter {
  id?: string;
  key: ChapterKey;
  title?: LocalizedText;
  paragraphs?: Array<{ id?: string; text?: LocalizedText }> | null;
}

export type MergeError = 'structure_mismatch' | 'invalid_chapters' | 'missing_ids';

export type MergeResult =
  | { ok: true; chapters: Array<Record<string, unknown>> }
  | { ok: false; error: MergeError; message: string };

const textIn = (value: LocalizedText, locale: ChapterLocale): string => value?.[locale] ?? '';

const otherLocaleOf = (locale: ChapterLocale): ChapterLocale =>
  CHAPTER_LOCALES.find((candidate) => candidate !== locale) ?? locale;

/** Hay texto en ese idioma: si lo hay, cambiar la estructura lo borraria. */
function hasTextIn(chapters: ExistingChapter[], locale: ChapterLocale): boolean {
  return chapters.some(
    (chapter) =>
      textIn(chapter.title, locale) !== '' ||
      (chapter.paragraphs ?? []).some((paragraph) => textIn(paragraph.text, locale) !== ''),
  );
}

const shapeOfExisting = (chapters: ExistingChapter[]) =>
  chapters.map((chapter) => ({ key: chapter.key, paragraphs: (chapter.paragraphs ?? []).length }));

const shapeOfInput = (chapters: ChapterInput[]) =>
  chapters.map((chapter) => ({ key: chapter.key, paragraphs: chapter.paragraphs.length }));

const sameShape = (a: ReturnType<typeof shapeOfInput>, b: ReturnType<typeof shapeOfInput>): boolean =>
  a.length === b.length && a.every((chapter, i) => chapter.key === b[i].key && chapter.paragraphs === b[i].paragraphs);

const fail = (error: MergeError, message: string): MergeResult => ({ ok: false, error, message });

/**
 * Filas nuevas, sin id. Los textos van planos: Payload escribe el idioma que indica el
 * `locale` de la llamada, no un objeto por idioma.
 */
const asNewRows = (chapters: ChapterInput[]) =>
  chapters.map((chapter) => ({
    key: chapter.key,
    title: chapter.title,
    paragraphs: chapter.paragraphs.map((text) => ({ text })),
  }));

/**
 * La mezcla, sin tocar Payload. Con la misma estructura se reescriben SOLO los textos de
 * `locale` sobre las filas existentes, con sus ids: el otro idioma sobrevive. Con otra
 * estructura se rechaza si el otro idioma tiene texto, y solo se reconstruye si no lo tiene.
 */
export function mergeChapters(
  existing: ExistingChapter[],
  input: ChapterInput[],
  locale: ChapterLocale,
): MergeResult {
  const keys = input.map((chapter) => chapter.key);
  if (new Set(keys).size !== keys.length) {
    return fail('invalid_chapters', 'Cada capitulo aparece una sola vez.');
  }

  if (existing.length === 0) {
    return { ok: true, chapters: asNewRows(input) };
  }

  if (!sameShape(shapeOfExisting(existing), shapeOfInput(input))) {
    const other = otherLocaleOf(locale);
    if (hasTextIn(existing, other)) {
      return fail(
        'structure_mismatch',
        `La estructura (claves y nº de parrafos) no coincide con los capitulos existentes, y el idioma ${other} ya tiene texto: cambiarla lo borraria. Manda los mismos capitulos con los mismos parrafos.`,
      );
    }
    return { ok: true, chapters: asNewRows(input) };
  }

  const complete = existing.every(
    (chapter) => chapter.id && (chapter.paragraphs ?? []).every((paragraph) => paragraph.id),
  );
  if (!complete) {
    return fail('missing_ids', 'Faltan ids en las filas existentes: no se escribe para no perder el otro idioma.');
  }

  return {
    ok: true,
    chapters: input.map((chapter, i) => ({
      id: existing[i].id,
      key: chapter.key,
      title: chapter.title,
      paragraphs: chapter.paragraphs.map((text, j) => ({
        id: existing[i].paragraphs?.[j].id,
        text,
      })),
    })),
  };
}

export const setChaptersParameters = {
  slug: z.string().min(1).describe('La direccion del caso. No se traduce.'),
  locale: z.enum(CHAPTER_LOCALES).describe('El idioma que se escribe. Un idioma por llamada.'),
  chapters: z
    .array(
      z.object({
        key: z.enum(CHAPTER_KEYS).describe('introduccion (el reto), desarrollo o resultado.'),
        title: z.string().min(1).describe('Titulo del capitulo en este idioma.'),
        paragraphs: z.array(z.string().min(1)).min(1).describe('Un parrafo por elemento, en orden.'),
      }),
    )
    .min(1)
    .max(CHAPTER_KEYS.length)
    .describe('Los capitulos en orden de lectura. Si el caso ya los tiene, misma estructura de claves y parrafos.'),
  publish: z
    .boolean()
    .optional()
    .describe('true publica el caso con este cambio. Sin el, el cambio se guarda como borrador.'),
};

export type SetChaptersArgs = z.infer<z.ZodObject<typeof setChaptersParameters>>;

interface ToolResult {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

const responder = (body: Record<string, unknown>, isError = false): ToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(body, null, 2) }],
  ...(isError ? { isError: true } : {}),
});

/**
 * Corre como el usuario de la key y con `overrideAccess: false`, igual que el resto. El
 * `find` pide `locale: 'all'` para ver los dos idiomas a la vez y `draft: true` para
 * leer tambien un caso que aun es borrador.
 */
export async function setChaptersLocale(args: SetChaptersArgs, req: PayloadRequest): Promise<ToolResult> {
  const found = await req.payload.find({
    collection: 'projects',
    where: { slug: { equals: args.slug } },
    locale: 'all',
    draft: true,
    depth: 0,
    limit: 1,
    overrideAccess: false,
    req,
    user: req.user,
  });

  const doc = found.docs[0];
  if (!doc) {
    return responder({ ok: false, error: 'not_found', message: `No hay caso con la direccion ${args.slug}.` }, true);
  }

  // Payload tipa los campos en un solo idioma; con `locale: 'all'` llegan como { es, en }.
  const existing = (doc.chapters ?? []) as unknown as ExistingChapter[];
  const merged = mergeChapters(existing, args.chapters, args.locale);
  if (!merged.ok) {
    return responder(merged, true);
  }

  // Publicar es decision de la persona: sin `publish` el cambio queda como borrador.
  const draft = args.publish !== true;

  try {
    await req.payload.update({
      collection: 'projects',
      id: doc.id,
      // `draft: false` solo dice donde guardar; sin `_status` un caso nacido borrador sigue borrador.
      data: { chapters: merged.chapters, _status: draft ? 'draft' : 'published' },
      locale: args.locale,
      draft,
      depth: 0,
      overrideAccess: false,
      req,
      user: req.user,
    });

    return responder({
      ok: true,
      slug: args.slug,
      locale: args.locale,
      status: draft ? 'draft' : 'published',
      chapters: args.chapters.map((chapter) => chapter.key),
    });
  } catch (error) {
    return responder(
      {
        ok: false,
        error: 'payload_error',
        message: error instanceof Error ? error.message : 'Payload rechazo la escritura',
      },
      true,
    );
  }
}

export const setChaptersLocaleTool = {
  name: 'pigmento_set_chapters_locale',
  description:
    'Escribe los capitulos (introduccion, desarrollo, resultado) de un caso en un idioma, ' +
    'sin tocar el otro. Un idioma por llamada. Si el caso ya tiene capitulos, manda la misma ' +
    'estructura de claves y numero de parrafos. Sin publish, el cambio queda como borrador.',
  parameters: setChaptersParameters,
  handler: (args: Record<string, unknown>, req: PayloadRequest) =>
    setChaptersLocale(args as SetChaptersArgs, req),
};
