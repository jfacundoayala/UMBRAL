// Registers the arrival of whoever walks through the demo alone (rules in registrar.ts). Only on the test network.
// POST { cuenta } registers. GET says which room it is and whether it is ready.
// Secret: UMBRAL_LLAVE_SALA_DEMO, the key of the museum that opened the demo room. It controls that room and nothing else.
import { Contract, Keypair, xdr } from "npm:@stellar/stellar-sdk@17.5.0";
import { Buffer } from "node:buffer";
import { CODIGO_CUENTA, codigoDe, devolver, direccion, leer, mandar, permitir, PRUEBAS, servir } from "../_shared/red-prueba.ts";
import { AJUSTES, registrar, type Ajustes, type Red } from "./registrar.ts";

const UMBRAL = Deno.env.get("UMBRAL_CONTRATO") ?? "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
/** The same room as SALA_DEMO in app/src/config.ts. */
const SALA = Deno.env.get("UMBRAL_SALA_DEMO") ?? "24be9746171ca37d67c27bb3d1cecc3c04b8cc9c90cb5492e4c4256e358798e0";
const sala = xdr.ScVal.scvBytes(Buffer.from(SALA, "hex"));

let museo: Keypair | null = null;
try {
  museo = Keypair.fromSecret(Deno.env.get("UMBRAL_LLAVE_SALA_DEMO") ?? "");
} catch {
  console.error("UMBRAL_LLAVE_SALA_DEMO is missing or is not valid.");
}

/** The key is the one of that room's museum. With any other, every arrival would fail. */
let comprobada = false;
async function lista(): Promise<boolean> {
  if (!museo) return false;
  comprobada ||= (await leer(UMBRAL, "museo_de", sala)) === museo.publicKey();
  return comprobada;
}

const RED: Red = {
  codigoDe,
  permitir,
  devolver,
  registrada: async (cuenta) => (await leer(UMBRAL, "invitada", sala, direccion(cuenta))) === true,
  registrar: (cuenta) => mandar(museo!, new Contract(UMBRAL).call("registrar_llegada", sala, direccion(cuenta))),
};

servir({
  falla: "No pudimos registrarte ahora. Probá de nuevo en un rato.",
  async atender(cuerpo, ip) {
    const a: Ajustes = { ...AJUSTES, pruebas: PRUEBAS, lista: await lista(), codigos: [CODIGO_CUENTA] };
    return registrar(cuerpo, ip, RED, a);
  },
  estado: async () => ({ estado: 200, cuerpo: { sala: SALA, lista: PRUEBAS && (await lista()) } }),
});
