// PROTOTIPO: reglas del relayer que paga las comisiones de las cuentas con passkey
// (supabase/functions/relayer-passkeys/reglas.ts). Los pedidos se arman con el SDK, igual que la web,
// y se leen del XDR como los recibiría el servidor.
import { describe, expect, it } from "vitest";
import { Address, Keypair, nativeToScVal, scValToNative, xdr } from "@stellar/stellar-sdk";
import { revisarCupo, revisarPedido, type Autorizacion, type Limites, type Llamada, type Pedido, type Uso } from "../../../supabase/functions/relayer-passkeys/reglas.ts";

const UMBRAL = "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
const SELLOS = "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";
const USDC = "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA";
const OTRO = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";
// Una cuenta con passkey es un contrato (C...). Para la prueba alcanza cualquier dirección C válida.
const VISITANTE = Address.contract(Buffer.alloc(32, 7)).toString();
const OTRA = Address.contract(Buffer.alloc(32, 9)).toString();
// Fábrica de cuentas de ejemplo (la real sale del modelo elegido en docs/passkeys-modelo.md).
const FABRICA = Address.contract(Buffer.alloc(32, 5)).toString();
const REGLAS = { acciones: { [UMBRAL]: ["comentar", "comentar_con_monto"] }, monedas: [USDC], fabrica: { contrato: FABRICA, funcion: "crear" } };

// ---- Cómo leería el servidor el XDR (referencia para la función real) ----
function leerLlamada(inv: xdr.SorobanAuthorizedInvocation): Llamada {
  const f = inv.function;
  // Crear un contrato desde una autorización no es una acción de la visita: queda como "crear_contrato".
  if (f.type !== "sorobanAuthorizedFunctionTypeContractFn") return { contrato: "", funcion: "crear_contrato", args: [], adentro: [] };
  const c = f.contractFn;
  return {
    contrato: Address.fromScAddress(c.contractAddress).toString(),
    funcion: String(c.functionName),
    args: c.args.map((a) => scValToNative(a)),
    adentro: inv.subInvocations.map(leerLlamada),
  };
}
function leerAuth(a: xdr.SorobanAuthorizationEntry): Autorizacion {
  const cred = a.credentials;
  const raiz = leerLlamada(a.rootInvocation);
  // Todas las variantes con dirección (también la V2 y la que trae firmas delegadas) cuentan como "de la persona".
  if (cred.type === "sorobanCredentialsAddress") return { tipo: "direccion", direccion: Address.fromScAddress(cred.address.address).toString(), raiz };
  if (cred.type === "sorobanCredentialsAddressV2") return { tipo: "direccion", direccion: Address.fromScAddress(cred.addressV2.address).toString(), raiz };
  if (cred.type === "sorobanCredentialsAddressWithDelegates") return { tipo: "direccion", direccion: Address.fromScAddress(cred.addressWithDelegates.addressCredentials.address).toString(), raiz };
  return { tipo: "cuenta_que_envia", raiz };
}
function leerPedido(funcB64: string, authB64: string[]): Pedido {
  const f = xdr.HostFunction.fromXDR(funcB64, "base64");
  const auth = authB64.map((a) => leerAuth(xdr.SorobanAuthorizationEntry.fromXDR(a, "base64")));
  if (f.type !== "hostFunctionTypeInvokeContract") return { tipo: "otro" };
  const ic = f.invokeContract;
  const contrato = Address.fromScAddress(ic.contractAddress).toString();
  const funcion = String(ic.functionName);
  if (contrato === REGLAS.fabrica.contrato) return { tipo: "crear_cuenta", fabrica: contrato, funcion, auth };
  return { tipo: "llamar", llamada: { contrato, funcion, args: ic.args.map((a) => scValToNative(a)), adentro: [] }, auth };
}

