import type { PayloadRequest } from 'payload';
import { z } from 'zod';
import { SERVICE_KEYS } from '@/collections/service-keys';

/**
 * Escribe una pagina de servicio en UN idioma. Misma razon que `set-chapters-locale`: el
 * plugin no deja mandar el `id` de las filas, y sin id Payload rehace las filas y el otro
 * idioma se pierde. Aqui las filas van con su id, emparejadas por posicion con las que ya
 * hay, y solo cambia el texto del idioma pedido.
 */

const text = z.string().min(1);
const paragraphs = z.array(text);

const section = z.object({
  label: text.optional(),
  title: text.optional(),
  paragraphs: paragraphs.optional(),
});

/** `ServicePageContent` en plano: las listas de texto son arrays de cadenas. */
export const serviceContent = z.object({
  title: text,
  description: text,
  hero: z.object({ eyebrow: text.optional(), title: text }),
  intro: z.object({ paragraphs, cta: text, ctaTarget: text.optional() }).optional(),
  offer: z
    .object({
      label: text.optional(),
      title: text.optional(),
      paragraphs: paragraphs.optional(),
      listLabel: text.optional(),
      items: z.array(
        z.object({ name: text, title: text.optional(), paragraphs, services: z.array(text).optional() }),
      ),
      closing: z.object({ title: text, text, cta: text }).optional(),
    })
    .optional(),
  philosophy: section.extend({ tagline: text.optional() }).optional(),
  process: section.extend({
    resultLabel: text.optional(),
    note: text.optional(),
    phases: z.array(
      z.object({ name: text, title: text.optional(), paragraphs: paragraphs.optional(), result: text.optional() }),
    ),
  }),
  ways: section.extend({ items: z.array(z.object({ title: text, text })) }).optional(),
  tech: section.optional(),
  featured: section.optional(),
  faq: section.extend({ items: z.array(z.object({ question: text, answer: text })) }),
  cta: z.object({
    label: text.optional(),
    title: text,
    titleHighlight: text.optional(),
    paragraphs: paragraphs.optional(),
    topic: text.optional(),
    topics: z.array(text).optional(),
    company: text.optional(),
    website: text.optional(),
    goal: z.object({ label: text, options: z.array(text) }).optional(),
    hidePhone: z.boolean().optional(),
    name: text.optional(),
    message: text.optional(),
    submit: text.optional(),
  }),
  closing: section.extend({ tagline: text.optional() }).optional(),
});

export type ServiceContentInput = z.infer<typeof serviceContent>;

export const LOCALES = ['es', 'en'] as const;
export type ServiceLocale = (typeof LOCALES)[number];

export const setServiceParameters = {
  slug: z.enum(SERVICE_KEYS).describe('La disciplina: branding, motion, marketing o web. No se traduce.'),
  locale: z.enum(LOCALES).describe('El idioma que se escribe. Un idioma por llamada.'),
  content: serviceContent.describe(
    'La pagina completa en plano. Si ya existe, manda el mismo numero de filas en cada lista, en el mismo orden.',
  ),
  publish: z
    .boolean()
    .optional()
    .describe('true publica la pagina con este cambio. Sin el, el cambio se guarda como borrador.'),
};

export type SetServiceArgs = z.infer<z.ZodObject<typeof setServiceParameters>>;

/** Las filas de texto: `string[]` pasa a `{ text }[]`, sin id, para que Payload las cree. */
const rowsOf = (values: string[] | undefined) => (values ?? []).map((value) => ({ text: value }));

const sectionTree = (value: z.infer<typeof section>) => ({
  label: value.label ?? null,
  title: value.title ?? null,
  paragraphs: rowsOf(value.paragraphs),
});

/**
 * Una seccion opcional que falta se escribe VACIA, no como `null`: Payload revienta al leer
 * un grupo nulo al escribir. Vaciarla tambien borra sus filas en el idioma que se escribe.
 */
