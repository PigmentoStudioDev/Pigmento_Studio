import { describe, expect, it } from 'vitest';
import type { Service } from '@/payload-types';
import { toServiceContent } from './services';

/**
 * Un documento `Service` en su forma leida: las listas llegan como filas `{ id, text }`. Se
 * arma con `as` porque lo que se prueba es lo que el mapeo lee, no los campos que genera Payload.
 */
const doc = (fields: Partial<Service>) =>
  ({
    id: 1,
    slug: 'branding',
    title: 'Branding',
    description: 'Identidad de marca.',
    hero: { title: 'Marcas que se recuerdan' },
    process: { title: 'Proceso', paragraphs: [] },
    faq: { items: [] },
    cta: { title: 'Hablemos' },
    ...fields,
  }) as Service;

describe('toServiceContent', () => {
  /** Las listas de filas `{ text }` vuelven a ser `string[]`, en su orden: es lo que pinta el sitio. */
  it('convierte las filas de texto en listas de cadenas, en orden', () => {
    const content = toServiceContent(
      doc({
        process: {
          paragraphs: [
            { id: 'a', text: 'Uno' },
            { id: 'b', text: 'Dos' },
          ],
        },
      }),
    );

    expect(content?.process.paragraphs).toEqual(['Uno', 'Dos']);
  });

  /** Sin titular de hero el documento no es una pagina: null hace que el sitio caiga a los mensajes. */
  it('sin titular de hero no hay pagina del CMS', () => {
    expect(toServiceContent(doc({ hero: { title: '' } }))).toBeNull();
  });

  /** Una seccion opcional sin titulo no se pinta: no deja un bloque vacio en la pagina. */
  it('una seccion opcional sin titulo no aparece en la pagina', () => {
    const content = toServiceContent(
      doc({ philosophy: { title: null, paragraphs: [{ id: 'a', text: 'Texto suelto' }] } }),
    );

    expect(content).not.toHaveProperty('philosophy');
  });

  /**
   * Una lista vacia no es "hay un CTA sin parrafos": el sitio cambia el texto de la pagina si
   * recibe un array, aunque sea vacio. Sin filas la clave no existe.
   */
  it('sin filas de parrafos en el CTA la clave no aparece', () => {
    const content = toServiceContent(doc({ cta: { title: 'Hablemos', paragraphs: [] } }));

    expect(content?.cta).not.toHaveProperty('paragraphs');
  });
});
