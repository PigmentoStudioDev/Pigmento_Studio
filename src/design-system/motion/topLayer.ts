/**
 * El top layer apila por orden de entrada y ningun z-index lo alcanza: un <dialog>
 * modal tapa al cursor del sitio aunque este lleve el z-index mas alto. Quien abre
 * algo en el top layer lo anuncia, y el cursor vuelve a entrar para quedar encima.
 */
export const TOP_LAYER_EVENT = "pg:top-layer";

export function announceTopLayer(): void {
  window.dispatchEvent(new Event(TOP_LAYER_EVENT));
}
