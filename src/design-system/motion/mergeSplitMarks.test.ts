import { describe, expect, it } from "vitest";
import { mergeSplitMarks } from "./useScrollReveal";

describe("mergeSplitMarks", () => {
  // SplitText partia "One studio." en dos marcas, y el resalte salia en dos placas.
  it("junta en una sola marca las que SplitText partio dentro de una linea", () => {
    const line = document.createElement("span");
    line.innerHTML = 'Four <mark class="m">One </mark><mark class="m">studio.</mark>';

    mergeSplitMarks(line);

    const marks = line.querySelectorAll("mark");
    expect(marks).toHaveLength(1);
    expect(marks[0].textContent).toBe("One studio.");
  });

  it("no junta marcas de familias distintas ni separadas por texto", () => {
    const line = document.createElement("span");
    line.innerHTML = '<mark class="a">uno</mark> y <mark class="a">dos</mark><mark class="b">tres</mark>';

    mergeSplitMarks(line);

    expect(Array.from(line.querySelectorAll("mark"), (m) => m.textContent)).toEqual(["uno", "dos", "tres"]);
  });
});
