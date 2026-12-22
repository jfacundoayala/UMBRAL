// The relayer that pays the fees of passkey accounts (supabase/functions/relayer-passkeys).
// Requests are built with the SDK, the same way as the web, and read from the XDR the way the server receives them.
import { describe, expect, it, vi } from "vitest";
import { IndexerClient } from "smart-account-kit";
import { Address, Keypair, nativeToScVal, scValToNative, xdr } from "@stellar/stellar-sdk";
import { atender, type Red } from "../../../supabase/functions/relayer-passkeys/atender.ts";
import { CREADOR, credencialPedida, datosDeCreacion, respuestaDeCuenta, type Sdk as SdkCuentas } from "../../../supabase/functions/relayer-passkeys/cuentas.ts";
import { enviarConPool, enviarPorChannels, numeroUsado, type Intento } from "../../../supabase/functions/relayer-passkeys/enviar.ts";
import { leerPedido as leer, type Sdk } from "../../../supabase/functions/relayer-passkeys/leer.ts";
import { cuposDe, LIMITES_POR_DEFECTO, revisarComision, revisarPedido, type Limites } from "../../../supabase/functions/relayer-passkeys/reglas.ts";

const UMBRAL = "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
const SELLOS = "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";
const USDC = "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA";
const OTRO = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";
// A passkey account is a contract (C...). Any valid C address is enough for the test.
const VISITANTE = Address.contract(Buffer.alloc(32, 7)).toString();
const OTRA = Address.contract(Buffer.alloc(32, 9)).toString();
// Code of the OpenZeppelin smart account v0.8.0, the model chosen in docs/passkeys-model.md.
const CODIGO = "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1";
const REGLAS = { acciones: { [UMBRAL]: ["comentar", "comentar_con_monto"], [SELLOS]: ["recibir"] }, monedas: [USDC], codigosDeCuenta: [CODIGO] };

const leerPedido = (func: string, auth: string[]) => leer({ xdr, Address, scValToNative } as unknown as Sdk, func, auth);

// ---- Building requests the way the web would ----
const huella = (autor: string, monto: bigint) => [
  new Address(autor).toScVal(),
  xdr.ScVal.scvBytes(Buffer.alloc(32, 1)),
  xdr.ScVal.scvBytes(Buffer.alloc(32, 2)),
  xdr.ScVal.scvBool(true),
  new Address(USDC).toScVal(),
  nativeToScVal(monto, { type: "i128" }),
];
function invocacion(contrato: string, funcion: string, args: xdr.ScVal[], adentro: xdr.SorobanAuthorizedInvocation[] = []) {
  return new xdr.SorobanAuthorizedInvocation({
    function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(
      new xdr.InvokeContractArgs({ contractAddress: new Address(contrato).toScAddress(), functionName: funcion, args }),
    ),
    subInvocations: adentro,
  });
}
const pagoUsdc = (de: string, monto: bigint) => invocacion(USDC, "transfer", [new Address(de).toScVal(), new Address(UMBRAL).toScVal(), nativeToScVal(monto, { type: "i128" })]);
function authDe(quien: string, raiz: xdr.SorobanAuthorizedInvocation, deLaCuentaQueEnvia = false) {
  const credentials = deLaCuentaQueEnvia
    ? xdr.SorobanCredentials.sorobanCredentialsSourceAccount()
    : xdr.SorobanCredentials.sorobanCredentialsAddress(
        new xdr.SorobanAddressCredentials({ address: new Address(quien).toScAddress(), nonce: 1n, signatureExpirationLedger: 100, signature: xdr.ScVal.scvVoid() }),
      );
  return new xdr.SorobanAuthorizationEntry({ credentials, rootInvocation: raiz }).toXDR("base64");
}
type Opciones = { autor?: string; firma?: string; monto?: bigint; funcion?: string; contrato?: string; adentro?: xdr.SorobanAuthorizedInvocation[]; deLaCuentaQueEnvia?: boolean };
function huellaCruda({ autor = VISITANTE, firma = VISITANTE, monto = 50_000_000n, funcion = "comentar_con_monto", contrato = UMBRAL, adentro = [pagoUsdc(VISITANTE, 50_000_000n)], deLaCuentaQueEnvia = false }: Opciones = {}): [string, string[]] {
  const func = xdr.HostFunction.hostFunctionTypeInvokeContract(
    new xdr.InvokeContractArgs({ contractAddress: new Address(contrato).toScAddress(), functionName: funcion, args: huella(autor, monto) }),
  ).toXDR("base64");
  return [func, [authDe(firma, invocacion(contrato, funcion, huella(autor, monto), adentro), deLaCuentaQueEnvia)]];
}
const pedidoHuella = (o?: Opciones) => leerPedido(...huellaCruda(o));

