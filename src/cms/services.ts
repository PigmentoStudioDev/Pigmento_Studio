import config from '@payload-config';
import { getPayload } from 'payload';
import type { Service } from '@/payload-types';
import type { Locale } from '@/i18n/routing';
import type { ServiceKey, ServicePageContent } from '@/app/service-pages';

/**
 * El adaptador de las paginas de servicio. Devuelve `ServicePageContent`, la forma que
 * pintan los organismos, sin importar el tipo generado de Payload fuera de este archivo.
 */

type Rows = { text: string }[] | null | undefined;

const texts = (rows: Rows): string[] => (rows ?? []).map((row) => row.text);

const opt = (value: string | null | undefined): string | undefined => (value ? value : undefined);

/** Quita las claves sin valor: el sitio distingue "no hay" de "hay vacio" en varias props. */
const compact = <T extends object>(value: T): T =>
  Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;

type SectionDoc = { label?: string | null; title?: string | null; paragraphs?: Rows } | null | undefined;

const section = (doc: NonNullable<SectionDoc>) =>
  compact({ label: opt(doc.label), title: opt(doc.title), paragraphs: texts(doc.paragraphs) });

/**
 * Null si al documento le faltan las piezas que el sitio no sabe pintar sin ellas. El
 * llamador cae entonces al respaldo de mensajes, no a una pagina a medias.
 */
export function toServiceContent(doc: Service): ServicePageContent | null {
  if (!doc.hero?.title || !doc.cta?.title || !doc.process || !doc.faq) return null;

  const offerItems = doc.offer?.items ?? [];
  const closing = doc.offer?.closing;

  return {
    title: doc.title,
    description: doc.description,
    hero: compact({ eyebrow: opt(doc.hero.eyebrow), title: doc.hero.title }),
    ...(doc.intro?.cta
      ? { intro: compact({ paragraphs: texts(doc.intro.paragraphs), cta: doc.intro.cta, ctaTarget: opt(doc.intro.ctaTarget) }) }
      : {}),
    ...(offerItems.length > 0
      ? {
          offer: compact({
            ...section(doc.offer ?? {}),
            listLabel: opt(doc.offer?.listLabel),
            items: offerItems.map((item) =>
              compact({
                name: item.name,
                title: opt(item.title),
                paragraphs: texts(item.paragraphs),
                ...(texts(item.services).length > 0 ? { services: texts(item.services) } : {}),
              }),
            ),
            ...(closing?.title ? { closing: compact({ title: closing.title, text: closing.text ?? '', cta: closing.cta ?? '' }) } : {}),
          }),
        }
      : {}),
    ...(doc.philosophy?.title ? { philosophy: compact({ ...section(doc.philosophy), tagline: opt(doc.philosophy.tagline) }) } : {}),
    process: compact({
      ...section(doc.process),
      resultLabel: opt(doc.process.resultLabel),
      note: opt(doc.process.note),
      phases: (doc.process.phases ?? []).map((phase) =>
        compact({ name: phase.name, title: opt(phase.title), paragraphs: texts(phase.paragraphs), result: opt(phase.result) }),
      ),
    }),
    ...(doc.ways?.title
      ? {
          ways: compact({
            ...section(doc.ways),
            items: (doc.ways.items ?? []).map((item) => ({ title: item.title, text: item.text })),
          }),
        }
      : {}),
    ...(doc.tech?.title ? { tech: section(doc.tech) } : {}),
    ...(doc.featured?.title ? { featured: section(doc.featured) } : {}),
    faq: compact({
      ...section(doc.faq),
      items: (doc.faq.items ?? []).map((item) => ({ question: item.question, answer: item.answer })),
    }),
    cta: compact({
      label: opt(doc.cta.label),
      title: doc.cta.title,
      titleHighlight: opt(doc.cta.titleHighlight),
      paragraphs: texts(doc.cta.paragraphs).length > 0 ? texts(doc.cta.paragraphs) : undefined,
      topic: opt(doc.cta.topic),
      topics: texts(doc.cta.topics).length > 0 ? texts(doc.cta.topics) : undefined,
      company: opt(doc.cta.company),
      website: opt(doc.cta.website),
      goal: doc.cta.goal?.label ? { label: doc.cta.goal.label, options: texts(doc.cta.goal.options) } : undefined,
      hidePhone: doc.cta.hidePhone ? true : undefined,
      name: opt(doc.cta.name),
      message: opt(doc.cta.message),
      submit: opt(doc.cta.submit),
    }),
    ...(doc.closing?.title ? { closing: compact({ ...section(doc.closing), tagline: opt(doc.closing.tagline) }) } : {}),
  };
}

/**
 * La pagina publicada de una disciplina en un idioma, o null si no hay documento. Lee con
 * `overrideAccess: false`: sin sesion, solo lo publicado.
 */
export async function getService(key: ServiceKey, locale: Locale): Promise<ServicePageContent | null> {
  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: 'services',
    where: { slug: { equals: key } },
    locale,
    overrideAccess: false,
    depth: 0,
    limit: 1,
  });

  const doc = docs[0];
  return doc ? toServiceContent(doc) : null;
}
