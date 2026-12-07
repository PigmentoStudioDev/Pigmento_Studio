import { describe, expect, it } from "vitest";
import { themeZoneClass, zoneUnder } from "./zone";

describe("zoneUnder", () => {
  /** Lo que flota encima toma la zona de lo que tiene debajo, se marque como se marque. */
  it("lee la asignacion de una seccion, la zona escrita del pie o cae a la del sitio", () => {
    document.body.innerHTML = `
      <section data-theme-light="dark"><p id="en-seccion"></p></section>
      <footer class="${themeZoneClass("g100")}"><a id="en-pie"></a></footer>
      <p id="suelto"></p>`;

    expect(zoneUnder(document.getElementById("en-seccion"), "light")).toBe("g100");
    expect(zoneUnder(document.getElementById("en-pie"), "light")).toBe("g100");
    expect(zoneUnder(document.getElementById("suelto"), "light")).toBe("white");
    expect(zoneUnder(null, "dark")).toBe("g100");
  });
});
