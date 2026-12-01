import { beforeEach, describe, expect, it, vi } from 'vitest';

const revalidatePath = vi.fn();
vi.mock('next/cache', () => ({ revalidatePath: (...args: unknown[]) => revalidatePath(...args) }));

const { caseRoutes, revalidateAfterChange, revalidateAfterDelete, revalidateCaseAfterChange, revalidateCaseAfterDelete } =
  await import('./revalidate');

const logger = { error: vi.fn() };
const req = { payload: { logger } } as never;

/** A nivel de modulo: un mockImplementation que lanza no puede filtrarse a los tests de otro bloque. */
beforeEach(() => {
  revalidatePath.mockReset();
  logger.error.mockReset();
});

describe('revalidate hooks', () => {
  it('invalida el layout del idioma y devuelve el documento', async () => {
    const doc = { id: 1 };
    const result = await revalidateAfterChange()({ doc, req } as never);

    expect(revalidatePath).toHaveBeenCalledWith('/[locale]', 'layout');
    expect(result).toBe(doc);
  });

  it('invalida tambien las rutas extra, y al borrar', async () => {
    await revalidateAfterDelete(['/sitemap.xml'])({ doc: {}, req } as never);

    expect(revalidatePath).toHaveBeenCalledWith('/sitemap.xml');
  });

  it('no rompe el guardado si no hay contexto de Next, y registra el fallo', async () => {
    revalidatePath.mockImplementation(() => {
      throw new Error('static generation store missing');
    });

    expect(await revalidateAfterChange()({ doc: { id: 1 }, req } as never)).toEqual({ id: 1 });
    expect(logger.error).toHaveBeenCalledWith(expect.objectContaining({ msg: expect.stringContaining('revalidatePath') }));
  });
});

describe('caseRoutes', () => {
  /**
   * Rutas literales por idioma: el default va con prefijo porque el proxy de next-intl
   * reescribe a `/es/...` por dentro, que es la clave de la cache.
   */
  it('nombra el caso y el listado en cada idioma', () => {
    expect(caseRoutes(['mi-caso'])).toEqual([
      '/es/trabajo',
      '/es/trabajo/mi-caso',
      '/en/trabajo',
      '/en/trabajo/mi-caso',
    ]);
  });

  it('incluye el slug anterior si cambio, sin repetir', () => {
    const routes = caseRoutes(['nuevo', 'viejo', 'nuevo', undefined]);
    expect(routes).toContain('/es/trabajo/viejo');
    expect(routes).toContain('/en/trabajo/viejo');
    expect(routes.filter((r) => r === '/es/trabajo/nuevo')).toHaveLength(1);
  });
});

describe('revalidateCaseAfterChange', () => {
  it('invalida el caso guardado y el anterior, en los dos idiomas', async () => {
    await revalidateCaseAfterChange()({
      doc: { slug: 'nuevo' },
      previousDoc: { slug: 'viejo' },
      req,
      context: {},
    } as never);

    expect(revalidatePath).toHaveBeenCalledWith('/[locale]', 'layout');
    expect(revalidatePath).toHaveBeenCalledWith('/es/trabajo/nuevo');
    expect(revalidatePath).toHaveBeenCalledWith('/en/trabajo/nuevo');
    expect(revalidatePath).toHaveBeenCalledWith('/es/trabajo/viejo');
    expect(revalidatePath).toHaveBeenCalledWith('/en/trabajo/viejo');
  });

  it('no invalida nada con context.disableRevalidate', async () => {
    const doc = { slug: 'nuevo' };
    const result = await revalidateCaseAfterChange()({ doc, req, context: { disableRevalidate: true } } as never);

    expect(revalidatePath).not.toHaveBeenCalled();
    expect(result).toBe(doc);
  });

  it('al borrar invalida las rutas del caso', async () => {
    await revalidateCaseAfterDelete()({ doc: { slug: 'borrado' }, req, context: {} } as never);

    expect(revalidatePath).toHaveBeenCalledWith('/es/trabajo/borrado');
    expect(revalidatePath).toHaveBeenCalledWith('/en/trabajo/borrado');
  });
});
