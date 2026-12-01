import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { beforeAll, describe, expect, it } from "vitest";
import { CaseReel, type ReelRow } from "./CaseReel";

const still = (n: number) => ({ src: `/still-${n}.jpg`, alt: `Pieza ${n}`, width: 1600, height: 900 });
const clip = { src: "/clip.mp4", alt: "Animacion de marca", width: 1280, height: 720, video: true as const };

const rows: ReelRow[] = [
  { slot: "full", pieces: [still(1)] },
  { slot: "left", pieces: [clip] },
  { slot: "triptych", pieces: [still(2), still(3), still(4)] },
];

// jsdom no reproduce video: play() y pause() son huecos del runner, no del componente.
beforeAll(() => {
  HTMLMediaElement.prototype.play = () => Promise.resolve();
  HTMLMediaElement.prototype.pause = () => {};
});

describe("CaseReel", () => {
  it("nombra la galeria y muestra cada pieza con su texto alternativo, en orden", () => {
    render(<CaseReel rows={rows} label="Galeria del caso" />);

    const gallery = screen.getByRole("list", { name: "Galeria del caso" });
    const images = within(gallery).getAllByRole("img");
    expect(images.map((image) => image.getAttribute("alt"))).toEqual(["Pieza 1", "Pieza 2", "Pieza 3", "Pieza 4"]);
  });

  it("un video se pinta como su pieza con nombre, no como imagen rota", () => {
    render(<CaseReel rows={rows} label="Galeria del caso" />);

    expect(screen.getByLabelText("Animacion de marca").tagName).toBe("VIDEO");
  });

  it("sin filas no pinta nada", () => {
    const { container } = render(<CaseReel rows={[]} label="Galeria del caso" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<CaseReel rows={rows} label="Galeria del caso" />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
