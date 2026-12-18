// @ts-nocheck
// Generated from the coin contract with: stellar contract bindings typescript. Do not edit by hand.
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
   * That account already has the coin of that event.
   */
  1: {message:"YaTieneSello"},
  /**
   * That coin does not exist.
   */
  2: {message:"NoExiste"},
  /**
   * The coins are not transferred.
   */
  3: {message:"NoSeTransfiere"},
  /**
   * UMBRAL did not enable that room as an event.
   */
  4: {message:"EncuentroNoHabilitado"},
  /**
   * The room does not exist in the UMBRAL contract.
   */
  5: {message:"SalaNoExiste"},
  /**
   * The room did not register that person.
   */
  6: {message:"NoRegistrada"},
  /**
   * The event's name is empty or too long.
   */
  7: {message:"NombreInvalido"},
  /**
   * The event already handed out coins: its name and its theme cannot be changed.
   */
  8: {message:"YaEntregoSellos"},
  /**
   * The event is not on its dates (it has not started yet or it has already ended).
   */
  9: {message:"FueraDeFecha"},
  /**
   * The dates do not work: it ends before it starts or it lasts more than a year.
   */
  10: {message:"FechasInvalidas"},
  /**
   * There is no pending proposal of that type.
   */
  11: {message:"NoHayPropuesta"},
  /**
   * The notice period of that proposal has not passed yet.
   */
  12: {message:"PlazoNoCumplido"},
  /**
   * The proposal expired without being applied: it has to be proposed again.
   */
  13: {message:"PropuestaVencida"},
  /**
   * The base address of the links is empty or too long.
   */
  14: {message:"UriInvalida"},
  /**
   * A count went past the maximum.
   */
  15: {message:"Desborde"},
  /**
   * A datum the contract stores when it is created is missing.
   */
  16: {message:"FaltaDato"}
}


export interface Sello {
  cuenta: string;
  momento: u64;
  museo: string;
  sala: Buffer;
}


/**
 * An enabled event: its name, the coin's theme (for example
 * "escultura", "camara", "radio") and between which dates it gives out coins (seconds since 1970).
 */
export interface Encuentro {
  desde: u64;
  hasta: u64;
  nombre: string;
  tema: string;
}




