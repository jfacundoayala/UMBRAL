// Reads what the web sends the relayer (function and authorizations, in base64 XDR) and turns it into a
// `Pedido` the rules can check. The SDK comes in as a parameter: the server loads it from npm and the tests
// from the app, so this file runs the same in both.
import type { Autorizacion, Creacion, Llamada, Pedido } from "./reglas.ts";

// deno-lint-ignore no-explicit-any
type Xdr = any;
/** The pieces of stellar-sdk that are used here. */
export type Sdk = {
  xdr: { HostFunction: { fromXDR(b64: string, formato: "base64"): Xdr }; SorobanAuthorizationEntry: { fromXDR(b64: string, formato: "base64"): Xdr } };
  Address: { fromScAddress(a: Xdr): { toString(): string } };
  scValToNative(v: Xdr): unknown;
};

/** The most authorizations a visit action needs is one; the margin is for accounts with more than one signer. */
const AUTORIZACIONES_MAX = 3;
/** Deepest chain of calls that is read: a stamp calls the currency and nothing else. */
const NIVELES_MAX = 4;

const aHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");

/** Throws if the text is not valid XDR: the server answers "mal armado". */
export function leerPedido(sdk: Sdk, func: string, auth: string[]): Pedido {
  if (auth.length > AUTORIZACIONES_MAX) return { tipo: "otro" };
  const direccion = (a: Xdr) => sdk.Address.fromScAddress(a).toString();

  function llamada(inv: Xdr, nivel: number): Llamada {
    const f = inv.function;
    // Creating a contract inside an authorization is not a visit action, and neither is a chain that is too deep:
    // both are left with no contract, and the rules reject them.
    if (f.type !== "sorobanAuthorizedFunctionTypeContractFn" || nivel > NIVELES_MAX) return { contrato: "", funcion: "no_permitida", args: [], adentro: [] };
    const c = f.contractFn;
    return {
      contrato: direccion(c.contractAddress),
      funcion: String(c.functionName),
      args: c.args.map((a: Xdr) => sdk.scValToNative(a)),
      adentro: inv.subInvocations.map((i: Xdr) => llamada(i, nivel + 1)),
    };
  }
  const codigoDe = (e: Xdr): string => (e.type === "contractExecutableWasm" ? aHex(e.wasmHash.toXDR()) : "");
  function raizDe(inv: Xdr): Llamada | Creacion {
    const f = inv.function;
    if (f.type !== "sorobanAuthorizedFunctionTypeCreateContractV2HostFn") return llamada(inv, 1);
    return { codigo: codigoDe(f.createContractV2HostFn.executable), adentro: inv.subInvocations.map((i: Xdr) => llamada(i, 2)) };
  }
  function autorizacion(b64: string): Autorizacion {
    const a = sdk.xdr.SorobanAuthorizationEntry.fromXDR(b64, "base64");
    const cred = a.credentials;
    const raiz = raizDe(a.rootInvocation);
    // Every variant with an address (V2 and the one with delegated signatures included) counts as "from the person".
    if (cred.type === "sorobanCredentialsAddress") return { tipo: "direccion", direccion: direccion(cred.address.address), raiz };
    if (cred.type === "sorobanCredentialsAddressV2") return { tipo: "direccion", direccion: direccion(cred.addressV2.address), raiz };
    if (cred.type === "sorobanCredentialsAddressWithDelegates") return { tipo: "direccion", direccion: direccion(cred.addressWithDelegates.addressCredentials.address), raiz };
    return { tipo: "cuenta_que_envia", raiz };
  }

  const f = sdk.xdr.HostFunction.fromXDR(func, "base64");
  const firmas = auth.map(autorizacion);
  if (f.type === "hostFunctionTypeCreateContractV2") return { tipo: "crear_cuenta", codigo: codigoDe(f.createContractV2.executable), auth: firmas };
  if (f.type !== "hostFunctionTypeInvokeContract") return { tipo: "otro" };
  const ic = f.invokeContract;
  return {
    tipo: "llamar",
    llamada: { contrato: direccion(ic.contractAddress), funcion: String(ic.functionName), args: ic.args.map((a: Xdr) => sdk.scValToNative(a)), adentro: [] },
    auth: firmas,
  };
}
