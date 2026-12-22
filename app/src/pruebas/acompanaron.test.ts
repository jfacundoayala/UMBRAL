import { describe, expect, it } from "vitest";
import { listaCorta, quienesAcompanaron } from "../Acompanaron";
import type { Huella } from "../base";

const h = (autor: string, nombre: string | null, creado: string, estado: Huella["estado"] = "publicada") =>
  ({ autor, nombre, creado, estado } as Huella);

describe("who accompanied this work", () => {
  it("lists each account once, in order of arrival, without the author or the withdrawn ones", () => {
    const huellas = [
      h("GBETO000000000000000000000000000000000000000000000000ABCD", "Beto", "2026-11-28T10:00:00Z"),
      h("GANA0000000000000000000000000000000000000000000000000WXYZ", "Ana", "2026-11-28T09:00:00Z"),
      h("GANA0000000000000000000000000000000000000000000000000WXYZ", "Ana", "2026-11-28T11:00:00Z"),
      h("GAUTORA00000000000000000000000000000000000000000000000001", "Autora", "2026-11-28T12:00:00Z"),
      h("GCARLA0000000000000000000000000000000000000000000000000002", "Carla", "2026-11-28T13:00:00Z", "retirada"),
    ];
    expect(quienesAcompanaron(huellas, "GAUTORA00000000000000000000000000000000000000000000000001")).toEqual(["Ana", "Beto"]);
  });
  it("builds the short list", () => {
    expect(listaCorta(["Ana"], 3)).toBe("Ana");
    expect(listaCorta(["Ana", "Beto"], 3)).toBe("Ana y Beto");
    expect(listaCorta(["Ana", "Beto", "Carla", "Dani"], 2)).toBe("Ana, Beto y 2 personas más");
  });
});
