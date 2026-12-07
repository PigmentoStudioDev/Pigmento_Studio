import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DotScreen } from "./DotScreen";

describe("DotScreen", () => {
  it("es decoracion: fuera del arbol accesible", () => {
    const { container } = render(<DotScreen />);

    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
});
