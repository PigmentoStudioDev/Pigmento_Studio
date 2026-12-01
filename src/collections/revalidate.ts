import { revalidatePath } from 'next/cache';
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  PayloadRequest,
} from 'payload';
import { routing } from '@/i18n/routing';
import { SERVICE_PATHS } from '@/app/service-pages';
import { isServiceKey } from './service-keys';

/**
 * El sitio se prerenderiza, asi que una edicion en el CMS no llega a nadie hasta el
 * siguiente despliegue salvo que se invalide aqui. Se invalida el layout del segmento
 * de idioma: toda pagina cuelga de el y el menu y el pie leen estas mismas colecciones.
 *
 * `revalidatePath` solo existe dentro de una peticion de Next. Los scripts de seed,
 * migrate y el build corren Payload sin ese contexto y la llamada lanza: guardar el
 * documento no puede fallar por eso, asi que el fallo se registra y se sigue.
 */
type OnError = (error: unknown) => void;

export function revalidateSite(extraPaths: string[], onError: OnError): void {
  try {
    revalidatePath('/[locale]', 'layout');
    extraPaths.forEach((path) => revalidatePath(path));
  } catch (error) {
    onError(error);
  }
}

const reportTo =
  (req: PayloadRequest, context: Record<string, unknown> = {}) =>
  (error: unknown): void => {
    req.payload.logger.error({
      err: error,
      msg: 'revalidatePath omitido (sin contexto de Next)',
      ...context,
    });
  };

export function revalidateAfterChange(extraPaths: string[] = []): CollectionAfterChangeHook {
  return ({ doc, req }) => {
    revalidateSite(extraPaths, reportTo(req));
    return doc;
  };
}

export function revalidateAfterDelete(extraPaths: string[] = []): CollectionAfterDeleteHook {
  return ({ doc, req }) => {
    revalidateSite(extraPaths, reportTo(req));
    return doc;
  };
}

/**
 * Las rutas LITERALES de un caso, por cada idioma. Son las que Next cachea: el proxy de
 * next-intl reescribe `/trabajo/x` a su destino interno `/es/trabajo/x` (el default
 * tambien lleva prefijo por dentro), y la cache se guarda con ese destino. Invalidar
 * solo el layout no siempre alcanza a esa entrada; estas rutas la nombran.
 */
export function caseRoutes(slugs: Array<string | null | undefined>): string[] {
  const unique = [...new Set(slugs.filter((slug): slug is string => Boolean(slug)))];
  return routing.locales.flatMap((locale) => [
    `/${locale}/trabajo`,
    ...unique.map((slug) => `/${locale}/trabajo/${slug}`),
  ]);
}

/**
 * Un caso se guarda, o se borra, con su slug actual y el anterior: si el slug cambio, la
 * ruta vieja sigue cacheada y sirve HTML de un caso que ya no responde a esa direccion.
 *
 * `context.disableRevalidate` es el escape de la plantilla oficial de Payload para seeds
 * y scripts que escriben muchos documentos de golpe.
 */
export function revalidateCaseAfterChange(): CollectionAfterChangeHook {
  return ({ doc, previousDoc, req, context }) => {
    if (context.disableRevalidate) return doc;
    revalidateSite(caseRoutes([doc.slug, previousDoc?.slug]), reportTo(req, { slug: doc.slug }));
    return doc;
  };
}

export function revalidateCaseAfterDelete(): CollectionAfterDeleteHook {
  return ({ doc, req, context }) => {
    if (context.disableRevalidate) return doc;
    revalidateSite(caseRoutes([doc.slug]), reportTo(req, { slug: doc.slug }));
    return doc;
  };
}

/**
 * Las rutas LITERALES de una pagina de servicio, por idioma: el inicio y la pagina. Mismo
 * motivo que `caseRoutes`: Next cachea la entrada con el destino reescrito del proxy de idioma.
 */
export function serviceRoutes(slug: string | null | undefined): string[] {
  if (!isServiceKey(slug)) return [];
  return routing.locales.flatMap((locale) => [`/${locale}`, `/${locale}${SERVICE_PATHS[slug]}`]);
}

export function revalidateServiceAfterChange(): CollectionAfterChangeHook {
  return ({ doc, req, context }) => {
    if (context.disableRevalidate) return doc;
    revalidateSite(serviceRoutes(doc.slug), reportTo(req, { slug: doc.slug }));
    return doc;
  };
}

export function revalidateServiceAfterDelete(): CollectionAfterDeleteHook {
  return ({ doc, req, context }) => {
    if (context.disableRevalidate) return doc;
    revalidateSite(serviceRoutes(doc.slug), reportTo(req, { slug: doc.slug }));
    return doc;
  };
}
