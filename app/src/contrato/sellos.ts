// @ts-nocheck
// Generado desde el contrato de sellos con: stellar contract bindings typescript. No editar a mano.
import { Buffer } from "buffer";
import { Address } from "@stellar/stellar-sdk";
import { AssembledTransaction, Client as ContractClient, Spec as ContractSpec } from "@stellar/stellar-sdk/contract";
import type { ClientOptions as ContractClientOptions, MethodOptions, Result } from "@stellar/stellar-sdk/contract";
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Timepoint,
  Duration,
} from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";

if (typeof window !== "undefined") {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}





export const Errors = {
  /**
   * Esa cuenta ya tiene el sello de ese encuentro.
   */
  1: {message:"YaTieneSello"},
  /**
   * Ese sello no existe.
   */
  2: {message:"NoExiste"},
  /**
   * Los sellos no se transfieren.
   */
  3: {message:"NoSeTransfiere"},
  /**
   * UMBRAL no habilitó esa sala como encuentro.
   */
  4: {message:"EncuentroNoHabilitado"},
  /**
   * La sala no existe en el contrato de UMBRAL.
   */
  5: {message:"SalaNoExiste"},
  /**
   * La sala no registró a esa persona.
   */
  6: {message:"NoRegistrada"},
  /**
   * El nombre del encuentro está vacío o es muy largo.
   */
  7: {message:"NombreInvalido"},
  /**
   * El encuentro ya entregó sellos: no se le puede cambiar el nombre ni el tema.
   */
  8: {message:"YaEntregoSellos"},
  /**
   * El encuentro no está en fecha (todavía no empezó o ya terminó).
   */
  9: {message:"FueraDeFecha"},
  /**
   * Las fechas no sirven: termina antes de empezar o dura más de un año.
   */
  10: {message:"FechasInvalidas"},
  /**
   * No hay ninguna propuesta de ese tipo pendiente.
   */
  11: {message:"NoHayPropuesta"},
  /**
   * Todavía no pasó el plazo de aviso de esa propuesta.
   */
  12: {message:"PlazoNoCumplido"},
  /**
   * La propuesta venció sin aplicarse: hay que volver a proponerla.
   */
  13: {message:"PropuestaVencida"},
  /**
   * La dirección base de los enlaces está vacía o es muy larga.
   */
  14: {message:"UriInvalida"}
}


export interface Sello {
  cuenta: string;
  momento: u64;
  museo: string;
  sala: Buffer;
}


/**
 * Un encuentro habilitado: su nombre, el tema de la moneda (por ejemplo
 * "escultura", "camara", "radio") y entre qué fechas da sellos (segundos desde 1970).
 */
export interface Encuentro {
  desde: u64;
  hasta: u64;
  nombre: string;
  tema: string;
}




/**
 * Un cambio propuesto y desde cuándo se puede aplicar.
 */
export interface PropuestaAdmin {
  aplicable_desde: u64;
  nuevo: string;
}



export interface PropuestaCodigo {
  aplicable_desde: u64;
  wasm_hash: Buffer;
}






