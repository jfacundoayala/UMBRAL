import { describe, expect, it } from "vitest";
import { Buffer } from "buffer";
import { codigoDe, documentoOrdenado, idDe, type Documento } from "../umbral";

// Copy of the body of documentoOrdenado in supabase/functions/publicar/index.ts (it runs on Deno and cannot be imported here).
// If it changes there, this copy has to be updated.
function documentoOrdenadoServidor(d: Record<string, string | null | undefined>): string {
  const t = (x?: string | null) => (x ?? "").normalize("NFC");
  return JSON.stringify({
    audio: d.audio ?? "",
    creado: d.creado,
    derechos: d.derechos ?? "",
    descripcion: t(d.descripcion),
    enlace: d.enlace ?? "",
    foto: d.foto ?? "",
    nombre: t(d.nombre),
    sal: d.sal,
    texto: t(d.texto),
    titulo: t(d.titulo),
  });
}

const base: Documento = { texto: "hola", nombre: "Ana", creado: "2026-11-26T10:00:00.000Z", sal: "ab".repeat(16) };
const HEX = "f".repeat(64);

const casos: Record<string, Documento> = {
  "mínimo (sin foto ni audio)": base,
  "acentos y eñes": { ...base, texto: "Canción de la niña ñandú", nombre: "José", titulo: "Mañana", descripcion: "Más allá" },
  "NFD (descompuesto)": { ...base, texto: "Canción", nombre: "José", titulo: "Mañana", descripcion: "Más" },
  "foto llena, audio vacío": { ...base, foto: HEX },
  "audio lleno, foto vacía": { ...base, audio: HEX },
  "foto y audio llenos": { ...base, foto: HEX, audio: "0".repeat(64) },
  "foto y audio como cadena vacía": { ...base, foto: "", audio: "" },
  "derechos autoria": { ...base, derechos: "autoria", titulo: "Obra" },
  "derechos dominio_publico": { ...base, derechos: "dominio_publico" },
  "derechos autorizacion con enlace": { ...base, derechos: "autorizacion", enlace: "https://ejemplo.org/a?b=1&c=ñ" },
  "emoji y comillas": { ...base, texto: 'Dijo "hola" \n\t 🎨', descripcion: "línea1\nlínea2" },
  "todo junto": { texto: "t", nombre: "n", titulo: "ti", descripcion: "de", foto: HEX, audio: HEX, enlace: "https://x.y", derechos: "autoria", creado: "2026-01-01T00:00:00Z", sal: "00" },
};

describe("documentoOrdenado, the app and the server give the same text", () => {
  for (const [nombre, doc] of Object.entries(casos)) {
    it(nombre, () => {
      expect(documentoOrdenado(doc)).toBe(documentoOrdenadoServidor({ ...doc }));
    });
  }

  it("the server gets null from the database and the app undefined, same result", () => {
    const deBase = { texto: "x", nombre: "n", titulo: null, descripcion: null, enlace: null, foto: "", audio: "", derechos: null, creado: base.creado, sal: base.sal };
    expect(documentoOrdenadoServidor(deBase)).toBe(documentoOrdenado({ texto: "x", nombre: "n", creado: base.creado, sal: base.sal }));
  });

  it("NFC and NFD give the same text and the same code", async () => {
    const nfc = { ...base, texto: "canción", nombre: "José" };
    const nfd = { ...base, texto: "canción", nombre: "José" };
    expect(documentoOrdenado(nfc)).toBe(documentoOrdenado(nfd));
    expect((await codigoDe(nfc)).toString("hex")).toBe((await codigoDe(nfd)).toString("hex"));
  });

  it("the keys always come out in alphabetical order", () => {
    const claves = Object.keys(JSON.parse(documentoOrdenado(base)));
    expect(claves).toEqual([...claves].sort());
  });

  it("changing the salt changes the code", async () => {
    const a = await codigoDe(base);
    const b = await codigoDe({ ...base, sal: "cd".repeat(16) });
    expect(a.equals(b)).toBe(false);
  });
});

describe("idDe matches the contract's id_de", () => {
  // Values from contrato/contracts/umbral/src/test.rs: el_identificador_coincide_con_el_que_calcula_la_app
  const CUENTA = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";
  const ESPERADO = "56bfc9f0595c71a8d5f13aef5f554c125e30de0a9be1e10698bfe730d6db6dfd";

  it("same account and a fixed digest (32 bytes of 0x07)", async () => {
    const id = await idDe(CUENTA, Buffer.alloc(32, 7));
    expect(id.toString("hex")).toBe(ESPERADO);
  });

  it("another account or another digest gives another id", async () => {
    expect((await idDe(CUENTA, Buffer.alloc(32, 8))).toString("hex")).not.toBe(ESPERADO);
  });
});
