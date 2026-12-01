import { describe, expect, it } from 'vitest';
import { settle } from './settle';

/**
 * Reproduce la forma de `mcp-handler`: la respuesta sale con las cabeceras y la tool
 * corre despues, escribiendo en el stream. Lo que la tool hace (el revalidatePath de un
 * hook) tiene que haber ocurrido cuando `settle` resuelve, o Next ya no lo ve.
 */
function streamingResponse(work: string[]): Response {
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      work.push('revalidatePath');
      controller.enqueue(new TextEncoder().encode('data: {"result":{}}\n\n'));
      controller.close();
    },
  });

  return new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } });
}

describe('settle', () => {
  it('no entrega la respuesta MCP hasta que la tool termino (payloadcms/payload#18490)', async () => {
    const work: string[] = [];

    const response = await settle(streamingResponse(work));

    expect(work).toEqual(['revalidatePath']);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/event-stream');
    expect(await response.text()).toBe('data: {"result":{}}\n\n');
  });
});
