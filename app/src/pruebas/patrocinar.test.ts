// UMBRAL pays the network fee (sponsored transaction).
// It tests the server's rules (supabase/functions/patrocinar/revisar.ts) with operations
// built the same way as on the web, and how the web chooses between sponsored or sent by the person.
import { describe, expect, it, vi } from "vitest";
import { Account, Address, Contract, Keypair, Networks, Operation, TransactionBuilder, xdr } from "@stellar/stellar-sdk";
import { ACCIONES_SELLOS, ACCIONES_UMBRAL, GASTO_POR_DEFECTO, gastoPorDia, maximoACobrar, type Recursos, revisar, revisarRecursos, TOPE_POR_DEFECTO } from "../../../supabase/functions/patrocinar/revisar.ts";
import { mandarPatrocinada } from "../patrocinio";
import { mandarConPatrocinio } from "../umbral";

const UMBRAL = "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
const SELLOS = "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";
const OTRO = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";
const REGLAS = { contratos: { [UMBRAL]: ACCIONES_UMBRAL, [SELLOS]: ACCIONES_SELLOS }, tope: TOPE_POR_DEFECTO };
const persona = Keypair.random();
const contratoDe = (d: unknown) => Address.fromScAddress(d as never).toString();

function pedido(contrato: string, accion: string, { fee = "3800000", firmar = true } = {}) {
  const tx = new TransactionBuilder(new Account(persona.publicKey(), "1"), { fee, networkPassphrase: Networks.TESTNET })
    .addOperation(new Contract(contrato).call(accion, xdr.ScVal.scvVoid()))
    .setTimeout(30)
    .build();
  if (firmar) tx.sign(persona);
  // As the server receives it: read from the XDR.
  return TransactionBuilder.fromXDR(tx.toXDR(), Networks.TESTNET);
}

