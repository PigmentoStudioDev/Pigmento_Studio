import { beforeEach, describe, expect, it, vi } from 'vitest';

const find = vi.fn();
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }));
vi.mock('@payload-config', () => ({ default: {} }));

const { getFeaturedPieces, getWorkProjects } = await import('./projects');

/**
 * El layout pide las piezas destacadas en CADA pagina del build. Sin `select`, cada
 * llamada arrastraba capitulos, parrafos y galeria de todos los proyectos: en Turso eso
 * son filas leidas que nadie pinta.
 */
describe('lecturas del layout y del strip', () => {
  beforeEach(() => {
    find.mockReset();
    find.mockResolvedValue({ docs: [] });
  });

  it('las piezas destacadas solo piden la portada', async () => {
    await getFeaturedPieces('es');
    expect(find.mock.calls.every(([args]) => JSON.stringify(args.select) === '{"cover":true}')).toBe(true);
  });

  it('el strip no pide los capitulos', async () => {
    await getWorkProjects('en');
    const [[args]] = find.mock.calls;
    expect(args.select).toBeDefined();
    expect(args.select).not.toHaveProperty('chapters');
  });
});
