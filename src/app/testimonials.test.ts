import { describe, expect, it } from 'vitest';
import { getHomeTestimonials } from './testimonials';

const KEYS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
const t = Object.assign((key: string) => key, {
  has: (key: string) => KEYS.some((k) => key === `items.${k}.quote`),
});

describe('getHomeTestimonials', () => {
  /** Dos filas de dos: con seis la seccion pesaba mas que el trabajo. */
  it('la home lleva cuatro citas como maximo, en su orden', () => {
    const { testimonials } = getHomeTestimonials(t);

    expect(testimonials.map((item) => item.quote)).toEqual(KEYS.slice(0, 4).map((k) => `items.${k}.quote`));
  });
});
