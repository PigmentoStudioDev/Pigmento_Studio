import { describe, expect, it } from "vitest";
import type { CasePiece } from "@/design-system/components/molecules/CaseMedia/CaseMedia";
import { planReel } from "./case-reel";

const piece = (n: number): CasePiece => ({ src: `/p${n}.jpg`, alt: `p${n}`, width: 1600, height: 900 });
const pieces = (count: number) => Array.from({ length: count }, (_, n) => piece(n));
const slots = (count: number) => planReel(pieces(count)).map((row) => row.slot);

describe("planReel", () => {
  it("una sola pieza ocupa una fila a sangre", () => {
    expect(slots(1)).toEqual(["full"]);
  });

  it("con dos, tres o cuatro piezas el ritmo se corta al llegar al final, sin triptico", () => {
    expect(slots(2)).toEqual(["full", "left"]);
    expect(slots(3)).toEqual(["full", "left", "right"]);
    expect(slots(4)).toEqual(["full", "left", "right", "center"]);
  });

  it("el ciclo completo es a sangre, dos alternas, triptico y centrada, y vuelve a empezar", () => {
    expect(slots(9)).toEqual(["full", "left", "right", "triptych", "center", "full", "left"]);
  });

  it("un triptico reune tres piezas en orden en una sola fila", () => {
    const [, , , triptych] = planReel(pieces(6));
    expect(triptych.slot).toBe("triptych");
    expect(triptych.pieces.map((item) => item.src)).toEqual(["/p3.jpg", "/p4.jpg", "/p5.jpg"]);
  });

  it("si el triptico no tiene tres piezas por delante, el ciclo lo salta y sigue con la centrada", () => {
    expect(slots(5)).toEqual(["full", "left", "right", "center", "full"]);
  });

  it("ninguna pieza se pierde ni se repite, y el orden de la galeria se conserva", () => {
    for (let count = 0; count <= 20; count += 1) {
      const input = pieces(count);
      const flattened = planReel(input).flatMap((row) => row.pieces);
      expect(flattened).toEqual(input);
      expect(planReel(input).every((row) => row.pieces.length > 0)).toBe(true);
    }
  });

  it("sin piezas no hay filas", () => {
    expect(planReel([])).toEqual([]);
  });
});
