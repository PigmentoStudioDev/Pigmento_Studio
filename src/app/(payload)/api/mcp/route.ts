import config from '@payload-config';
import { REST_DELETE, REST_GET, REST_OPTIONS, REST_POST } from '@payloadcms/next/routes';
import { settle } from './settle';

/**
 * Gana a `api/[...slug]` solo en /api/mcp para que las escrituras por MCP refresquen el
 * sitio: ver `settle`. Los handlers de Payload sacan la ruta del endpoint de `params.slug`,
 * que aqui no existe, asi que se les da el segmento que habria puesto el catch-all.
 */
const ENDPOINT = { params: Promise.resolve({ slug: ['mcp'] }) };

const post = REST_POST(config);
const get = REST_GET(config);
const del = REST_DELETE(config);
const options = REST_OPTIONS(config);

export const POST = async (request: Request) => settle(await post(request, ENDPOINT));
export const GET = (request: Request) => get(request, ENDPOINT);
export const DELETE = (request: Request) => del(request, ENDPOINT);
export const OPTIONS = (request: Request) => options(request, ENDPOINT);