/**
 * A proposed change and from when it can be applied.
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
   * The room's museum issues the coin of whoever arrived and the room registered,
   * while the event is on its dates. One per account and per event. The registration has to
   * be from this event: an old one in the same room does not count.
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
   * Nobody can authorize someone else to move a coin.
   */
  approve: ({approver, approved, token_id, live_until_ledger}: {approver: string, approved: string, token_id: u32, live_until_ledger: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a balance transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  balance: ({owner}: {owner: string}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a recibir transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The visitor receives their own coin, with their signature. The museum already signed
   * when it registered their arrival, so it does not sign again: without that registration there
   * is no coin. Same rules as `emitir`: on the event's dates, one per account and with a
   * registration from this event.
   */
  recibir: ({cuenta, sala}: {cuenta: string, sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u32>>>

  /**
   * Construct and simulate a renovar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Anyone can extend the lifetime of a coin and of the data that goes with it, so it is not archived.
   */
  renovar: ({id}: {id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a owner_of transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  owner_of: ({token_id}: {token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<string>>>

  /**
   * Construct and simulate a sello_en transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * An account's coin at an event, if they have one.
   */
  sello_en: ({sala, cuenta}: {sala: Buffer, cuenta: string}, options?: MethodOptions) => Promise<AssembledTransaction<Option<u32>>>

  /**
   * Construct and simulate a transfer transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The coins are not transferred: they prove that person was there.
   */
  transfer: ({from, to, token_id}: {from: string, to: string, token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a uri_base transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  uri_base: (options?: MethodOptions) => Promise<AssembledTransaction<Buffer>>

  /**
   * Construct and simulate a encuentro transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The event, if UMBRAL enabled it.
   */
  encuentro: ({sala}: {sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Encuentro>>>

  /**
   * Construct and simulate a habilitar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * UMBRAL enables a room as an event, with its name, the theme of its
   * coin and the dates on which it gives out coins. Only with the
   * admin's signature. While it has not handed out any coin it can be corrected;
   * afterwards only the dates can be changed.
   */
  habilitar: ({sala, nombre, tema, desde, hasta}: {sala: Buffer, nombre: string, tema: string, desde: u64, hasta: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a sellos_de transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * An account's coins, in the order they received them.
   */
  sellos_de: ({cuenta}: {cuenta: string}, options?: MethodOptions) => Promise<AssembledTransaction<Array<u32>>>

  /**
   * Construct and simulate a token_uri transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Link to the coin's data (name, description and image, in JSON).
   */
  token_uri: ({token_id}: {token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<string>>>

  /**
   * Construct and simulate a asistentes transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * How many people received the coin of that event.
   */
  asistentes: ({sala}: {sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a encuentros transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The enabled events, in order, from position `desde` (starts at 0).
   * Returns up to `cuantos` (at most 100 per page).
   */
  encuentros: ({desde, cuantos}: {desde: u32, cuantos: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Array<Buffer>>>

  /**
   * Construct and simulate a get_approved transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_approved: ({token_id}: {token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Option<string>>>

  /**
   * Construct and simulate a aplicar_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Applies the proposed admin. The current one and the new one sign.
   */
  aplicar_admin: (options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a transfer_from transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  transfer_from: ({spender, from, to, token_id}: {spender: string, from: string, to: string, token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a fijar_uri_base transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Changes the base address of the links (for example, when moving to its own domain).
   * It moves nothing of value: it does not wait for a period.
   */
  fijar_uri_base: ({uri_base}: {uri_base: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a proponer_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Proposes a new admin. It is applied after the UMBRAL contract's notice period.
   */
  proponer_admin: ({nuevo}: {nuevo: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

  /**
   * Construct and simulate a approve_for_all transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  approve_for_all: ({owner, operator, live_until_ledger}: {owner: string, operator: string, live_until_ledger: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a propuesta_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The pending admin proposal, if there is one.
   */
  propuesta_admin: (options?: MethodOptions) => Promise<AssembledTransaction<Option<PropuestaAdmin>>>

  /**
   * Construct and simulate a propuesta_codigo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The pending code proposal, if there is one.
   */
  propuesta_codigo: (options?: MethodOptions) => Promise<AssembledTransaction<Option<PropuestaCodigo>>>

  /**
   * Construct and simulate a sellos_de_pagina transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * A page of an account's coins, from position `desde`
   * (starts at 0). Returns up to `cuantos` (at most 100).
   */
  sellos_de_pagina: ({cuenta, desde, cuantos}: {cuenta: string, desde: u32, cuantos: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Array<u32>>>

  /**
   * Construct and simulate a cancelar_propuestas transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Discards the pending proposals (admin and code).
   */
  cancelar_propuestas: (options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a cantidad_encuentros transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * How many events are enabled.
   */
  cantidad_encuentros: (options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a is_approved_for_all transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  is_approved_for_all: ({owner, operator}: {owner: string, operator: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a aplicar_actualizacion transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Applies the proposed code, once the notice period has passed.
   */
  aplicar_actualizacion: (options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a proponer_actualizacion transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Proposes replacing the code with one already uploaded to the network.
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
      new ContractSpec([ "AAAABQAAAFJUaGUgc3RhbmRhcmQgU0VQLTUwIG5vdGljZSB3aGVuIGEgY29pbiBpcyBpc3N1ZWQ6IGBbIm1pbnQiLCB0b11gLCB3aXRoIHRoZSBudW1iZXIuAAAAAAAAAAAABE1pbnQAAAABAAAABG1pbnQAAAACAAAAAAAAAAJ0bwAAAAAAEwAAAAEAAAAAAAAACHRva2VuX2lkAAAABAAAAAAAAAAA",
        "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAAEAAAADBUaGF0IGFjY291bnQgYWxyZWFkeSBoYXMgdGhlIGNvaW4gb2YgdGhhdCBldmVudC4AAAAMWWFUaWVuZVNlbGxvAAAAAQAAABlUaGF0IGNvaW4gZG9lcyBub3QgZXhpc3QuAAAAAAAACE5vRXhpc3RlAAAAAgAAAB5UaGUgY29pbnMgYXJlIG5vdCB0cmFuc2ZlcnJlZC4AAAAAAA5Ob1NlVHJhbnNmaWVyZQAAAAAAAwAAACxVTUJSQUwgZGlkIG5vdCBlbmFibGUgdGhhdCByb29tIGFzIGFuIGV2ZW50LgAAABVFbmN1ZW50cm9Ob0hhYmlsaXRhZG8AAAAAAAAEAAAAL1RoZSByb29tIGRvZXMgbm90IGV4aXN0IGluIHRoZSBVTUJSQUwgY29udHJhY3QuAAAAAAxTYWxhTm9FeGlzdGUAAAAFAAAAJlRoZSByb29tIGRpZCBub3QgcmVnaXN0ZXIgdGhhdCBwZXJzb24uAAAAAAAMTm9SZWdpc3RyYWRhAAAABgAAACZUaGUgZXZlbnQncyBuYW1lIGlzIGVtcHR5IG9yIHRvbyBsb25nLgAAAAAADk5vbWJyZUludmFsaWRvAAAAAAAHAAAATVRoZSBldmVudCBhbHJlYWR5IGhhbmRlZCBvdXQgY29pbnM6IGl0cyBuYW1lIGFuZCBpdHMgdGhlbWUgY2Fubm90IGJlIGNoYW5nZWQuAAAAAAAAD1lhRW50cmVnb1NlbGxvcwAAAAAIAAAAT1RoZSBldmVudCBpcyBub3Qgb24gaXRzIGRhdGVzIChpdCBoYXMgbm90IHN0YXJ0ZWQgeWV0IG9yIGl0IGhhcyBhbHJlYWR5IGVuZGVkKS4AAAAADEZ1ZXJhRGVGZWNoYQAAAAkAAABNVGhlIGRhdGVzIGRvIG5vdCB3b3JrOiBpdCBlbmRzIGJlZm9yZSBpdCBzdGFydHMgb3IgaXQgbGFzdHMgbW9yZSB0aGFuIGEgeWVhci4AAAAAAAAPRmVjaGFzSW52YWxpZGFzAAAAAAoAAAAqVGhlcmUgaXMgbm8gcGVuZGluZyBwcm9wb3NhbCBvZiB0aGF0IHR5cGUuAAAAAAAOTm9IYXlQcm9wdWVzdGEAAAAAAAsAAAA2VGhlIG5vdGljZSBwZXJpb2Qgb2YgdGhhdCBwcm9wb3NhbCBoYXMgbm90IHBhc3NlZCB5ZXQuAAAAAAAPUGxhem9Ob0N1bXBsaWRvAAAAAAwAAABIVGhlIHByb3Bvc2FsIGV4cGlyZWQgd2l0aG91dCBiZWluZyBhcHBsaWVkOiBpdCBoYXMgdG8gYmUgcHJvcG9zZWQgYWdhaW4uAAAAEFByb3B1ZXN0YVZlbmNpZGEAAAANAAAAM1RoZSBiYXNlIGFkZHJlc3Mgb2YgdGhlIGxpbmtzIGlzIGVtcHR5IG9yIHRvbyBsb25nLgAAAAALVXJpSW52YWxpZGEAAAAADgAAAB5BIGNvdW50IHdlbnQgcGFzdCB0aGUgbWF4aW11bS4AAAAAAAhEZXNib3JkZQAAAA8AAAA6QSBkYXR1bSB0aGUgY29udHJhY3Qgc3RvcmVzIHdoZW4gaXQgaXMgY3JlYXRlZCBpcyBtaXNzaW5nLgAAAAAACUZhbHRhRGF0bwAAAAAAABA=",
        "AAAAAQAAAAAAAAAAAAAABVNlbGxvAAAAAAAABAAAAAAAAAAGY3VlbnRhAAAAAAATAAAAAAAAAAdtb21lbnRvAAAAAAYAAAAAAAAABW11c2VvAAAAAAAAEwAAAAAAAAAEc2FsYQAAA+4AAAAg",
        "AAAAAQAAAJpBbiBlbmFibGVkIGV2ZW50OiBpdHMgbmFtZSwgdGhlIGNvaW4ncyB0aGVtZSAoZm9yIGV4YW1wbGUKImVzY3VsdHVyYSIsICJjYW1hcmEiLCAicmFkaW8iKSBhbmQgYmV0d2VlbiB3aGljaCBkYXRlcyBpdCBnaXZlcyBvdXQgY29pbnMgKHNlY29uZHMgc2luY2UgMTk3MCkuAAAAAAAAAAAACUVuY3VlbnRybwAAAAAAAAQAAAAAAAAABWRlc2RlAAAAAAAABgAAAAAAAAAFaGFzdGEAAAAAAAAGAAAAAAAAAAZub21icmUAAAAAABAAAAAAAAAABHRlbWEAAAAR",
        "AAAABQAAAAAAAAAAAAAADFNlbGxvRW1pdGlkbwAAAAEAAAANc2VsbG9fZW1pdGlkbwAAAAAAAAMAAAAAAAAABmN1ZW50YQAAAAAAEwAAAAEAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAEAAAAAAAAAAmlkAAAAAAAEAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAADUFkbWluQ2FtYmlhZG8AAAAAAAABAAAADmFkbWluX2NhbWJpYWRvAAAAAAABAAAAAAAAAAVudWV2bwAAAAAAABMAAAAAAAAAAg==",
        "AAAAAQAAADJBIHByb3Bvc2VkIGNoYW5nZSBhbmQgZnJvbSB3aGVuIGl0IGNhbiBiZSBhcHBsaWVkLgAAAAAAAAAAAA5Qcm9wdWVzdGFBZG1pbgAAAAAAAgAAAAAAAAAPYXBsaWNhYmxlX2Rlc2RlAAAAAAYAAAAAAAAABW51ZXZvAAAAAAAAEw==",
        "AAAABQAAAAAAAAAAAAAADkFkbWluUHJvcHVlc3RvAAAAAAABAAAAD2FkbWluX3Byb3B1ZXN0bwAAAAACAAAAAAAAAAVudWV2bwAAAAAAABMAAAAAAAAAAAAAAA9hcGxpY2FibGVfZGVzZGUAAAAABgAAAAAAAAAC",
        "AAAAAQAAAAAAAAAAAAAAD1Byb3B1ZXN0YUNvZGlnbwAAAAACAAAAAAAAAA9hcGxpY2FibGVfZGVzZGUAAAAABgAAAAAAAAAJd2FzbV9oYXNoAAAAAAAD7gAAACA=",
        "AAAABQAAAAAAAAAAAAAAD0NvZGlnb1Byb3B1ZXN0bwAAAAABAAAAEGNvZGlnb19wcm9wdWVzdG8AAAACAAAAAAAAAAl3YXNtX2hhc2gAAAAAAAPuAAAAIAAAAAAAAAAAAAAAD2FwbGljYWJsZV9kZXNkZQAAAAAGAAAAAAAAAAI=",
        "AAAABQAAAC1UaGUgYmFzZSBhZGRyZXNzIG9mIHRoZSBjb2lucycgbGlua3MgY2hhbmdlZC4AAAAAAAAAAAAAD1VyaUJhc2VDYW1iaWFkYQAAAAABAAAAEXVyaV9iYXNlX2NhbWJpYWRhAAAAAAAAAQAAAAAAAAAIdXJpX2Jhc2UAAAAOAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAAEUNvZGlnb0FjdHVhbGl6YWRvAAAAAAAAAQAAABJjb2RpZ29fYWN0dWFsaXphZG8AAAAAAAEAAAAAAAAACXdhc21faGFzaAAAAAAAA+4AAAAgAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAAE0VuY3VlbnRyb0hhYmlsaXRhZG8AAAAAAQAAABRlbmN1ZW50cm9faGFiaWxpdGFkbwAAAAUAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAEAAAAAAAAABm5vbWJyZQAAAAAAEAAAAAAAAAAAAAAABHRlbWEAAAARAAAAAAAAAAAAAAAFZGVzZGUAAAAAAAAGAAAAAAAAAAAAAAAFaGFzdGEAAAAAAAAGAAAAAAAAAAI=",
        "AAAABQAAADZUaGUgcGVuZGluZyBwcm9wb3NhbHMgd2VyZSBkaXNjYXJkZWQgKGFkbWluIGFuZCBjb2RlKS4AAAAAAAAAAAAUUHJvcHVlc3Rhc0NhbmNlbGFkYXMAAAABAAAAFXByb3B1ZXN0YXNfY2FuY2VsYWRhcwAAAAAAAAAAAAAC",
        "AAAAAAAAAAAAAAAEbmFtZQAAAAAAAAABAAAAEA==",
        "AAAAAAAAAAAAAAAFYWRtaW4AAAAAAAAAAAAAAQAAABM=",
        "AAAAAAAAAAAAAAAFc2VsbG8AAAAAAAABAAAAAAAAAAJpZAAAAAAABAAAAAEAAAPpAAAH0AAAAAVTZWxsbwAAAAAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAAAAAAAFdG90YWwAAAAAAAAAAAAAAQAAAAQ=",
        "AAAAAAAAAOVUaGUgcm9vbSdzIG11c2V1bSBpc3N1ZXMgdGhlIGNvaW4gb2Ygd2hvZXZlciBhcnJpdmVkIGFuZCB0aGUgcm9vbSByZWdpc3RlcmVkLAp3aGlsZSB0aGUgZXZlbnQgaXMgb24gaXRzIGRhdGVzLiBPbmUgcGVyIGFjY291bnQgYW5kIHBlciBldmVudC4gVGhlIHJlZ2lzdHJhdGlvbiBoYXMgdG8KYmUgZnJvbSB0aGlzIGV2ZW50OiBhbiBvbGQgb25lIGluIHRoZSBzYW1lIHJvb20gZG9lcyBub3QgY291bnQuAAAAAAAABmVtaXRpcgAAAAAAAgAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAAAAAAZjdWVudGEAAAAAABMAAAABAAAD6QAAAAQAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAAAAAAAGc3ltYm9sAAAAAAAAAAAAAQAAABA=",
        "AAAAAAAAAAAAAAAGdW1icmFsAAAAAAAAAAAAAQAAABM=",
        "AAAAAAAAADFOb2JvZHkgY2FuIGF1dGhvcml6ZSBzb21lb25lIGVsc2UgdG8gbW92ZSBhIGNvaW4uAAAAAAAAB2FwcHJvdmUAAAAABAAAAAAAAAAIYXBwcm92ZXIAAAATAAAAAAAAAAhhcHByb3ZlZAAAABMAAAAAAAAACHRva2VuX2lkAAAABAAAAAAAAAARbGl2ZV91bnRpbF9sZWRnZXIAAAAAAAAEAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAHYmFsYW5jZQAAAAABAAAAAAAAAAVvd25lcgAAAAAAABMAAAABAAAABA==",
        "AAAAAAAAASRUaGUgdmlzaXRvciByZWNlaXZlcyB0aGVpciBvd24gY29pbiwgd2l0aCB0aGVpciBzaWduYXR1cmUuIFRoZSBtdXNldW0gYWxyZWFkeSBzaWduZWQKd2hlbiBpdCByZWdpc3RlcmVkIHRoZWlyIGFycml2YWwsIHNvIGl0IGRvZXMgbm90IHNpZ24gYWdhaW46IHdpdGhvdXQgdGhhdCByZWdpc3RyYXRpb24gdGhlcmUKaXMgbm8gY29pbi4gU2FtZSBydWxlcyBhcyBgZW1pdGlyYDogb24gdGhlIGV2ZW50J3MgZGF0ZXMsIG9uZSBwZXIgYWNjb3VudCBhbmQgd2l0aCBhCnJlZ2lzdHJhdGlvbiBmcm9tIHRoaXMgZXZlbnQuAAAAB3JlY2liaXIAAAAAAgAAAAAAAAAGY3VlbnRhAAAAAAATAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAD6QAAAAQAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAGJBbnlvbmUgY2FuIGV4dGVuZCB0aGUgbGlmZXRpbWUgb2YgYSBjb2luIGFuZCBvZiB0aGUgZGF0YSB0aGF0IGdvZXMgd2l0aCBpdCwgc28gaXQgaXMgbm90IGFyY2hpdmVkLgAAAAAAB3Jlbm92YXIAAAAAAQAAAAAAAAACaWQAAAAAAAQAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAAAAAAAIb3duZXJfb2YAAAABAAAAAAAAAAh0b2tlbl9pZAAAAAQAAAABAAAD6QAAABMAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAADBBbiBhY2NvdW50J3MgY29pbiBhdCBhbiBldmVudCwgaWYgdGhleSBoYXZlIG9uZS4AAAAIc2VsbG9fZW4AAAACAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAABmN1ZW50YQAAAAAAEwAAAAEAAAPoAAAABA==",
        "AAAAAAAAAEBUaGUgY29pbnMgYXJlIG5vdCB0cmFuc2ZlcnJlZDogdGhleSBwcm92ZSB0aGF0IHBlcnNvbiB3YXMgdGhlcmUuAAAACHRyYW5zZmVyAAAAAwAAAAAAAAAEZnJvbQAAABMAAAAAAAAAAnRvAAAAAAATAAAAAAAAAAh0b2tlbl9pZAAAAAQAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAAAAAAAIdXJpX2Jhc2UAAAAAAAAAAQAAAA4=",
        "AAAAAAAAACBUaGUgZXZlbnQsIGlmIFVNQlJBTCBlbmFibGVkIGl0LgAAAAllbmN1ZW50cm8AAAAAAAABAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAD6AAAB9AAAAAJRW5jdWVudHJvAAAA",
        "AAAAAAAAAPdVTUJSQUwgZW5hYmxlcyBhIHJvb20gYXMgYW4gZXZlbnQsIHdpdGggaXRzIG5hbWUsIHRoZSB0aGVtZSBvZiBpdHMKY29pbiBhbmQgdGhlIGRhdGVzIG9uIHdoaWNoIGl0IGdpdmVzIG91dCBjb2lucy4gT25seSB3aXRoIHRoZQphZG1pbidzIHNpZ25hdHVyZS4gV2hpbGUgaXQgaGFzIG5vdCBoYW5kZWQgb3V0IGFueSBjb2luIGl0IGNhbiBiZSBjb3JyZWN0ZWQ7CmFmdGVyd2FyZHMgb25seSB0aGUgZGF0ZXMgY2FuIGJlIGNoYW5nZWQuAAAAAAloYWJpbGl0YXIAAAAAAAAFAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAABm5vbWJyZQAAAAAAEAAAAAAAAAAEdGVtYQAAABEAAAAAAAAABWRlc2RlAAAAAAAABgAAAAAAAAAFaGFzdGEAAAAAAAAGAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAADRBbiBhY2NvdW50J3MgY29pbnMsIGluIHRoZSBvcmRlciB0aGV5IHJlY2VpdmVkIHRoZW0uAAAACXNlbGxvc19kZQAAAAAAAAEAAAAAAAAABmN1ZW50YQAAAAAAEwAAAAEAAAPqAAAABA==",
        "AAAAAAAAAD9MaW5rIHRvIHRoZSBjb2luJ3MgZGF0YSAobmFtZSwgZGVzY3JpcHRpb24gYW5kIGltYWdlLCBpbiBKU09OKS4AAAAACXRva2VuX3VyaQAAAAAAAAEAAAAAAAAACHRva2VuX2lkAAAABAAAAAEAAAPpAAAAEAAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAADBIb3cgbWFueSBwZW9wbGUgcmVjZWl2ZWQgdGhlIGNvaW4gb2YgdGhhdCBldmVudC4AAAAKYXNpc3RlbnRlcwAAAAAAAQAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAQAAAAQ=",
        "AAAAAAAAAHJUaGUgZW5hYmxlZCBldmVudHMsIGluIG9yZGVyLCBmcm9tIHBvc2l0aW9uIGBkZXNkZWAgKHN0YXJ0cyBhdCAwKS4KUmV0dXJucyB1cCB0byBgY3VhbnRvc2AgKGF0IG1vc3QgMTAwIHBlciBwYWdlKS4AAAAAAAplbmN1ZW50cm9zAAAAAAACAAAAAAAAAAVkZXNkZQAAAAAAAAQAAAAAAAAAB2N1YW50b3MAAAAABAAAAAEAAAPqAAAD7gAAACA=",
        "AAAAAAAAAAAAAAAMZ2V0X2FwcHJvdmVkAAAAAQAAAAAAAAAIdG9rZW5faWQAAAAEAAAAAQAAA+gAAAAT",
        "AAAAAAAAAIdgdXJpX2Jhc2VgOiBhZGRyZXNzIHRvIHdoaWNoIGVhY2ggY29pbidzIG51bWJlciBpcyBhcHBlbmRlZCB0bwpmb3JtIGl0cyBsaW5rIChmb3IgZXhhbXBsZSAiaHR0cHM6Ly91bWJyYWxtdXNlby52ZXJjZWwuYXBwL2FwaS9zZWxsby8iKS4AAAAADV9fY29uc3RydWN0b3IAAAAAAAADAAAAAAAAAAZ1bWJyYWwAAAAAABMAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAIdXJpX2Jhc2UAAAAOAAAAAA==",
        "AAAAAAAAAEFBcHBsaWVzIHRoZSBwcm9wb3NlZCBhZG1pbi4gVGhlIGN1cnJlbnQgb25lIGFuZCB0aGUgbmV3IG9uZSBzaWduLgAAAAAAAA1hcGxpY2FyX2FkbWluAAAAAAAAAAAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAAAAAAANdHJhbnNmZXJfZnJvbQAAAAAAAAQAAAAAAAAAB3NwZW5kZXIAAAAAEwAAAAAAAAAEZnJvbQAAABMAAAAAAAAAAnRvAAAAAAATAAAAAAAAAAh0b2tlbl9pZAAAAAQAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAI1DaGFuZ2VzIHRoZSBiYXNlIGFkZHJlc3Mgb2YgdGhlIGxpbmtzIChmb3IgZXhhbXBsZSwgd2hlbiBtb3ZpbmcgdG8gaXRzIG93biBkb21haW4pLgpJdCBtb3ZlcyBub3RoaW5nIG9mIHZhbHVlOiBpdCBkb2VzIG5vdCB3YWl0IGZvciBhIHBlcmlvZC4AAAAAAAAOZmlqYXJfdXJpX2Jhc2UAAAAAAAEAAAAAAAAACHVyaV9iYXNlAAAADgAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAE5Qcm9wb3NlcyBhIG5ldyBhZG1pbi4gSXQgaXMgYXBwbGllZCBhZnRlciB0aGUgVU1CUkFMIGNvbnRyYWN0J3Mgbm90aWNlIHBlcmlvZC4AAAAAAA5wcm9wb25lcl9hZG1pbgAAAAAAAQAAAAAAAAAFbnVldm8AAAAAAAATAAAAAQAAA+kAAAAGAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAPYXBwcm92ZV9mb3JfYWxsAAAAAAMAAAAAAAAABW93bmVyAAAAAAAAEwAAAAAAAAAIb3BlcmF0b3IAAAATAAAAAAAAABFsaXZlX3VudGlsX2xlZGdlcgAAAAAAAAQAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAACxUaGUgcGVuZGluZyBhZG1pbiBwcm9wb3NhbCwgaWYgdGhlcmUgaXMgb25lLgAAAA9wcm9wdWVzdGFfYWRtaW4AAAAAAAAAAAEAAAPoAAAH0AAAAA5Qcm9wdWVzdGFBZG1pbgAA",
        "AAAAAAAAACtUaGUgcGVuZGluZyBjb2RlIHByb3Bvc2FsLCBpZiB0aGVyZSBpcyBvbmUuAAAAABBwcm9wdWVzdGFfY29kaWdvAAAAAAAAAAEAAAPoAAAH0AAAAA9Qcm9wdWVzdGFDb2RpZ28A",
        "AAAAAAAAAGlBIHBhZ2Ugb2YgYW4gYWNjb3VudCdzIGNvaW5zLCBmcm9tIHBvc2l0aW9uIGBkZXNkZWAKKHN0YXJ0cyBhdCAwKS4gUmV0dXJucyB1cCB0byBgY3VhbnRvc2AgKGF0IG1vc3QgMTAwKS4AAAAAAAAQc2VsbG9zX2RlX3BhZ2luYQAAAAMAAAAAAAAABmN1ZW50YQAAAAAAEwAAAAAAAAAFZGVzZGUAAAAAAAAEAAAAAAAAAAdjdWFudG9zAAAAAAQAAAABAAAD6gAAAAQ=",
        "AAAAAAAAADBEaXNjYXJkcyB0aGUgcGVuZGluZyBwcm9wb3NhbHMgKGFkbWluIGFuZCBjb2RlKS4AAAATY2FuY2VsYXJfcHJvcHVlc3RhcwAAAAAAAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAABxIb3cgbWFueSBldmVudHMgYXJlIGVuYWJsZWQuAAAAE2NhbnRpZGFkX2VuY3VlbnRyb3MAAAAAAAAAAAEAAAAE",
        "AAAAAAAAAAAAAAATaXNfYXBwcm92ZWRfZm9yX2FsbAAAAAACAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAACG9wZXJhdG9yAAAAEwAAAAEAAAAB",
        "AAAAAAAAAD1BcHBsaWVzIHRoZSBwcm9wb3NlZCBjb2RlLCBvbmNlIHRoZSBub3RpY2UgcGVyaW9kIGhhcyBwYXNzZWQuAAAAAAAAFWFwbGljYXJfYWN0dWFsaXphY2lvbgAAAAAAAAAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAEVQcm9wb3NlcyByZXBsYWNpbmcgdGhlIGNvZGUgd2l0aCBvbmUgYWxyZWFkeSB1cGxvYWRlZCB0byB0aGUgbmV0d29yay4AAAAAAAAWcHJvcG9uZXJfYWN0dWFsaXphY2lvbgAAAAAAAQAAAAAAAAAJd2FzbV9oYXNoAAAAAAAD7gAAACAAAAABAAAD6QAAAAYAAAfQAAAABUVycm9yAAAA" ]),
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
        recibir: this.txFromJSON<Result<u32>>,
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