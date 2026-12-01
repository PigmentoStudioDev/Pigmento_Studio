/**
 * Espera a que el cuerpo de la respuesta termine antes de entregarla.
 *
 * Next aplica los `revalidatePath` de una ruta en el instante en que el handler devuelve
 * su `Response` (`app-route/module.js`, `resolvePendingRevalidations`). `mcp-handler`, el
 * transporte del plugin MCP de Payload 3, devuelve la respuesta en cuanto escribe las
 * cabeceras y ejecuta la tool despues, mientras se transmite: los hooks de afterChange
 * llaman a `revalidatePath` cuando Next ya cerro la lista, y se pierden sin error.
 * Leer el cuerpo entero dentro del handler mete la tool en la vida de la peticion.
 *
 * HACK: se pierde el streaming de /api/mcp (el plugin ya lo tiene apagado con
 * `disableSse`). Se borra al subir a Payload 4, cuyo transporte responde en JSON, o si
 * payloadcms/payload#18490 se arregla en 3.x.
 */
export async function settle(response: Response): Promise<Response> {
  const body = await response.arrayBuffer();

  return new Response(response.status === 204 || response.status === 304 ? null : body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}
