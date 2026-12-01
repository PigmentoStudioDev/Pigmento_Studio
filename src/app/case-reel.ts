import type { CasePiece } from "@/design-system/components/molecules/CaseMedia/CaseMedia";
import type { ReelRow, ReelSlot } from "@/design-system/components/organisms/CaseReel/CaseReel";

/**
 * El ritmo de la galeria de la referencia (Brandon Yasin, `/cases/rains`): una pieza a
 * sangre, dos en filas que alternan lado, un triptico, y una centrada. Cada pieza va en
 * su fila salvo el triptico, que pone tres. El ciclo se repite hasta que se acaban las
 * piezas.
 */
export const REEL_CYCLE: readonly ReelSlot[] = ["full", "left", "right", "triptych", "center"];

const SIZE: Record<ReelSlot, number> = { full: 1, left: 1, right: 1, center: 1, triptych: 3 };

/**
 * Un triptico que no tiene tres piezas por delante se salta: el ciclo sigue con la
 * siguiente forma, que cabe siempre. Asi no se reparte un triptico a medias ni queda una
 * pieza suelta sin fila.
 */
export function planReel(pieces: CasePiece[]): ReelRow[] {
  const rows: ReelRow[] = [];
  let at = 0;
  let step = 0;

  while (at < pieces.length) {
    const remaining = pieces.length - at;
    const wanted = REEL_CYCLE[step % REEL_CYCLE.length];
    step += 1;
    if (SIZE[wanted] > remaining) continue;

    rows.push({ slot: wanted, pieces: pieces.slice(at, at + SIZE[wanted]) });
    at += SIZE[wanted];
  }

  return rows;
}
