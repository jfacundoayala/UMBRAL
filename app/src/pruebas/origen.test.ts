import { describe, expect, it } from "vitest";
import { origenValido } from "../../../supabase/functions/_shared/origen";

describe("which pages may call the server", () => {
  it("lets in UMBRAL's own address and a local computer", () => {
    expect(origenValido("https://umbralmuseo.vercel.app")).toBe(true);
    expect(origenValido("http://localhost:5173")).toBe(true);
    expect(origenValido("http://127.0.0.1")).toBe(true);
  });

  it("turns away an address that only looks like UMBRAL's", () => {
    for (const o of [
      "https://umbral-de-otro.vercel.app",
      "https://umbralmuseo-copia.vercel.app",
      "https://umbralmuseo.vercel.app.otro.com",
      "http://umbralmuseo.vercel.app",
      "https://umbralmuseo.vercel.app/",
      "https://localhost:5173",
      "",
    ])
      expect(origenValido(o), o).toBe(false);
  });

  it("follows the exact list when there is one", () => {
    const lista = "https://umbral.museo.ar, https://umbralmuseo.vercel.app";
    expect(origenValido("https://umbral.museo.ar", lista)).toBe(true);
    expect(origenValido("https://umbralmuseo.vercel.app", lista)).toBe(true);
    expect(origenValido("http://localhost:5173", lista)).toBe(false);
  });
});