// ---- Armado de pedidos como los haría la web ----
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
function pedidoHuella({ autor = VISITANTE, firma = VISITANTE, monto = 50_000_000n, funcion = "comentar_con_monto", contrato = UMBRAL, adentro = [pagoUsdc(VISITANTE, 50_000_000n)], deLaCuentaQueEnvia = false } = {}) {
  const func = xdr.HostFunction.hostFunctionTypeInvokeContract(
    new xdr.InvokeContractArgs({ contractAddress: new Address(contrato).toScAddress(), functionName: funcion, args: huella(autor, monto) }),
  ).toXDR("base64");
  return leerPedido(func, [authDe(firma, invocacion(contrato, funcion, huella(autor, monto), adentro), deLaCuentaQueEnvia)]);
}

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
    expect(revisarPedido(pedidoHuella({ firma: OTRA }), REGLAS)).toMatch(/quien deja la huella/);
  });

  it("no paga si la firma autoriza algo más que el pago en USDC", () => {
    const robo = invocacion(OTRO, "transfer", [new Address(VISITANTE).toScVal(), new Address(OTRA).toScVal(), nativeToScVal(1n, { type: "i128" })]);
    expect(revisarPedido(pedidoHuella({ adentro: [robo] }), REGLAS)).toMatch(/algo más que el pago/);
  });

  it("solo crea cuentas con la fábrica aprobada", () => {
    const crear = (fabrica: string) =>
      leerPedido(
        xdr.HostFunction.hostFunctionTypeInvokeContract(new xdr.InvokeContractArgs({ contractAddress: new Address(fabrica).toScAddress(), functionName: "crear", args: [] })).toXDR("base64"),
        [authDe(Keypair.random().publicKey(), invocacion(fabrica, "crear", []))],
      );
    expect(revisarPedido(crear(FABRICA), REGLAS)).toBeNull();
    expect(revisarPedido(crear(UMBRAL), REGLAS)).toMatch(/Solo se pagan acciones de UMBRAL/);
  });

  it("no paga un pedido sin firma", () => {
    const func = xdr.HostFunction.hostFunctionTypeInvokeContract(
      new xdr.InvokeContractArgs({ contractAddress: new Address(UMBRAL).toScAddress(), functionName: "comentar_con_monto", args: huella(VISITANTE, 50_000_000n) }),
    ).toXDR("base64");
    expect(revisarPedido(leerPedido(func, []), REGLAS)).toMatch(/Falta la firma/);
  });
});

describe("cupos y freno general", () => {
  const LIM: Limites = { pausado: false, porIpMinuto: 20, porCuentaDia: 30, cuentasPorIpDia: 5, presupuestoDia: 500 * 10_000_000, comisionMax: 20_000_000 };
  const USO: Uso = { pedidosIpMinuto: 0, pedidosCuentaDia: 0, cuentasCreadasIpDia: 0, gastadoHoy: 0 };
  const p = pedidoHuella();

  it("con cupo, paga", () => {
    expect(revisarCupo(p, USO, LIM, 3_800_000)).toBeNull();
  });
  it("el freno general corta todo", () => {
    expect(revisarCupo(p, USO, { ...LIM, pausado: true }, 3_800_000)).toMatch(/no está pagando/);
  });
  it("al llegar al gasto del día, frena", () => {
    expect(revisarCupo(p, { ...USO, gastadoHoy: LIM.presupuestoDia - 1 }, LIM, 3_800_000)).toMatch(/Por hoy se terminó/);
  });
  it("frena por conexión, por cuenta y por cuentas creadas", () => {
    expect(revisarCupo(p, { ...USO, pedidosIpMinuto: 20 }, LIM, 1)).toMatch(/Esperá un minuto/);
    expect(revisarCupo(p, { ...USO, pedidosCuentaDia: 30 }, LIM, 1)).toMatch(/por día/);
    const crear: Pedido = { tipo: "crear_cuenta", fabrica: FABRICA, funcion: "crear", auth: [] };
    expect(revisarCupo(crear, { ...USO, cuentasCreadasIpDia: 5 }, LIM, 1)).toMatch(/muchas cuentas/);
  });
  it("el tope es sobre la comisión, no sobre el monto de la huella", () => {
    const grande = pedidoHuella({ monto: 1_000_000_000n, adentro: [pagoUsdc(VISITANTE, 1_000_000_000n)] });
    expect(revisarCupo(grande, USO, LIM, 3_800_000)).toBeNull();
    expect(revisarCupo(grande, USO, LIM, LIM.comisionMax + 1)).toMatch(/comisión es más alta/);
  });
});