describe("qué paga UMBRAL a una cuenta con passkey", () => {
  it("paga una huella de 5 USDC y una de 100 USDC: el monto nunca se limita", () => {
    expect(revisarPedido(pedidoHuella(), REGLAS)).toBeNull();
    expect(revisarPedido(pedidoHuella({ monto: 1_000_000_000n, adentro: [pagoUsdc(VISITANTE, 1_000_000_000n)] }), REGLAS)).toBeNull();
    expect(revisarPedido(pedidoHuella({ monto: 10_000_000_000_000n, adentro: [pagoUsdc(VISITANTE, 10_000_000_000_000n)] }), REGLAS)).toBeNull();
  });

  it("no paga acciones fuera de la lista ni de otros contratos", () => {
    expect(revisarPedido(pedidoHuella({ funcion: "cobrar" }), REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
    expect(revisarPedido(pedidoHuella({ contrato: OTRO }), REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
    expect(revisarPedido(pedidoHuella({ contrato: SELLOS }), REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
  });

  it("no paga si la autorización es de la cuenta que envía (la del relayer)", () => {
    expect(revisarPedido(pedidoHuella({ deLaCuentaQueEnvia: true }), REGLAS)).toMatch(/cuenta de la persona/);
  });

  it("no paga si firma alguien que no es el autor", () => {
    expect(revisarPedido(pedidoHuella({ firma: OTRA }), REGLAS)).toMatch(/quien hace la acción/);
  });

  it("no paga si la firma autoriza algo más que el pago en USDC", () => {
    const robo = invocacion(OTRO, "transfer", [new Address(VISITANTE).toScVal(), new Address(OTRA).toScVal(), nativeToScVal(1n, { type: "i128" })]);
    expect(revisarPedido(pedidoHuella({ adentro: [robo] }), REGLAS)).toMatch(/algo más que el pago/);
  });

  it("paga la moneda que recibe el visitante con su firma, y solo la suya", () => {
    const pedir = (cuenta: string, firma: string) => {
      const args = [new Address(cuenta).toScVal(), xdr.ScVal.scvBytes(Buffer.alloc(32, 3))];
      const func = xdr.HostFunction.hostFunctionTypeInvokeContract(new xdr.InvokeContractArgs({ contractAddress: new Address(SELLOS).toScAddress(), functionName: "recibir", args }));
      return leerPedido(func.toXDR("base64"), [authDe(firma, invocacion(SELLOS, "recibir", args))]);
    };
    expect(revisarPedido(pedir(VISITANTE, VISITANTE), REGLAS)).toBeNull();
    expect(revisarPedido(pedir(VISITANTE, OTRA), REGLAS)).toMatch(/quien hace la acción/);
  });

  it("solo crea cuentas con el código aprobado, y la firma tiene que ser de esa creación", () => {
    const creador = Keypair.random().publicKey();
    const creacion = (codigo: string) =>
      new xdr.CreateContractArgsV2({
        contractIdPreimage: xdr.ContractIdPreimage.contractIdPreimageFromAddress(
          new xdr.ContractIdPreimageFromAddress({ address: new Address(creador).toScAddress(), salt: Buffer.alloc(32, 4) }),
        ),
        executable: xdr.ContractExecutable.contractExecutableWasm(Buffer.from(codigo, "hex")),
        constructorArgs: [],
      });
    const crear = (codigo: string, firmado = codigo, adentro: xdr.SorobanAuthorizedInvocation[] = []) =>
      leerPedido(xdr.HostFunction.hostFunctionTypeCreateContractV2(creacion(codigo)).toXDR("base64"), [
        authDe(creador, new xdr.SorobanAuthorizedInvocation({ function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeCreateContractV2HostFn(creacion(firmado)), subInvocations: adentro })),
      ]);
    const otro = "ab".repeat(32);
    expect(revisarPedido(crear(CODIGO), REGLAS)).toBeNull();
    expect(revisarPedido(crear(otro), REGLAS)).toMatch(/código aprobado/);
    expect(revisarPedido(crear(CODIGO, otro), REGLAS)).toMatch(/no corresponde a esta cuenta/);
    expect(revisarPedido(crear(CODIGO, CODIGO, [pagoUsdc(VISITANTE, 1n)]), REGLAS)).toMatch(/no corresponde a esta cuenta/);
  });

  it("no paga un pedido sin firma", () => {
    const func = xdr.HostFunction.hostFunctionTypeInvokeContract(
      new xdr.InvokeContractArgs({ contractAddress: new Address(UMBRAL).toScAddress(), functionName: "comentar_con_monto", args: huella(VISITANTE, 50_000_000n) }),
    ).toXDR("base64");
    expect(revisarPedido(leerPedido(func, []), REGLAS)).toMatch(/Falta la firma/);
  });
});

describe("límites", () => {
  const L = LIMITES_POR_DEFECTO;

  it("el tope es sobre la comisión, no sobre el monto de la huella", () => {
    expect(revisarComision(3_800_000, L)).toBeNull();
    expect(revisarComision(L.comisionMax + 1, L)).toMatch(/comisión es más alta/);
    expect(revisarComision(Number.NaN, L)).toMatch(/No se pudo calcular/);
    expect(revisarComision(0, L)).toMatch(/No se pudo calcular/);
  });

  it("cada acción cuenta para su cuenta y para el total del día, del más chico al más grande", () => {
    const c = cuposDe(pedidoHuella(), "1.2.3.4", L);
    expect(c.map((x) => [x.funcion, x.clave, x.tope])).toEqual([
      ["permitir_pedido", `passkeys-cuenta:${VISITANTE}`, L.porCuentaMinuto],
      ["permitir_por_dia", `passkeys-cuenta:${VISITANTE}`, L.porCuentaDia],
      ["permitir_por_dia", "passkeys-total", L.porDia],
    ]);
  });

  it("crear cuentas tiene su propio tope por conexión, con lugar para una sala llena en el mismo Wi-Fi", () => {
    const c = cuposDe({ tipo: "crear_cuenta", codigo: CODIGO, auth: [] }, "1.2.3.4", L);
    expect(c.map((x) => x.clave)).toEqual(["passkeys-crear:1.2.3.4", "passkeys-total"]);
    expect(c[0].tope).toBeGreaterThanOrEqual(100);
    expect(L.porIpMinuto).toBeGreaterThanOrEqual(30);
  });
});

describe("volver a entrar desde otro teléfono", () => {
  const CREDENCIAL = "a0".repeat(32);
  it("reconoce solo la dirección que pide el kit", () => {
    expect(credencialPedida(`/relayer-passkeys/api/lookup/${CREDENCIAL}`)).toBe(CREDENCIAL);
    for (const otra of ["/relayer-passkeys", "/relayer-passkeys/api/lookup/", "/api/lookup/zz", `/api/lookup/${CREDENCIAL}/x`, `/api/lookup/${CREDENCIAL}a`]) expect(credencialPedida(otra)).toBeNull();
  });

  it("nadie puede pisar la nota de otra persona creando una cuenta con su mismo dato público", () => {
    const crear = (creador: string) =>
      xdr.HostFunction.hostFunctionTypeCreateContractV2(
        new xdr.CreateContractArgsV2({
          contractIdPreimage: xdr.ContractIdPreimage.contractIdPreimageFromAddress(new xdr.ContractIdPreimageFromAddress({ address: new Address(creador).toScAddress(), salt: Buffer.alloc(32, 4) })),
          executable: xdr.ContractExecutable.contractExecutableWasm(Buffer.from(CODIGO, "hex")),
          constructorArgs: [],
        }),
      ).toXDR("base64");
    const leer = (func: string) => datosDeCreacion({ xdr, Address } as unknown as SdkCuentas, func);
    expect(leer(crear(CREADOR))).toMatchObject({ sal: "04".repeat(32), codigo: CODIGO });
    expect(leer(crear(Keypair.random().publicKey()))).toBeNull();
    expect(leer(huellaCruda()[0])).toBeNull();
  });

  it("contesta en el formato que lee el kit, y vacío si no la conoce", async () => {
    const cuenta = { sal: "11".repeat(32), contrato: VISITANTE, codigo: CODIGO, tx: "ab".repeat(32), ledger: 10 };
    const responder = (cuerpo: object) => vi.stubGlobal("fetch", async () => new Response(JSON.stringify(cuerpo), { headers: { "content-type": "application/json" } }));
    const kit = new IndexerClient({ baseUrl: "https://ejemplo.test" });
    responder(respuestaDeCuenta(CREDENCIAL, 99, cuenta));
    expect(await kit.lookupWalletCandidates(CREDENCIAL)).toMatchObject({ complete: true, indexedThroughLedger: 99, candidates: [{ contractId: VISITANTE, creationTransactionHash: cuenta.tx, creationLedger: 10, birthWasmHash: CODIGO }] });
    responder(respuestaDeCuenta(CREDENCIAL, 99, null));
    expect(await kit.lookupWalletCandidates(CREDENCIAL)).toMatchObject({ complete: true, candidates: [] });
    vi.unstubAllGlobals();
  });
});

describe("el camino completo de un pedido", () => {
  const HASH = "ab".repeat(32);
  /** A network that says yes to everything and writes down what it was asked. */
  function redDePrueba(cambios: Partial<Red> = {}) {
    const pasos: string[] = [];
    const red: Red = {
      leer: leerPedido,
      simular: async () => (pasos.push("simular"), { ok: true, comision: 3_800_000, datos: {} }),
      permitir: async (c) => (pasos.push(c.clave.split(":")[0]), true),
      reservar: async () => (pasos.push("reservar"), true),
      enviar: async () => (pasos.push("enviar"), { ok: true, hash: HASH }),
      anotar: async () => void pasos.push("anotar"),
      ...cambios,
    };
    return { red, pasos };
  }
  const pedir = (red: Red, cuerpo: unknown = { func: huellaCruda()[0], auth: huellaCruda()[1] }, limites: Limites = LIMITES_POR_DEFECTO) => atender(cuerpo, "1.2.3.4", red, REGLAS, limites);

  it("paga una huella y contesta como lo espera el kit", async () => {
    const { red, pasos } = redDePrueba();
    expect(await pedir(red)).toEqual({ estado: 200, cuerpo: { success: true, hash: HASH } });
    expect(pasos).toEqual(["passkeys", "simular", "passkeys-cuenta", "passkeys-cuenta", "passkeys-total", "reservar", "enviar"]);
  });

  it("anota cada cuenta creada, y si la nota falla la cuenta vale igual", async () => {
    const crear = { leer: () => ({ tipo: "crear_cuenta" as const, codigo: CODIGO, auth: [{ tipo: "direccion" as const, direccion: OTRA, raiz: { codigo: CODIGO, adentro: [] } }] }) };
    const { red, pasos } = redDePrueba(crear);
    expect((await pedir(red)).estado).toBe(200);
    expect(pasos.slice(-2)).toEqual(["enviar", "anotar"]);
    const callar = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await pedir(redDePrueba({ ...crear, anotar: async () => Promise.reject(new Error("sin base")) }).red)).toEqual({ estado: 200, cuerpo: { success: true, hash: HASH } });
    callar.mockRestore();
    const fallida = redDePrueba({ ...crear, enviar: async () => ({ ok: false, error: "no" }) });
    await pedir(fallida.red);
    expect(fallida.pasos).not.toContain("anotar");
  });

  it("con el freno puesto no hace nada", async () => {
    const { red, pasos } = redDePrueba();
    expect((await pedir(red, undefined, { ...LIMITES_POR_DEFECTO, pausado: true })).estado).toBe(503);
    expect(pasos).toEqual([]);
  });

  it("rechaza lo mal armado sin tocar la red", async () => {
    const { red, pasos } = redDePrueba();
    for (const malo of [null, "hola", {}, { func: 1, auth: [] }, { func: "AAAA", auth: [3] }, { func: "A".repeat(30_000), auth: [] }, { func: "no es xdr", auth: [] }]) {
      expect((await pedir(red, malo)).estado).toBe(400);
    }
    expect(pasos).not.toContain("simular");
    expect(pasos).not.toContain("enviar");
  });

  it("una acción que no es de UMBRAL no llega a simularse", async () => {
    const { red, pasos } = redDePrueba();
    const [func, auth] = huellaCruda({ contrato: OTRO });
    expect((await pedir(red, { func, auth })).cuerpo).toMatchObject({ success: false, code: "UNAUTHORIZED" });
    expect(pasos).toEqual(["passkeys"]);
  });

  it("si la red la va a rechazar (por ejemplo, la firma no es válida), no paga ni gasta cupos", async () => {
    const { red, pasos } = redDePrueba({ simular: async () => ({ ok: false, error: "HostError: Error(Auth, InvalidAction)" }) });
    expect(await pedir(red)).toMatchObject({ estado: 422, cuerpo: { code: "SIMULATION_FAILED" } });
    expect(pasos).toEqual(["passkeys"]);
  });

  it("no paga una comisión más alta que el tope", async () => {
    const { red, pasos } = redDePrueba({ simular: async () => ({ ok: true, comision: 90_000_000, datos: {} }) });
    expect(await pedir(red)).toMatchObject({ estado: 400, cuerpo: { code: "FEE_LIMIT_EXCEEDED" } });
    expect(pasos).not.toContain("enviar");
  });

  it("si se acaba un cupo, frena; si la base no contesta, tampoco paga", async () => {
    const enviados: string[] = [];
    const enviar: Red["enviar"] = async () => (enviados.push("x"), { ok: true, hash: HASH });
    expect(await pedir(redDePrueba({ enviar, permitir: async (c) => c.clave !== "passkeys-total" }).red)).toMatchObject({ estado: 429, cuerpo: { error: expect.stringMatching(/Por hoy se terminó/) } });
    expect((await pedir(redDePrueba({ enviar, permitir: async () => null }).red)).estado).toBe(503);
    expect(enviados).toEqual([]);
  });

  it("tiene un tope de plata por día: reserva la comisión simulada y, si no entra, no envía", async () => {
    const pedidas: number[][] = [];
    const { red, pasos } = redDePrueba({ reservar: async (...r) => (pedidas.push(r), false) });
    expect(await pedir(red)).toMatchObject({ estado: 429, cuerpo: { code: "FEE_LIMIT_EXCEEDED", error: expect.stringMatching(/Por hoy se terminó/) } });
    expect(pedidas).toEqual([[3_800_000, LIMITES_POR_DEFECTO.gastoPorDia]]);
    expect(pasos).not.toContain("enviar");
    const sinBase = redDePrueba({ reservar: async () => null });
    expect((await pedir(sinBase.red)).estado).toBe(503);
    expect(sinBase.pasos).not.toContain("enviar");
    // What another limit stops takes nothing from the day's money.
    const sinCupo = redDePrueba({ permitir: async (c) => c.clave !== "passkeys-total" });
    await pedir(sinCupo.red);
    expect(sinCupo.pasos).not.toContain("reservar");
  });

  it("una moneda que se cruzó con otra se prepara y se manda de nuevo, con su comisión apartada", async () => {
    let veces = 0;
    const { red, pasos } = redDePrueba({ enviar: async () => (pasos.push("enviar"), ++veces < 3 ? { ok: false, error: "no", cruzada: true } : { ok: true, hash: HASH }) });
    expect(await pedir(red)).toEqual({ estado: 200, cuerpo: { success: true, hash: HASH } });
    expect(pasos.filter((p) => p === "enviar")).toHaveLength(3);
    expect(pasos.filter((p) => p === "simular")).toHaveLength(3);
    expect(pasos.filter((p) => p === "reservar")).toHaveLength(3);
  });

  it("deja de mandarla si se cruza siempre, si ya no se puede o si se acabó la plata del día", async () => {
    const siempre = redDePrueba({ enviar: async () => (siempre.pasos.push("enviar"), { ok: false, error: "no", cruzada: true }) });
    expect((await pedir(siempre.red)).cuerpo).toMatchObject({ code: "ONCHAIN_FAILED" });
    expect(siempre.pasos.filter((p) => p === "enviar")).toHaveLength(5);

    let sims = 0;
    const yaNo = redDePrueba({ simular: async () => (++sims === 1 ? { ok: true, comision: 1, datos: {} } : { ok: false, error: "ya la tiene" }), enviar: async () => (yaNo.pasos.push("enviar"), { ok: false, error: "no", cruzada: true }) });
    expect((await pedir(yaNo.red)).estado).toBe(422);
    expect(yaNo.pasos.filter((p) => p === "enviar")).toHaveLength(1);

    let reservas = 0;
    const sinPlata = redDePrueba({ reservar: async () => ++reservas === 1, enviar: async () => (sinPlata.pasos.push("enviar"), { ok: false, error: "no", cruzada: true }) });
    expect((await pedir(sinPlata.red)).estado).toBe(422);
    expect(sinPlata.pasos.filter((p) => p === "enviar")).toHaveLength(1);
  });

  it("un rechazo que no es un cruce no se manda de nuevo", async () => {
    const { red, pasos } = redDePrueba({ enviar: async () => (pasos.push("enviar"), { ok: false, error: "no" }) });
    expect((await pedir(red)).estado).toBe(422);
    expect(pasos.filter((p) => p === "enviar")).toHaveLength(1);
  });

  it("avisa cuando no se sabe si salió, para que nadie pague dos veces", async () => {
    const { red } = redDePrueba({ enviar: async () => ({ ok: false, error: "No la repitas", duda: true }) });
    expect(await pedir(red)).toMatchObject({ estado: 504, cuerpo: { code: "UNCONFIRMED" } });
  });
});

describe("el envío con varias cuentas", () => {
  const con = (...r: Intento[]) => {
    const usados: number[] = [];
    return { usados, intentar: async (i: number) => (usados.push(i), r[usados.length - 1]) };
  };
  const ok = { estado: "PENDING", hash: "cd".repeat(32) };

  it("si una cuenta está ocupada, sigue con la próxima", async () => {
    const p = con({ estado: "TRY_AGAIN_LATER", hash: "" }, { estado: "ERROR", hash: "", error: { result: { type: "txBadSeq" } } }, ok);
    expect(await enviarConPool(3, p.intentar, () => 0.99)).toEqual({ ok: true, hash: ok.hash });
    expect(p.usados).toEqual([2, 0, 1]);
  });

  it("si todas están ocupadas, lo dice", async () => {
    const p = con({ estado: "TRY_AGAIN_LATER", hash: "" }, { estado: "TRY_AGAIN_LATER", hash: "" });
    expect(await enviarConPool(2, p.intentar, () => 0)).toMatchObject({ ok: false, ocupada: true });
  });

  it("ante un rechazo o una duda no prueba de nuevo", async () => {
    const r = con({ estado: "ERROR", hash: "", error: { result: { type: "txInsufficientBalance" } } }, ok);
    expect(await enviarConPool(2, r.intentar, () => 0)).toMatchObject({ ok: false });
    expect(r.usados).toHaveLength(1);
    const d = con({ estado: "SIN_RESPUESTA", hash: "" }, ok);
    expect(await enviarConPool(2, d.intentar, () => 0)).toMatchObject({ ok: false, duda: true });
    expect(d.usados).toHaveLength(1);
  });

  it("reconoce el número usado en la respuesta real de la red", () => {
    // Result of a fee bump whose inner transaction failed with txBAD_SEQ, the way the SDK reads it.
    const interno = new xdr.InnerTransactionResult({ feeCharged: 0n, result: xdr.InnerTransactionResultResult.txBadSeq(), ext: xdr.InnerTransactionResultExt.v0() });
    const r = new xdr.TransactionResult({
      feeCharged: 0n,
      result: xdr.TransactionResultResult.txFeeBumpInnerFailed(new xdr.InnerTransactionResultPair({ transactionHash: new xdr.Hash(Buffer.alloc(32)), result: interno })),
      ext: xdr.TransactionResultExt.v0(),
    });
    expect(numeroUsado(xdr.TransactionResult.fromXDR(r.toXDR("base64"), "base64"))).toBe(true);
    expect(numeroUsado(undefined)).toBe(false);
  });

  /** A clock that moves only when the function waits. */
  const reloj = () => {
    let t = 0;
    return { ahora: () => t, dormir: async (ms: number) => void (t += ms) };
  };

  it("con OpenZeppelin Channels manda el mismo pedido y lee su respuesta", async () => {
    let visto: { url: string; cuerpo: unknown; clave: string | null } | null = null;
    const contesta = (estado: number, cuerpo: unknown) =>
      (async (url: string, o: RequestInit) => {
        visto = { url, cuerpo: JSON.parse(String(o.body)), clave: new Headers(o.headers).get("Authorization") };
        return new Response(JSON.stringify(cuerpo), { status: estado });
      }) as unknown as typeof fetch;
    expect(await enviarPorChannels("https://x.test/testnet", "k", "F", ["A"], { pedir: contesta(200, { success: true, data: { hash: ok.hash } }) })).toEqual({ ok: true, hash: ok.hash });
    expect(visto).toEqual({ url: "https://x.test/testnet/", cuerpo: { params: { func: "F", auth: ["A"] } }, clave: "Bearer k" });
    expect(await enviarPorChannels("https://x.test", "k", "F", [], { pedir: contesta(503, { success: false, data: { code: "POOL_CAPACITY" } }), ...reloj() })).toMatchObject({ ocupada: true });
    expect(await enviarPorChannels("https://x.test", "k", "F", [], { pedir: contesta(502, "nada") })).toMatchObject({ duda: true });
  });

  const contestaEnOrden = (...codigos: (string | undefined | true)[]) => {
    const v = { veces: 0, pedir: null as unknown as typeof fetch };
    v.pedir = (async () => {
      const c = codigos[Math.min(v.veces++, codigos.length - 1)];
      return new Response(JSON.stringify(c === true ? { success: true, data: { hash: ok.hash } } : { success: false, data: { code: c } }));
    }) as unknown as typeof fetch;
    return v;
  };

  it("con el relayer propio usa la dirección tal cual y dice en nombre de quién gasta", async () => {
    let visto: [string, string | null] | null = null;
    const propio = "https://r.test/api/v1/plugins/channels/call";
    const pedir = (async (u: string, o: RequestInit) => ((visto = [u, new Headers(o.headers).get("x-api-key")]), new Response("{}"))) as unknown as typeof fetch;
    await enviarPorChannels(propio, "k", "F", [], { pedir });
    expect(visto).toEqual([propio, "umbral-web"]);
  });

  it("si no se sabe si la acción salió, es una duda y no se manda de nuevo", async () => {
    for (const codigo of ["WAIT_TIMEOUT", "PLUGIN_ERROR", undefined]) {
      const r = contestaEnOrden(codigo);
      expect(await enviarPorChannels("https://x.test", "k", "F", [], { reintentar: true, pedir: r.pedir, ...reloj() })).toMatchObject({ duda: true });
      expect(r.veces).toBe(1);
    }
  });

  it("si otra moneda está saliendo, espera su turno", async () => {
    const r = contestaEnOrden("POOL_CAPACITY", "POOL_CAPACITY", "POOL_CAPACITY", "POOL_CAPACITY", true);
    expect(await enviarPorChannels("https://x.test", "k", "F", [], { pedir: r.pedir, ...reloj() })).toEqual({ ok: true, hash: ok.hash });
    expect(r.veces).toBe(5);
  });

  it("una moneda que se cruzó con otra se manda de nuevo, dos veces como máximo, y una huella nunca", async () => {
    const una = contestaEnOrden("ONCHAIN_FAILED", true), siempre = contestaEnOrden("ONCHAIN_FAILED"), huella = contestaEnOrden("ONCHAIN_FAILED", true);
    expect(await enviarPorChannels("https://x.test", "k", "F", [], { reintentar: true, pedir: una.pedir, ...reloj() })).toEqual({ ok: true, hash: ok.hash });
    expect(await enviarPorChannels("https://x.test", "k", "F", [], { reintentar: true, pedir: siempre.pedir, ...reloj() })).toMatchObject({ ok: false });
    expect(siempre.veces).toBe(3);
    expect(await enviarPorChannels("https://x.test", "k", "F", [], { pedir: huella.pedir, ...reloj() })).toMatchObject({ ok: false });
    expect(huella.veces).toBe(1);
  });
});