const emptySection = () => ({ label: null, title: null, paragraphs: [] as Array<{ text: string }> });
const emptyClosing = () => ({ title: null, text: null, cta: null });

/**
 * El documento en la forma de Payload para escribir. Los campos localizados llevan el texto
 * plano: Payload lo escribe en el `locale` de la llamada.
 */
export function toServiceTree(content: ServiceContentInput): Record<string, unknown> {
  const { offer, cta, intro, philosophy, process, ways, tech, featured, faq, closing } = content;

  return {
    title: content.title,
    description: content.description,
    hero: { eyebrow: content.hero.eyebrow ?? null, title: content.hero.title },
    intro: intro
      ? { paragraphs: rowsOf(intro.paragraphs), cta: intro.cta, ctaTarget: intro.ctaTarget ?? null }
      : { paragraphs: [], cta: null, ctaTarget: null },
    offer: offer
      ? {
          label: offer.label ?? null,
          title: offer.title ?? null,
          paragraphs: rowsOf(offer.paragraphs),
          listLabel: offer.listLabel ?? null,
          items: offer.items.map((item) => ({
            name: item.name,
            title: item.title ?? null,
            paragraphs: rowsOf(item.paragraphs),
            services: rowsOf(item.services),
          })),
          closing: offer.closing ? { title: offer.closing.title, text: offer.closing.text, cta: offer.closing.cta } : emptyClosing(),
        }
      : { ...emptySection(), listLabel: null, items: [], closing: emptyClosing() },
    philosophy: philosophy ? { ...sectionTree(philosophy), tagline: philosophy.tagline ?? null } : { ...emptySection(), tagline: null },
    process: {
      ...sectionTree(process),
      resultLabel: process.resultLabel ?? null,
      note: process.note ?? null,
      phases: process.phases.map((phase) => ({
        name: phase.name,
        title: phase.title ?? null,
        paragraphs: rowsOf(phase.paragraphs),
        result: phase.result ?? null,
      })),
    },
    ways: ways
      ? { ...sectionTree(ways), items: ways.items.map(({ title, text }) => ({ title, text })) }
      : { ...emptySection(), items: [] },
    tech: tech ? sectionTree(tech) : emptySection(),
    featured: featured ? sectionTree(featured) : emptySection(),
    faq: {
      ...sectionTree(faq),
      items: faq.items.map(({ question, answer }) => ({ question, answer })),
    },
    cta: {
      label: cta.label ?? null,
      title: cta.title,
      titleHighlight: cta.titleHighlight ?? null,
      paragraphs: rowsOf(cta.paragraphs),
      topic: cta.topic ?? null,
      topics: rowsOf(cta.topics),
      company: cta.company ?? null,
      website: cta.website ?? null,
      goal: cta.goal ? { label: cta.goal.label, options: rowsOf(cta.goal.options) } : { label: null, options: [] },
      hidePhone: cta.hidePhone ?? false,
      name: cta.name ?? null,
      message: cta.message ?? null,
      submit: cta.submit ?? null,
    },
    closing: closing ? { ...sectionTree(closing), tagline: closing.tagline ?? null } : { ...emptySection(), tagline: null },
  };
}

type Plain = Record<string, unknown>;
const isRecord = (value: unknown): value is Plain => typeof value === 'object' && value !== null && !Array.isArray(value);

export interface AlignResult {
  value: unknown;
  /** Hay filas cuyo numero cambia: las filas de un lado y del otro ya no se corresponden. */
  mismatch: boolean;
}

/**
 * Empareja lo que se escribe con lo que hay. Una lista de la misma longitud toma el id de
 * la fila que ocupa la misma posicion; una de otra longitud marca `mismatch` y no toma ids.
 * Un grupo por si solo no marca nada: lo que cuenta son sus listas.
 */
