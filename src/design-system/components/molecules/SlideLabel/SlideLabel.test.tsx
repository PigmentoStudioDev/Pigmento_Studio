import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SlideLabel } from "./SlideLabel";

describe("SlideLabel", () => {
  /** La copia es solo del gesto: el enlace se nombra una vez, no "Ver caso Ver caso". */
  it("el enlace que lo envuelve se nombra una sola vez", () => {
    render(
      <a href="/trabajo">
        <SlideLabel text="Ver caso" />
      </a>,
    );

    expect(screen.getByRole("link")).toHaveAccessibleName("Ver caso");
  });
});
