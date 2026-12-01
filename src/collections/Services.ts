import type { ArrayField, CollectionConfig, Field, GroupField, TextField } from 'payload';
import { revalidateServiceAfterChange, revalidateServiceAfterDelete } from './revalidate';
import { SERVICE_KEYS } from './service-keys';

/**
 * Las cuatro paginas de servicio. Espejo de `ServicePageContent` (src/app/service-pages.ts):
 * cada cadena que el sitio pinta es un campo localizado, y cada lista de parrafos es una lista
 * de filas `{ text }`. Las filas llevan id: por eso el otro idioma sobrevive a editar uno.
 */

const str = (name: string, required = false): TextField => ({ name, type: 'text', localized: true, required });

const rows = (name: string, type: 'text' | 'textarea' = 'textarea'): ArrayField => ({
  name,
  type: 'array',
  fields: [
    type === 'text'
      ? { name: 'text', type: 'text', localized: true, required: true }
      : { name: 'text', type: 'textarea', localized: true, required: true },
  ],
});

const group = (name: string, fields: Field[]): GroupField => ({ name, type: 'group', fields });

/** Seccion con etiqueta, titulo y parrafos. Todas opcionales: la que falta no se pinta. */
const section = (extra: Field[] = []): Field[] => [str('label'), str('title'), rows('paragraphs'), ...extra];

export const Services: CollectionConfig = {
  slug: 'services',

  admin: {
    useAsTitle: 'title',
    defaultColumns: ['slug', 'title', '_status'],
  },

  /**
   * Publico solo lo publicado, igual que Projects: el sitio lee con `overrideAccess: false`,
   * asi que un borrador no sale aunque la pagina exista.
   */
  access: {
    read: ({ req: { user } }) => (user ? true : { _status: { equals: 'published' } }),
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },

  versions: { drafts: true },

  hooks: {
    afterChange: [revalidateServiceAfterChange()],
    afterDelete: [revalidateServiceAfterDelete()],
  },

  fields: [
    {
      name: 'slug',
      type: 'select',
      required: true,
      unique: true,
      index: true,
      options: SERVICE_KEYS.map((key) => ({ label: key, value: key })),
      // No localizado: una direccion es una direccion, y cada disciplina tiene una sola pagina.
      admin: { description: 'La pagina de servicio. Una por disciplina; no se traduce.' },
    },

    str('title', true),
    { name: 'description', type: 'textarea', localized: true, required: true },

    group('hero', [str('eyebrow'), str('title', true)]),

    group('intro', [rows('paragraphs'), str('cta'), { name: 'ctaTarget', type: 'text' }]),

    group('offer', [
      ...section(),
      str('listLabel'),
      {
        name: 'items',
        type: 'array',
        fields: [str('name', true), str('title'), rows('paragraphs'), rows('services', 'text')],
      },
      group('closing', [str('title'), { name: 'text', type: 'textarea', localized: true }, str('cta')]),
    ]),

    group('philosophy', section([str('tagline')])),

    group('process', [
      ...section(),
      str('resultLabel'),
      { name: 'note', type: 'textarea', localized: true },
      {
        name: 'phases',
        type: 'array',
        fields: [str('name', true), str('title'), rows('paragraphs'), str('result')],
      },
    ]),

    group('ways', [
      ...section(),
      {
        name: 'items',
        type: 'array',
        fields: [str('title', true), { name: 'text', type: 'textarea', localized: true, required: true }],
      },
    ]),

    group('tech', section()),
    group('featured', section()),

    group('faq', [
      ...section(),
      {
        name: 'items',
        type: 'array',
        fields: [str('question', true), { name: 'answer', type: 'textarea', localized: true, required: true }],
      },
    ]),

    group('cta', [
      str('label'),
      str('title', true),
      str('titleHighlight'),
      rows('paragraphs'),
      str('topic'),
      rows('topics', 'text'),
      str('company'),
      str('website'),
      group('goal', [str('label'), rows('options', 'text')]),
      // No localizado: es una opcion del formulario, no un texto que se traduzca.
      { name: 'hidePhone', type: 'checkbox', defaultValue: false },
      str('name'),
      str('message'),
      str('submit'),
    ]),

    group('closing', section([str('tagline')])),
  ],
};