export function alignNode(existing: unknown, incoming: unknown): AlignResult {
  if (Array.isArray(incoming)) {
    const prev: unknown[] = Array.isArray(existing) ? existing : [];
    const sameLength = prev.length === incoming.length;
    const children = incoming.map((row, index) => alignNode(sameLength ? prev[index] : undefined, row));
    const value = children.map((child, index) => {
      const previous = sameLength ? prev[index] : undefined;
      const id = isRecord(previous) ? previous.id : undefined;
      return isRecord(child.value) && id !== undefined ? { id, ...child.value } : child.value;
    });
    return { value, mismatch: !sameLength || children.some((child) => child.mismatch) };
  }

  if (isRecord(incoming)) {
    const prev = isRecord(existing) ? existing : {};
    const children = Object.entries(incoming).map(([key, value]) => [key, alignNode(prev[key], value)] as const);
    return {
      value: Object.fromEntries(children.map(([key, child]) => [key, child.value])),
      mismatch: children.some(([, child]) => child.mismatch),
    };
  }

  return { value: incoming ?? null, mismatch: false };
}

/** Hay texto en ese idioma en algun punto del documento leido con `locale: 'all'`. */
export function hasTextIn(node: unknown, locale: string): boolean {
  if (Array.isArray(node)) return node.some((child) => hasTextIn(child, locale));
  if (isRecord(node)) {
    const own = node[locale];
    if (typeof own === 'string' && own !== '') return true;
    return Object.values(node).some((child) => hasTextIn(child, locale));
  }
  return false;
}

export const otherLocaleOf = (locale: ServiceLocale): ServiceLocale =>
  LOCALES.find((candidate) => candidate !== locale) ?? locale;

interface ToolResult {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

const responder = (body: Record<string, unknown>, isError = false): ToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(body, null, 2) }],
  ...(isError ? { isError: true } : {}),
});

/**
 * Corre como el usuario de la key y con `overrideAccess: false`. El `find` pide `locale: 'all'`
 * para ver los dos idiomas y `draft: true` para leer tambien una pagina que aun es borrador.
 */
export async function setServiceLocale(args: SetServiceArgs, req: PayloadRequest): Promise<ToolResult> {
  const found = await req.payload.find({
    collection: 'services',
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
    return responder({ ok: false, error: 'not_found', message: `No hay pagina de servicio ${args.slug}.` }, true);
  }

  const other = otherLocaleOf(args.locale);
  const incoming = toServiceTree(args.content);
  const aligned = alignNode(doc, incoming);

  if (aligned.mismatch && hasTextIn(doc, other)) {
    return responder(
      {
        ok: false,
        error: 'structure_mismatch',
        message: `El numero de filas de alguna lista no coincide con la pagina, y el idioma ${other} ya tiene texto: cambiarlo borraria ese texto. Manda las mismas filas en el mismo orden.`,
      },
      true,
    );
  }

  // Sin texto en el otro idioma, cambiar la estructura no pierde nada: se rehace sin ids.
  const tree = aligned.mismatch ? alignNode({}, incoming).value : aligned.value;
  const draft = args.publish !== true;

  try {
    await req.payload.update({
      collection: 'services',
      id: doc.id,
      // `draft: false` solo dice donde guardar; sin `_status` un documento nacido borrador sigue borrador.
      data: { ...(tree as Record<string, unknown>), _status: draft ? 'draft' : 'published' },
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

export const setServiceLocaleTool = {
  name: 'pigmento_set_service_locale',
  description:
    'Escribe una pagina de servicio (branding, motion, marketing o web) en un idioma, sin tocar el otro. ' +
    'Un idioma por llamada. Si la pagina ya tiene listas (parrafos, fases, preguntas), manda el mismo numero ' +
    'de filas en el mismo orden. Sin publish, el cambio queda como borrador.',
  parameters: setServiceParameters,
  handler: (args: Record<string, unknown>, req: PayloadRequest) => setServiceLocale(args as SetServiceArgs, req),
};