export interface Client {
  /**
   * Construct and simulate a name transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  name: (options?: MethodOptions) => Promise<AssembledTransaction<string>>

  /**
   * Construct and simulate a admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  admin: (options?: MethodOptions) => Promise<AssembledTransaction<string>>

  /**
   * Construct and simulate a sello transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  sello: ({id}: {id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<Sello>>>

  /**
   * Construct and simulate a total transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  total: (options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a emitir transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * El museo de la sala emite el sello de quien llegó y la sala registró,
   * mientras el encuentro está en fecha. Uno por cuenta y por encuentro.
   */
  emitir: ({sala, cuenta}: {sala: Buffer, cuenta: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u32>>>

  /**
   * Construct and simulate a symbol transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  symbol: (options?: MethodOptions) => Promise<AssembledTransaction<string>>

  /**
   * Construct and simulate a umbral transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  umbral: (options?: MethodOptions) => Promise<AssembledTransaction<string>>

  /**
   * Construct and simulate a approve transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Nadie puede autorizar a otro a mover un sello.
   */
  approve: ({approver, approved, token_id, live_until_ledger}: {approver: string, approved: string, token_id: u32, live_until_ledger: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a balance transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  balance: ({owner}: {owner: string}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a renovar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Cualquiera puede extender la vida de un sello y de los datos que lo acompañan, para que no se archive.
   */
  renovar: ({id}: {id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a owner_of transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  owner_of: ({token_id}: {token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<string>>>

  /**
   * Construct and simulate a sello_en transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * El sello de una cuenta en un encuentro, si lo tiene.
   */
  sello_en: ({sala, cuenta}: {sala: Buffer, cuenta: string}, options?: MethodOptions) => Promise<AssembledTransaction<Option<u32>>>

  /**
   * Construct and simulate a transfer transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Los sellos no se transfieren: prueban que esa persona estuvo ahí.
   */
  transfer: ({from, to, token_id}: {from: string, to: string, token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a uri_base transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  uri_base: (options?: MethodOptions) => Promise<AssembledTransaction<Buffer>>

  /**
   * Construct and simulate a encuentro transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * El encuentro, si UMBRAL lo habilitó.
   */
  encuentro: ({sala}: {sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Encuentro>>>

  /**
   * Construct and simulate a habilitar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * UMBRAL habilita una sala como encuentro, con su nombre, el tema de su
   * moneda y las fechas en que da sellos. Solo con la firma del
   * administrador. Mientras no entregó ningún sello se puede corregir;
   * después solo se pueden cambiar las fechas.
   */
  habilitar: ({sala, nombre, tema, desde, hasta}: {sala: Buffer, nombre: string, tema: string, desde: u64, hasta: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a sellos_de transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Los sellos de una cuenta, en el orden en que los recibió.
   */
  sellos_de: ({cuenta}: {cuenta: string}, options?: MethodOptions) => Promise<AssembledTransaction<Array<u32>>>

  /**
   * Construct and simulate a token_uri transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Enlace a los datos del sello (nombre, descripción e imagen, en JSON).
   */
  token_uri: ({token_id}: {token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<string>>>

  /**
   * Construct and simulate a asistentes transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Cuántas personas recibieron el sello de ese encuentro.
   */
  asistentes: ({sala}: {sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a encuentros transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Los encuentros habilitados, en orden, desde la posición `desde` (empieza en 0).
   * Devuelve hasta `cuantos` (como máximo 100 por página).
   */
  encuentros: ({desde, cuantos}: {desde: u32, cuantos: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Array<Buffer>>>

  /**
   * Construct and simulate a get_approved transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_approved: ({token_id}: {token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Option<string>>>

  /**
   * Construct and simulate a aplicar_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Aplica el administrador propuesto. Firman el actual y el nuevo.
   */
  aplicar_admin: (options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a transfer_from transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  transfer_from: ({spender, from, to, token_id}: {spender: string, from: string, to: string, token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a fijar_uri_base transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Cambia la dirección base de los enlaces (por ejemplo, al pasar a un dominio propio).
   * No mueve nada de valor: no espera plazo.
   */
  fijar_uri_base: ({uri_base}: {uri_base: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a proponer_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Propone un administrador nuevo. Se aplica pasado el plazo de aviso del contrato de UMBRAL.
   */
  proponer_admin: ({nuevo}: {nuevo: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

  /**
   * Construct and simulate a approve_for_all transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  approve_for_all: ({owner, operator, live_until_ledger}: {owner: string, operator: string, live_until_ledger: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a propuesta_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * La propuesta de administrador pendiente, si hay.
   */
  propuesta_admin: (options?: MethodOptions) => Promise<AssembledTransaction<Option<PropuestaAdmin>>>

  /**
   * Construct and simulate a propuesta_codigo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * La propuesta de código pendiente, si hay.
   */
  propuesta_codigo: (options?: MethodOptions) => Promise<AssembledTransaction<Option<PropuestaCodigo>>>

  /**
   * Construct and simulate a sellos_de_pagina transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Una página de los sellos de una cuenta, desde la posición `desde`
   * (empieza en 0). Devuelve hasta `cuantos` (como máximo 100).
   */
  sellos_de_pagina: ({cuenta, desde, cuantos}: {cuenta: string, desde: u32, cuantos: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Array<u32>>>

  /**
   * Construct and simulate a cancelar_propuestas transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Descarta las propuestas pendientes (de administrador y de código).
   */
  cancelar_propuestas: (options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a cantidad_encuentros transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Cuántos encuentros hay habilitados.
   */
  cantidad_encuentros: (options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a is_approved_for_all transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  is_approved_for_all: ({owner, operator}: {owner: string, operator: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a aplicar_actualizacion transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Aplica el código propuesto, pasado el plazo de aviso.
   */
  aplicar_actualizacion: (options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a proponer_actualizacion transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Propone reemplazar el código por uno ya subido a la red.
   */
  proponer_actualizacion: ({wasm_hash}: {wasm_hash: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
        /** Constructor/Initialization Args for the contract's `__constructor` method */
        {umbral, admin, uri_base}: {umbral: string, admin: string, uri_base: Buffer},
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy({umbral, admin, uri_base}, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAABQAAAFZFbCBhdmlzbyBlc3TDoW5kYXIgZGUgU0VQLTUwIGN1YW5kbyBzZSBlbWl0ZSB1biBzZWxsbzogYFsibWludCIsIHRvXWAsIGNvbiBlbCBuw7ptZXJvLgAAAAAAAAAAAARNaW50AAAAAQAAAARtaW50AAAAAgAAAAAAAAACdG8AAAAAABMAAAABAAAAAAAAAAh0b2tlbl9pZAAAAAQAAAAAAAAAAA==",
        "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAADgAAAC5Fc2EgY3VlbnRhIHlhIHRpZW5lIGVsIHNlbGxvIGRlIGVzZSBlbmN1ZW50cm8uAAAAAAAMWWFUaWVuZVNlbGxvAAAAAQAAABRFc2Ugc2VsbG8gbm8gZXhpc3RlLgAAAAhOb0V4aXN0ZQAAAAIAAAAdTG9zIHNlbGxvcyBubyBzZSB0cmFuc2ZpZXJlbi4AAAAAAAAOTm9TZVRyYW5zZmllcmUAAAAAAAMAAAAsVU1CUkFMIG5vIGhhYmlsaXTDsyBlc2Egc2FsYSBjb21vIGVuY3VlbnRyby4AAAAVRW5jdWVudHJvTm9IYWJpbGl0YWRvAAAAAAAABAAAACtMYSBzYWxhIG5vIGV4aXN0ZSBlbiBlbCBjb250cmF0byBkZSBVTUJSQUwuAAAAAAxTYWxhTm9FeGlzdGUAAAAFAAAAI0xhIHNhbGEgbm8gcmVnaXN0csOzIGEgZXNhIHBlcnNvbmEuAAAAAAxOb1JlZ2lzdHJhZGEAAAAGAAAANEVsIG5vbWJyZSBkZWwgZW5jdWVudHJvIGVzdMOhIHZhY8OtbyBvIGVzIG11eSBsYXJnby4AAAAOTm9tYnJlSW52YWxpZG8AAAAAAAcAAABNRWwgZW5jdWVudHJvIHlhIGVudHJlZ8OzIHNlbGxvczogbm8gc2UgbGUgcHVlZGUgY2FtYmlhciBlbCBub21icmUgbmkgZWwgdGVtYS4AAAAAAAAPWWFFbnRyZWdvU2VsbG9zAAAAAAgAAABDRWwgZW5jdWVudHJvIG5vIGVzdMOhIGVuIGZlY2hhICh0b2RhdsOtYSBubyBlbXBlesOzIG8geWEgdGVybWluw7MpLgAAAAAMRnVlcmFEZUZlY2hhAAAACQAAAEZMYXMgZmVjaGFzIG5vIHNpcnZlbjogdGVybWluYSBhbnRlcyBkZSBlbXBlemFyIG8gZHVyYSBtw6FzIGRlIHVuIGHDsW8uAAAAAAAPRmVjaGFzSW52YWxpZGFzAAAAAAoAAAAvTm8gaGF5IG5pbmd1bmEgcHJvcHVlc3RhIGRlIGVzZSB0aXBvIHBlbmRpZW50ZS4AAAAADk5vSGF5UHJvcHVlc3RhAAAAAAALAAAANVRvZGF2w61hIG5vIHBhc8OzIGVsIHBsYXpvIGRlIGF2aXNvIGRlIGVzYSBwcm9wdWVzdGEuAAAAAAAAD1BsYXpvTm9DdW1wbGlkbwAAAAAMAAAAQExhIHByb3B1ZXN0YSB2ZW5jacOzIHNpbiBhcGxpY2Fyc2U6IGhheSBxdWUgdm9sdmVyIGEgcHJvcG9uZXJsYS4AAAAQUHJvcHVlc3RhVmVuY2lkYQAAAA0AAAA+TGEgZGlyZWNjacOzbiBiYXNlIGRlIGxvcyBlbmxhY2VzIGVzdMOhIHZhY8OtYSBvIGVzIG11eSBsYXJnYS4AAAAAAAtVcmlJbnZhbGlkYQAAAAAO",
        "AAAAAQAAAAAAAAAAAAAABVNlbGxvAAAAAAAABAAAAAAAAAAGY3VlbnRhAAAAAAATAAAAAAAAAAdtb21lbnRvAAAAAAYAAAAAAAAABW11c2VvAAAAAAAAEwAAAAAAAAAEc2FsYQAAA+4AAAAg",
        "AAAAAQAAAJpVbiBlbmN1ZW50cm8gaGFiaWxpdGFkbzogc3Ugbm9tYnJlLCBlbCB0ZW1hIGRlIGxhIG1vbmVkYSAocG9yIGVqZW1wbG8KImVzY3VsdHVyYSIsICJjYW1hcmEiLCAicmFkaW8iKSB5IGVudHJlIHF1w6kgZmVjaGFzIGRhIHNlbGxvcyAoc2VndW5kb3MgZGVzZGUgMTk3MCkuAAAAAAAAAAAACUVuY3VlbnRybwAAAAAAAAQAAAAAAAAABWRlc2RlAAAAAAAABgAAAAAAAAAFaGFzdGEAAAAAAAAGAAAAAAAAAAZub21icmUAAAAAABAAAAAAAAAABHRlbWEAAAAR",
        "AAAABQAAAAAAAAAAAAAADFNlbGxvRW1pdGlkbwAAAAEAAAANc2VsbG9fZW1pdGlkbwAAAAAAAAMAAAAAAAAABmN1ZW50YQAAAAAAEwAAAAEAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAEAAAAAAAAAAmlkAAAAAAAEAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAADUFkbWluQ2FtYmlhZG8AAAAAAAABAAAADmFkbWluX2NhbWJpYWRvAAAAAAABAAAAAAAAAAVudWV2bwAAAAAAABMAAAAAAAAAAg==",
        "AAAAAQAAADVVbiBjYW1iaW8gcHJvcHVlc3RvIHkgZGVzZGUgY3XDoW5kbyBzZSBwdWVkZSBhcGxpY2FyLgAAAAAAAAAAAAAOUHJvcHVlc3RhQWRtaW4AAAAAAAIAAAAAAAAAD2FwbGljYWJsZV9kZXNkZQAAAAAGAAAAAAAAAAVudWV2bwAAAAAAABM=",
        "AAAABQAAAAAAAAAAAAAADkFkbWluUHJvcHVlc3RvAAAAAAABAAAAD2FkbWluX3Byb3B1ZXN0bwAAAAACAAAAAAAAAAVudWV2bwAAAAAAABMAAAAAAAAAAAAAAA9hcGxpY2FibGVfZGVzZGUAAAAABgAAAAAAAAAC",
        "AAAAAQAAAAAAAAAAAAAAD1Byb3B1ZXN0YUNvZGlnbwAAAAACAAAAAAAAAA9hcGxpY2FibGVfZGVzZGUAAAAABgAAAAAAAAAJd2FzbV9oYXNoAAAAAAAD7gAAACA=",
        "AAAABQAAAAAAAAAAAAAAD0NvZGlnb1Byb3B1ZXN0bwAAAAABAAAAEGNvZGlnb19wcm9wdWVzdG8AAAACAAAAAAAAAAl3YXNtX2hhc2gAAAAAAAPuAAAAIAAAAAAAAAAAAAAAD2FwbGljYWJsZV9kZXNkZQAAAAAGAAAAAAAAAAI=",
        "AAAABQAAADhDYW1iacOzIGxhIGRpcmVjY2nDs24gYmFzZSBkZSBsb3MgZW5sYWNlcyBkZSBsb3Mgc2VsbG9zLgAAAAAAAAAPVXJpQmFzZUNhbWJpYWRhAAAAAAEAAAARdXJpX2Jhc2VfY2FtYmlhZGEAAAAAAAABAAAAAAAAAAh1cmlfYmFzZQAAAA4AAAAAAAAAAg==",
        "AAAABQAAAAAAAAAAAAAAEUNvZGlnb0FjdHVhbGl6YWRvAAAAAAAAAQAAABJjb2RpZ29fYWN0dWFsaXphZG8AAAAAAAEAAAAAAAAACXdhc21faGFzaAAAAAAAA+4AAAAgAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAAE0VuY3VlbnRyb0hhYmlsaXRhZG8AAAAAAQAAABRlbmN1ZW50cm9faGFiaWxpdGFkbwAAAAUAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAEAAAAAAAAABm5vbWJyZQAAAAAAEAAAAAAAAAAAAAAABHRlbWEAAAARAAAAAAAAAAAAAAAFZGVzZGUAAAAAAAAGAAAAAAAAAAAAAAAFaGFzdGEAAAAAAAAGAAAAAAAAAAI=",
        "AAAABQAAAElTZSBkZXNjYXJ0YXJvbiBsYXMgcHJvcHVlc3RhcyBwZW5kaWVudGVzIChkZSBhZG1pbmlzdHJhZG9yIHkgZGUgY8OzZGlnbykuAAAAAAAAAAAAABRQcm9wdWVzdGFzQ2FuY2VsYWRhcwAAAAEAAAAVcHJvcHVlc3Rhc19jYW5jZWxhZGFzAAAAAAAAAAAAAAI=",
        "AAAAAAAAAAAAAAAEbmFtZQAAAAAAAAABAAAAEA==",
        "AAAAAAAAAAAAAAAFYWRtaW4AAAAAAAAAAAAAAQAAABM=",
        "AAAAAAAAAAAAAAAFc2VsbG8AAAAAAAABAAAAAAAAAAJpZAAAAAAABAAAAAEAAAPpAAAH0AAAAAVTZWxsbwAAAAAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAAAAAAAFdG90YWwAAAAAAAAAAAAAAQAAAAQ=",
        "AAAAAAAAAI1FbCBtdXNlbyBkZSBsYSBzYWxhIGVtaXRlIGVsIHNlbGxvIGRlIHF1aWVuIGxsZWfDsyB5IGxhIHNhbGEgcmVnaXN0csOzLAptaWVudHJhcyBlbCBlbmN1ZW50cm8gZXN0w6EgZW4gZmVjaGEuIFVubyBwb3IgY3VlbnRhIHkgcG9yIGVuY3VlbnRyby4AAAAAAAAGZW1pdGlyAAAAAAACAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAABmN1ZW50YQAAAAAAEwAAAAEAAAPpAAAABAAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAAAAAAAGc3ltYm9sAAAAAAAAAAAAAQAAABA=",
        "AAAAAAAAAAAAAAAGdW1icmFsAAAAAAAAAAAAAQAAABM=",
        "AAAAAAAAAC5OYWRpZSBwdWVkZSBhdXRvcml6YXIgYSBvdHJvIGEgbW92ZXIgdW4gc2VsbG8uAAAAAAAHYXBwcm92ZQAAAAAEAAAAAAAAAAhhcHByb3ZlcgAAABMAAAAAAAAACGFwcHJvdmVkAAAAEwAAAAAAAAAIdG9rZW5faWQAAAAEAAAAAAAAABFsaXZlX3VudGlsX2xlZGdlcgAAAAAAAAQAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAAAAAAAHYmFsYW5jZQAAAAABAAAAAAAAAAVvd25lcgAAAAAAABMAAAABAAAABA==",
        "AAAAAAAAAGdDdWFscXVpZXJhIHB1ZWRlIGV4dGVuZGVyIGxhIHZpZGEgZGUgdW4gc2VsbG8geSBkZSBsb3MgZGF0b3MgcXVlIGxvIGFjb21wYcOxYW4sIHBhcmEgcXVlIG5vIHNlIGFyY2hpdmUuAAAAAAdyZW5vdmFyAAAAAAEAAAAAAAAAAmlkAAAAAAAEAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAIb3duZXJfb2YAAAABAAAAAAAAAAh0b2tlbl9pZAAAAAQAAAABAAAD6QAAABMAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAADRFbCBzZWxsbyBkZSB1bmEgY3VlbnRhIGVuIHVuIGVuY3VlbnRybywgc2kgbG8gdGllbmUuAAAACHNlbGxvX2VuAAAAAgAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAAAAAAZjdWVudGEAAAAAABMAAAABAAAD6AAAAAQ=",
        "AAAAAAAAAEJMb3Mgc2VsbG9zIG5vIHNlIHRyYW5zZmllcmVuOiBwcnVlYmFuIHF1ZSBlc2EgcGVyc29uYSBlc3R1dm8gYWjDrS4AAAAAAAh0cmFuc2ZlcgAAAAMAAAAAAAAABGZyb20AAAATAAAAAAAAAAJ0bwAAAAAAEwAAAAAAAAAIdG9rZW5faWQAAAAEAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAIdXJpX2Jhc2UAAAAAAAAAAQAAAA4=",
        "AAAAAAAAACVFbCBlbmN1ZW50cm8sIHNpIFVNQlJBTCBsbyBoYWJpbGl0w7MuAAAAAAAACWVuY3VlbnRybwAAAAAAAAEAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAEAAAPoAAAH0AAAAAlFbmN1ZW50cm8AAAA=",
        "AAAAAAAAAPJVTUJSQUwgaGFiaWxpdGEgdW5hIHNhbGEgY29tbyBlbmN1ZW50cm8sIGNvbiBzdSBub21icmUsIGVsIHRlbWEgZGUgc3UKbW9uZWRhIHkgbGFzIGZlY2hhcyBlbiBxdWUgZGEgc2VsbG9zLiBTb2xvIGNvbiBsYSBmaXJtYSBkZWwKYWRtaW5pc3RyYWRvci4gTWllbnRyYXMgbm8gZW50cmVnw7MgbmluZ8O6biBzZWxsbyBzZSBwdWVkZSBjb3JyZWdpcjsKZGVzcHXDqXMgc29sbyBzZSBwdWVkZW4gY2FtYmlhciBsYXMgZmVjaGFzLgAAAAAACWhhYmlsaXRhcgAAAAAAAAUAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAAAAAAGbm9tYnJlAAAAAAAQAAAAAAAAAAR0ZW1hAAAAEQAAAAAAAAAFZGVzZGUAAAAAAAAGAAAAAAAAAAVoYXN0YQAAAAAAAAYAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAADpMb3Mgc2VsbG9zIGRlIHVuYSBjdWVudGEsIGVuIGVsIG9yZGVuIGVuIHF1ZSBsb3MgcmVjaWJpw7MuAAAAAAAJc2VsbG9zX2RlAAAAAAAAAQAAAAAAAAAGY3VlbnRhAAAAAAATAAAAAQAAA+oAAAAE",
        "AAAAAAAAAEZFbmxhY2UgYSBsb3MgZGF0b3MgZGVsIHNlbGxvIChub21icmUsIGRlc2NyaXBjacOzbiBlIGltYWdlbiwgZW4gSlNPTikuAAAAAAAJdG9rZW5fdXJpAAAAAAAAAQAAAAAAAAAIdG9rZW5faWQAAAAEAAAAAQAAA+kAAAAQAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAADdDdcOhbnRhcyBwZXJzb25hcyByZWNpYmllcm9uIGVsIHNlbGxvIGRlIGVzZSBlbmN1ZW50cm8uAAAAAAphc2lzdGVudGVzAAAAAAABAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAABA==",
        "AAAAAAAAAIlMb3MgZW5jdWVudHJvcyBoYWJpbGl0YWRvcywgZW4gb3JkZW4sIGRlc2RlIGxhIHBvc2ljacOzbiBgZGVzZGVgIChlbXBpZXphIGVuIDApLgpEZXZ1ZWx2ZSBoYXN0YSBgY3VhbnRvc2AgKGNvbW8gbcOheGltbyAxMDAgcG9yIHDDoWdpbmEpLgAAAAAAAAplbmN1ZW50cm9zAAAAAAACAAAAAAAAAAVkZXNkZQAAAAAAAAQAAAAAAAAAB2N1YW50b3MAAAAABAAAAAEAAAPqAAAD7gAAACA=",
        "AAAAAAAAAAAAAAAMZ2V0X2FwcHJvdmVkAAAAAQAAAAAAAAAIdG9rZW5faWQAAAAEAAAAAQAAA+gAAAAT",
        "AAAAAAAAAJRgdXJpX2Jhc2VgOiBkaXJlY2Npw7NuIGEgbGEgcXVlIHNlIGxlIHN1bWEgZWwgbsO6bWVybyBkZSBjYWRhIHNlbGxvIHBhcmEKZm9ybWFyIHN1IGVubGFjZSAocG9yIGVqZW1wbG8gImh0dHBzOi8vdW1icmFsbXVzZW8udmVyY2VsLmFwcC9hcGkvc2VsbG8vIikuAAAADV9fY29uc3RydWN0b3IAAAAAAAADAAAAAAAAAAZ1bWJyYWwAAAAAABMAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAIdXJpX2Jhc2UAAAAOAAAAAA==",
        "AAAAAAAAAD9BcGxpY2EgZWwgYWRtaW5pc3RyYWRvciBwcm9wdWVzdG8uIEZpcm1hbiBlbCBhY3R1YWwgeSBlbCBudWV2by4AAAAADWFwbGljYXJfYWRtaW4AAAAAAAAAAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAANdHJhbnNmZXJfZnJvbQAAAAAAAAQAAAAAAAAAB3NwZW5kZXIAAAAAEwAAAAAAAAAEZnJvbQAAABMAAAAAAAAAAnRvAAAAAAATAAAAAAAAAAh0b2tlbl9pZAAAAAQAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAH5DYW1iaWEgbGEgZGlyZWNjacOzbiBiYXNlIGRlIGxvcyBlbmxhY2VzIChwb3IgZWplbXBsbywgYWwgcGFzYXIgYSB1biBkb21pbmlvIHByb3BpbykuCk5vIG11ZXZlIG5hZGEgZGUgdmFsb3I6IG5vIGVzcGVyYSBwbGF6by4AAAAAAA5maWphcl91cmlfYmFzZQAAAAAAAQAAAAAAAAAIdXJpX2Jhc2UAAAAOAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAFpQcm9wb25lIHVuIGFkbWluaXN0cmFkb3IgbnVldm8uIFNlIGFwbGljYSBwYXNhZG8gZWwgcGxhem8gZGUgYXZpc28gZGVsIGNvbnRyYXRvIGRlIFVNQlJBTC4AAAAAAA5wcm9wb25lcl9hZG1pbgAAAAAAAQAAAAAAAAAFbnVldm8AAAAAAAATAAAAAQAAA+kAAAAGAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAPYXBwcm92ZV9mb3JfYWxsAAAAAAMAAAAAAAAABW93bmVyAAAAAAAAEwAAAAAAAAAIb3BlcmF0b3IAAAATAAAAAAAAABFsaXZlX3VudGlsX2xlZGdlcgAAAAAAAAQAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAADBMYSBwcm9wdWVzdGEgZGUgYWRtaW5pc3RyYWRvciBwZW5kaWVudGUsIHNpIGhheS4AAAAPcHJvcHVlc3RhX2FkbWluAAAAAAAAAAABAAAD6AAAB9AAAAAOUHJvcHVlc3RhQWRtaW4AAA==",
        "AAAAAAAAACpMYSBwcm9wdWVzdGEgZGUgY8OzZGlnbyBwZW5kaWVudGUsIHNpIGhheS4AAAAAABBwcm9wdWVzdGFfY29kaWdvAAAAAAAAAAEAAAPoAAAH0AAAAA9Qcm9wdWVzdGFDb2RpZ28A",
        "AAAAAAAAAIBVbmEgcMOhZ2luYSBkZSBsb3Mgc2VsbG9zIGRlIHVuYSBjdWVudGEsIGRlc2RlIGxhIHBvc2ljacOzbiBgZGVzZGVgCihlbXBpZXphIGVuIDApLiBEZXZ1ZWx2ZSBoYXN0YSBgY3VhbnRvc2AgKGNvbW8gbcOheGltbyAxMDApLgAAABBzZWxsb3NfZGVfcGFnaW5hAAAAAwAAAAAAAAAGY3VlbnRhAAAAAAATAAAAAAAAAAVkZXNkZQAAAAAAAAQAAAAAAAAAB2N1YW50b3MAAAAABAAAAAEAAAPqAAAABA==",
        "AAAAAAAAAENEZXNjYXJ0YSBsYXMgcHJvcHVlc3RhcyBwZW5kaWVudGVzIChkZSBhZG1pbmlzdHJhZG9yIHkgZGUgY8OzZGlnbykuAAAAABNjYW5jZWxhcl9wcm9wdWVzdGFzAAAAAAAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAACRDdcOhbnRvcyBlbmN1ZW50cm9zIGhheSBoYWJpbGl0YWRvcy4AAAATY2FudGlkYWRfZW5jdWVudHJvcwAAAAAAAAAAAQAAAAQ=",
        "AAAAAAAAAAAAAAATaXNfYXBwcm92ZWRfZm9yX2FsbAAAAAACAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAACG9wZXJhdG9yAAAAEwAAAAEAAAAB",
        "AAAAAAAAADZBcGxpY2EgZWwgY8OzZGlnbyBwcm9wdWVzdG8sIHBhc2FkbyBlbCBwbGF6byBkZSBhdmlzby4AAAAAABVhcGxpY2FyX2FjdHVhbGl6YWNpb24AAAAAAAAAAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAADlQcm9wb25lIHJlZW1wbGF6YXIgZWwgY8OzZGlnbyBwb3IgdW5vIHlhIHN1YmlkbyBhIGxhIHJlZC4AAAAAAAAWcHJvcG9uZXJfYWN0dWFsaXphY2lvbgAAAAAAAQAAAAAAAAAJd2FzbV9oYXNoAAAAAAAD7gAAACAAAAABAAAD6QAAAAYAAAfQAAAABUVycm9yAAAA" ]),
      options
    )
  }
  public readonly fromJSON = {
    name: this.txFromJSON<string>,
        admin: this.txFromJSON<string>,
        sello: this.txFromJSON<Result<Sello>>,
        total: this.txFromJSON<u32>,
        emitir: this.txFromJSON<Result<u32>>,
        symbol: this.txFromJSON<string>,
        umbral: this.txFromJSON<string>,
        approve: this.txFromJSON<Result<void>>,
        balance: this.txFromJSON<u32>,
        renovar: this.txFromJSON<Result<void>>,
        owner_of: this.txFromJSON<Result<string>>,
        sello_en: this.txFromJSON<Option<u32>>,
        transfer: this.txFromJSON<Result<void>>,
        uri_base: this.txFromJSON<Buffer>,
        encuentro: this.txFromJSON<Option<Encuentro>>,
        habilitar: this.txFromJSON<Result<void>>,
        sellos_de: this.txFromJSON<Array<u32>>,
        token_uri: this.txFromJSON<Result<string>>,
        asistentes: this.txFromJSON<u32>,
        encuentros: this.txFromJSON<Array<Buffer>>,
        get_approved: this.txFromJSON<Option<string>>,
        aplicar_admin: this.txFromJSON<Result<void>>,
        transfer_from: this.txFromJSON<Result<void>>,
        fijar_uri_base: this.txFromJSON<Result<void>>,
        proponer_admin: this.txFromJSON<Result<u64>>,
        approve_for_all: this.txFromJSON<Result<void>>,
        propuesta_admin: this.txFromJSON<Option<PropuestaAdmin>>,
        propuesta_codigo: this.txFromJSON<Option<PropuestaCodigo>>,
        sellos_de_pagina: this.txFromJSON<Array<u32>>,
        cancelar_propuestas: this.txFromJSON<Result<void>>,
        cantidad_encuentros: this.txFromJSON<u32>,
        is_approved_for_all: this.txFromJSON<boolean>,
        aplicar_actualizacion: this.txFromJSON<Result<void>>,
        proponer_actualizacion: this.txFromJSON<Result<u64>>
  }
}