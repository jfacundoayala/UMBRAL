// UMBRAL pays the network fee (sponsored transaction).
// It tests the server's rules (supabase/functions/patrocinar/revisar.ts) with operations
// built the same way as on the web, and how the web chooses between sponsored or sent by the person.
import { describe, expect, it, vi } from "vitest";
import { Account, Address, Contract, Keypair, Networks, Operation, TransactionBuilder, xdr } from "@stellar/stellar-sdk";
import { ACCIONES_SELLOS, ACCIONES_UMBRAL, GASTO_POR_DEFECTO, gastoPorDia, maximoACobrar, type Recursos, revisar, revisarRecursos, TOPE_POR_DEFECTO } from "../../../supabase/functions/patrocinar/revisar.ts";
import { mandarPatrocinada, SinRespuesta } from "../patrocinio";
import { mandarConBilletera, mandarConPatrocinio } from "../umbral";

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

describe("what UMBRAL pays for", () => {
  it("pays for leaving a stamp, collecting and issuing a seal", () => {
    expect(revisar(pedido(UMBRAL, "dejar_huella") as never, contratoDe, REGLAS)).toBeNull();
    // The stamp with a higher amount: the fee does not depend on the amount, so it is paid the same.
    expect(revisar(pedido(UMBRAL, "comentar_con_monto") as never, contratoDe, REGLAS)).toBeNull();
    expect(revisar(pedido(UMBRAL, "cobrar") as never, contratoDe, REGLAS)).toBeNull();
    expect(revisar(pedido(SELLOS, "emitir") as never, contratoDe, REGLAS)).toBeNull();
    expect(revisar(pedido(SELLOS, "recibir") as never, contratoDe, REGLAS)).toBeNull();
  });

  it("does not pay for actions of other contracts or for admin actions", () => {
    expect(revisar(pedido(OTRO, "transfer") as never, contratoDe, REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
    expect(revisar(pedido(UMBRAL, "actualizar") as never, contratoDe, REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
    expect(revisar(pedido(SELLOS, "dejar_huella") as never, contratoDe, REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
  });

  it("does not pay a fee above the cap", () => {
    expect(revisar(pedido(UMBRAL, "dejar_huella", { fee: String(TOPE_POR_DEFECTO + 1) }) as never, contratoDe, REGLAS)).toMatch(/más alta/);
  });

  it("does not pay without the person's signature", () => {
    expect(revisar(pedido(UMBRAL, "dejar_huella", { firmar: false }) as never, contratoDe, REGLAS)).toMatch(/Falta la firma/);
  });

  it("does not pay for operations that are not contract calls", () => {
    const otra = new TransactionBuilder(new Account(persona.publicKey(), "1"), { fee: "100", networkPassphrase: Networks.TESTNET })
      .addOperation(Operation.bumpSequence({ bumpTo: "5" }))
      .setTimeout(30)
      .build();
    otra.sign(persona);
    expect(revisar(otra as never, contratoDe, REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
  });
});

describe("UMBRAL does not pay for resources the action does not need", () => {
  const simulado: Recursos = { lee: ["contrato", "codigo"], escribe: ["huella", "saldo"], instrucciones: 3_000_000, bytesLeidos: 1_000, bytesEscritos: 800, comision: 3_500_000 };

  it("pays for what the web builds, the same as the simulation gave or barely different", () => {
    expect(revisarRecursos(simulado, simulado)).toBeNull();
    expect(revisarRecursos({ ...simulado, instrucciones: 3_300_000, comision: 3_700_000 }, simulado)).toBeNull();
  });

  it("does not pay if data the action touches is missing, the network would reject it and charge anyway", () => {
    expect(revisarRecursos({ ...simulado, escribe: ["huella"] }, simulado)).toMatch(/cambió/);
    expect(revisarRecursos({ ...simulado, lee: ["contrato"] }, simulado)).toMatch(/cambió/);
    // A piece of data that is written is not covered by declaring it read-only.
    expect(revisarRecursos({ ...simulado, lee: [...simulado.lee, "saldo"], escribe: ["huella"] }, simulado)).toMatch(/cambió/);
  });

  it("does not pay inflated resources or fees", () => {
    expect(revisarRecursos({ ...simulado, comision: 15_000_000 }, simulado)).toMatch(/cambió/);
    expect(revisarRecursos({ ...simulado, instrucciones: 90_000_000 }, simulado)).toMatch(/cambió/);
    expect(revisarRecursos({ ...simulado, bytesEscritos: 60_000 }, simulado)).toMatch(/cambió/);
    expect(revisarRecursos({ ...simulado, lee: [...simulado.lee, "a", "b", "c"] }, simulado)).toMatch(/cambió/);
  });

  it("does not pay for an action with no declared resources", () => {
    expect(revisarRecursos(null, simulado)).toMatch(/cambió/);
  });
});

const respuesta = (estado: number, cuerpo: unknown) => vi.fn(async () => new Response(JSON.stringify(cuerpo), { status: estado })) as unknown as typeof fetch;

describe("the web asks UMBRAL to pay", () => {
  const HASH = "c".repeat(64);

  it("returns the receipt when UMBRAL sent it", async () => {
    await expect(mandarPatrocinada("xdr", respuesta(200, { hash: HASH }))).resolves.toBe(HASH);
  });

  it("if UMBRAL says no (a limit), the person sends it", async () => {
    await expect(mandarPatrocinada("xdr", respuesta(429, { error: "Demasiados" }))).resolves.toBeNull();
  });

  it("if the answer is lost or the server fails halfway, it does not say it was not sent", async () => {
    await expect(mandarPatrocinada("xdr", respuesta(503, { error: "No se pudo" }))).rejects.toBeInstanceOf(SinRespuesta);
    const sinRed = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    }) as unknown as typeof fetch;
    await expect(mandarPatrocinada("xdr", sinRed)).rejects.toBeInstanceOf(SinRespuesta);
  });

  it("if the network is going to reject it, it says so instead of sending it anyway", async () => {
    await expect(mandarPatrocinada("xdr", respuesta(422, { error: "HostError: Error(Contract, #1)" }))).rejects.toThrow(/#1/);
  });

  it("busy network, it answers with the text the retry recognizes", async () => {
    await expect(mandarPatrocinada("xdr", respuesta(503, { status: "TRY_AGAIN_LATER" }))).rejects.toThrow(/"status":"TRY_AGAIN_LATER"/);
  });

  it("signs only once, notes the receipt and waits for the network", async () => {
    const firmada = { toXDR: () => "firmada" };
    const tx = { signAndSend: vi.fn(), signed: undefined as typeof firmada | undefined, sign: vi.fn(async () => void (tx.signed = firmada)) };
    const anotado: string[] = [];
    const r = await mandarConPatrocinio(tx, (h) => anotado.push(h), async (x) => (x === "firmada" ? HASH : null), async () => ({ status: "SUCCESS" }));
    expect(tx.sign).toHaveBeenCalledTimes(1);
    expect(tx.signAndSend).not.toHaveBeenCalled();
    expect(anotado).toEqual([HASH]);
    expect(r).toEqual({ sendTransactionResponse: { hash: HASH }, getTransactionResponse: { status: "SUCCESS" } });
  });

  describe("when the answer is lost", () => {
    const PROPIO = "ab".repeat(32);
    const cortada = async () => Promise.reject(new SinRespuesta("corte"));
    const tx = () => ({ signAndSend: vi.fn(), signed: { toXDR: () => "firmada", hash: () => Buffer.from(PROPIO, "hex") }, sign: vi.fn() });

    it("if the network has it, it is not sent again", async () => {
      const anotado: string[] = [];
      const r = await mandarConPatrocinio(tx(), (h) => anotado.push(h), cortada, async (h) => ({ status: h === PROPIO ? "SUCCESS" : "NOT_FOUND" }));
      expect(r).toEqual({ sendTransactionResponse: { hash: PROPIO }, getTransactionResponse: { status: "SUCCESS" } });
      expect(anotado).toEqual([PROPIO]);
    });

    it("if the network does not have it, the person sends it", async () => {
      const anotado: string[] = [];
      await expect(mandarConPatrocinio(tx(), (h) => anotado.push(h), cortada, async () => ({ status: "NOT_FOUND" }))).resolves.toBeNull();
      expect(anotado).toEqual([]);
    });

    it("if the network does not answer either, it stays noted as unconfirmed", async () => {
      const anotado: string[] = [];
      await expect(mandarConPatrocinio(tx(), (h) => anotado.push(h), cortada, async () => Promise.reject(new Error("Failed to fetch")))).rejects.toThrow(/fetch/);
      expect(anotado).toEqual([PROPIO]);
    });
  });

  describe("when the lost action arrives while the person sends it", () => {
    const PROPIO = "ab".repeat(32);
    const YA_USADO = new Error('Sending the transaction to the network failed!\n{"status":"ERROR","errorResult":{"result":{"type":"txBadSeq"}}}');
    const cortada = async () => Promise.reject(new SinRespuesta("corte"));
    const armar = (signAndSend = vi.fn(async () => Promise.reject(YA_USADO))) => ({ signAndSend, signed: { toXDR: () => "firmada", hash: () => Buffer.from(PROPIO, "hex") }, sign: vi.fn() });
    /** What the network answers each time it is asked. */
    const red = (...estados: string[]) => vi.fn(async (_h: string) => ({ status: estados.shift() ?? "NOT_FOUND" }));

    it("it is shown as done, so nobody pays a gift twice", async () => {
      const anotado: string[] = [];
      const r = await mandarConBilletera(armar(), (h) => anotado.push(h), cortada, red("NOT_FOUND", "SUCCESS"));
      expect(r).toEqual({ sendTransactionResponse: { hash: PROPIO }, getTransactionResponse: { status: "SUCCESS" } });
      expect(anotado).toEqual([PROPIO]);
    });

    it("also when the network was busy and UMBRAL refuses the second try", async () => {
      const ocupada = vi.fn(async () => Promise.reject(new Error('{"status": "TRY_AGAIN_LATER"}')));
      let veces = 0;
      const mandar = async () => Promise.reject(veces++ ? new Error("La red rechazó la acción.") : new SinRespuesta("corte"));
      const r = await mandarConBilletera(armar(ocupada), () => {}, mandar, red("NOT_FOUND", "SUCCESS"), async () => {});
      expect(r.getTransactionResponse?.status).toBe("SUCCESS");
    });

    it("if the network never had it, the failure is told as it is", async () => {
      const anotado: string[] = [];
      await expect(mandarConBilletera(armar(), (h) => anotado.push(h), cortada, red())).rejects.toBe(YA_USADO);
      expect(anotado).toEqual([]);
    });

    it("if the network does not answer, it stays as unconfirmed", async () => {
      const anotado: string[] = [];
      let veces = 0;
      const sinRed = async () => (veces++ ? Promise.reject(new Error("Failed to fetch")) : { status: "NOT_FOUND" });
      await expect(mandarConBilletera(armar(), (h) => anotado.push(h), cortada, sinRed)).rejects.toBe(YA_USADO);
      expect(anotado).toEqual([PROPIO]);
    });

    it("without a doubt before, the network is not asked", async () => {
      const preguntar = red("SUCCESS");
      await expect(mandarConBilletera(armar(), () => {}, async () => null, preguntar)).rejects.toBe(YA_USADO);
      expect(preguntar).not.toHaveBeenCalled();
    });
  });

  it("if UMBRAL cannot pay, it notes nothing and leaves the action signed to be sent", async () => {
    const tx = { signAndSend: vi.fn(), signed: { toXDR: () => "firmada" }, sign: vi.fn() };
    const anotado: string[] = [];
    await expect(mandarConPatrocinio(tx, (h) => anotado.push(h), async () => null)).resolves.toBeNull();
    expect(tx.sign).not.toHaveBeenCalled();
    expect(anotado).toEqual([]);
  });
});

describe("daily spending cap for those who sign with a wallet", () => {
  it("counts the most the network can charge, not only the resources", () => {
    expect(maximoACobrar(6_500_000n, 100n)).toBe(6_500_200);
  });

  it("a badly written setting never leaves the spending with no cap", () => {
    for (const malo of [undefined, "", "sin tope", "-1", "Infinity"]) expect(gastoPorDia(malo)).toBe(GASTO_POR_DEFECTO);
    expect(gastoPorDia("0")).toBe(0);
    expect(gastoPorDia("5000000")).toBe(5_000_000);
  });
});