describe("qué paga UMBRAL", () => {
  it("paga dejar una huella, cobrar y emitir un sello", () => {
    expect(revisar(pedido(UMBRAL, "dejar_huella") as never, contratoDe, REGLAS)).toBeNull();
    // The stamp with a higher amount: the fee does not depend on the amount, so it is paid the same.
    expect(revisar(pedido(UMBRAL, "comentar_con_monto") as never, contratoDe, REGLAS)).toBeNull();
    expect(revisar(pedido(UMBRAL, "cobrar") as never, contratoDe, REGLAS)).toBeNull();
    expect(revisar(pedido(SELLOS, "emitir") as never, contratoDe, REGLAS)).toBeNull();
    expect(revisar(pedido(SELLOS, "recibir") as never, contratoDe, REGLAS)).toBeNull();
  });

  it("no paga acciones de otros contratos ni acciones de administración", () => {
    expect(revisar(pedido(OTRO, "transfer") as never, contratoDe, REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
    expect(revisar(pedido(UMBRAL, "actualizar") as never, contratoDe, REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
    expect(revisar(pedido(SELLOS, "dejar_huella") as never, contratoDe, REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
  });

  it("no paga una comisión por encima del tope", () => {
    expect(revisar(pedido(UMBRAL, "dejar_huella", { fee: String(TOPE_POR_DEFECTO + 1) }) as never, contratoDe, REGLAS)).toMatch(/más alta/);
  });

  it("no paga sin la firma de la persona", () => {
    expect(revisar(pedido(UMBRAL, "dejar_huella", { firmar: false }) as never, contratoDe, REGLAS)).toMatch(/Falta la firma/);
  });

  it("no paga operaciones que no son de un contrato", () => {
    const otra = new TransactionBuilder(new Account(persona.publicKey(), "1"), { fee: "100", networkPassphrase: Networks.TESTNET })
      .addOperation(Operation.bumpSequence({ bumpTo: "5" }))
      .setTimeout(30)
      .build();
    otra.sign(persona);
    expect(revisar(otra as never, contratoDe, REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
  });
});

describe("UMBRAL no paga por recursos que la acción no necesita", () => {
  const simulado: Recursos = { lee: ["contrato", "codigo"], escribe: ["huella", "saldo"], instrucciones: 3_000_000, bytesLeidos: 1_000, bytesEscritos: 800, comision: 3_500_000 };

  it("paga lo que arma la web: lo mismo que dio la simulación, o apenas distinto", () => {
    expect(revisarRecursos(simulado, simulado)).toBeNull();
    expect(revisarRecursos({ ...simulado, instrucciones: 3_300_000, comision: 3_700_000 }, simulado)).toBeNull();
  });

  it("no paga si faltan datos que la acción toca: la red la rechazaría y cobraría igual", () => {
    expect(revisarRecursos({ ...simulado, escribe: ["huella"] }, simulado)).toMatch(/cambió/);
    expect(revisarRecursos({ ...simulado, lee: ["contrato"] }, simulado)).toMatch(/cambió/);
    // A piece of data that is written is not covered by declaring it read-only.
    expect(revisarRecursos({ ...simulado, lee: [...simulado.lee, "saldo"], escribe: ["huella"] }, simulado)).toMatch(/cambió/);
  });

  it("no paga recursos ni comisión inflados", () => {
    expect(revisarRecursos({ ...simulado, comision: 15_000_000 }, simulado)).toMatch(/cambió/);
    expect(revisarRecursos({ ...simulado, instrucciones: 90_000_000 }, simulado)).toMatch(/cambió/);
    expect(revisarRecursos({ ...simulado, bytesEscritos: 60_000 }, simulado)).toMatch(/cambió/);
    expect(revisarRecursos({ ...simulado, lee: [...simulado.lee, "a", "b", "c"] }, simulado)).toMatch(/cambió/);
  });

  it("no paga una acción sin recursos declarados", () => {
    expect(revisarRecursos(null, simulado)).toMatch(/cambió/);
  });
});

const respuesta = (estado: number, cuerpo: unknown) => vi.fn(async () => new Response(JSON.stringify(cuerpo), { status: estado })) as unknown as typeof fetch;

describe("la web pide que UMBRAL pague", () => {
  const HASH = "c".repeat(64);

  it("devuelve el comprobante cuando UMBRAL la mandó", async () => {
    await expect(mandarPatrocinada("xdr", respuesta(200, { hash: HASH }))).resolves.toBe(HASH);
  });

  it("si UMBRAL no puede (límite, servidor caído), la manda la persona", async () => {
    await expect(mandarPatrocinada("xdr", respuesta(429, { error: "Demasiados" }))).resolves.toBeNull();
    await expect(mandarPatrocinada("xdr", respuesta(503, { error: "No se pudo" }))).resolves.toBeNull();
    const sinRed = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    }) as unknown as typeof fetch;
    await expect(mandarPatrocinada("xdr", sinRed)).resolves.toBeNull();
  });

  it("si la red va a rechazar, lo dice en vez de mandarla igual", async () => {
    await expect(mandarPatrocinada("xdr", respuesta(422, { error: "HostError: Error(Contract, #1)" }))).rejects.toThrow(/#1/);
  });

  it("red ocupada: avisa con el texto que reconoce el reintento", async () => {
    await expect(mandarPatrocinada("xdr", respuesta(503, { status: "TRY_AGAIN_LATER" }))).rejects.toThrow(/"status":"TRY_AGAIN_LATER"/);
  });

  it("firma una sola vez, anota el comprobante y espera a la red", async () => {
    const firmada = { toXDR: () => "firmada" };
    const tx = { signAndSend: vi.fn(), signed: undefined as typeof firmada | undefined, sign: vi.fn(async () => void (tx.signed = firmada)) };
    const anotado: string[] = [];
    const r = await mandarConPatrocinio(tx, (h) => anotado.push(h), async (x) => (x === "firmada" ? HASH : null), async () => ({ status: "SUCCESS" }));
    expect(tx.sign).toHaveBeenCalledTimes(1);
    expect(tx.signAndSend).not.toHaveBeenCalled();
    expect(anotado).toEqual([HASH]);
    expect(r).toEqual({ sendTransactionResponse: { hash: HASH }, getTransactionResponse: { status: "SUCCESS" } });
  });

  it("si UMBRAL no puede pagar, no anota nada y deja la acción firmada para mandarla", async () => {
    const tx = { signAndSend: vi.fn(), signed: { toXDR: () => "firmada" }, sign: vi.fn() };
    const anotado: string[] = [];
    await expect(mandarConPatrocinio(tx, (h) => anotado.push(h), async () => null)).resolves.toBeNull();
    expect(tx.sign).not.toHaveBeenCalled();
    expect(anotado).toEqual([]);
  });
});

describe("tope de gasto por día para quienes firman con billetera", () => {
  it("cuenta lo máximo que la red puede cobrar, no solo los recursos", () => {
    expect(maximoACobrar(6_500_000n, 100n)).toBe(6_500_200);
  });

  it("un ajuste mal escrito nunca deja el gasto sin tope", () => {
    for (const malo of [undefined, "", "sin tope", "-1", "Infinity"]) expect(gastoPorDia(malo)).toBe(GASTO_POR_DEFECTO);
    expect(gastoPorDia("0")).toBe(0);
    expect(gastoPorDia("5000000")).toBe(5_000_000);
  });
});
