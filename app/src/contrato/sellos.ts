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
  7: {message:"NombreInvalido"}
}


export interface Sello {
  cuenta: string;
  momento: u64;
  museo: string;
  sala: Buffer;
}


/**
 * Un encuentro habilitado: su nombre y el tema de la moneda (por ejemplo "escultura", "camara", "radio").
 */
export interface Encuentro {
  nombre: string;
  tema: string;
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
   * El museo de la sala emite el sello de quien llegó y la sala registró. Uno por cuenta y por encuentro.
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
   * Construct and simulate a encuentro transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * El nombre y el tema del encuentro, si UMBRAL lo habilitó.
   */
  encuentro: ({sala}: {sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Encuentro>>>

  /**
   * Construct and simulate a habilitar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * UMBRAL habilita una sala como encuentro, con su nombre y el tema de su moneda. Solo con la firma del administrador.
   */
  habilitar: ({sala, nombre, tema}: {sala: Buffer, nombre: string, tema: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a sellos_de transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Los sellos de una cuenta, en el orden en que los recibió.
   */
  sellos_de: ({cuenta}: {cuenta: string}, options?: MethodOptions) => Promise<AssembledTransaction<Array<u32>>>

  /**
   * Construct and simulate a token_uri transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  token_uri: ({token_id}: {token_id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<string>>>

  /**
   * Construct and simulate a asistentes transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Cuántas personas recibieron el sello de ese encuentro.
   */
  asistentes: ({sala}: {sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a encuentros transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Los encuentros habilitados, del primero al último.
   */
  encuentros: (options?: MethodOptions) => Promise<AssembledTransaction<Array<Buffer>>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
        /** Constructor/Initialization Args for the contract's `__constructor` method */
        {umbral, admin}: {umbral: string, admin: string},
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
    return ContractClient.deploy({umbral, admin}, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAABwAAAC5Fc2EgY3VlbnRhIHlhIHRpZW5lIGVsIHNlbGxvIGRlIGVzZSBlbmN1ZW50cm8uAAAAAAAMWWFUaWVuZVNlbGxvAAAAAQAAABRFc2Ugc2VsbG8gbm8gZXhpc3RlLgAAAAhOb0V4aXN0ZQAAAAIAAAAdTG9zIHNlbGxvcyBubyBzZSB0cmFuc2ZpZXJlbi4AAAAAAAAOTm9TZVRyYW5zZmllcmUAAAAAAAMAAAAsVU1CUkFMIG5vIGhhYmlsaXTDsyBlc2Egc2FsYSBjb21vIGVuY3VlbnRyby4AAAAVRW5jdWVudHJvTm9IYWJpbGl0YWRvAAAAAAAABAAAACtMYSBzYWxhIG5vIGV4aXN0ZSBlbiBlbCBjb250cmF0byBkZSBVTUJSQUwuAAAAAAxTYWxhTm9FeGlzdGUAAAAFAAAAI0xhIHNhbGEgbm8gcmVnaXN0csOzIGEgZXNhIHBlcnNvbmEuAAAAAAxOb1JlZ2lzdHJhZGEAAAAGAAAANEVsIG5vbWJyZSBkZWwgZW5jdWVudHJvIGVzdMOhIHZhY8OtbyBvIGVzIG11eSBsYXJnby4AAAAOTm9tYnJlSW52YWxpZG8AAAAAAAc=",
        "AAAAAQAAAAAAAAAAAAAABVNlbGxvAAAAAAAABAAAAAAAAAAGY3VlbnRhAAAAAAATAAAAAAAAAAdtb21lbnRvAAAAAAYAAAAAAAAABW11c2VvAAAAAAAAEwAAAAAAAAAEc2FsYQAAA+4AAAAg",
        "AAAAAQAAAGdVbiBlbmN1ZW50cm8gaGFiaWxpdGFkbzogc3Ugbm9tYnJlIHkgZWwgdGVtYSBkZSBsYSBtb25lZGEgKHBvciBlamVtcGxvICJlc2N1bHR1cmEiLCAiY2FtYXJhIiwgInJhZGlvIikuAAAAAAAAAAAJRW5jdWVudHJvAAAAAAAAAgAAAAAAAAAGbm9tYnJlAAAAAAAQAAAAAAAAAAR0ZW1hAAAAEQ==",
        "AAAABQAAAAAAAAAAAAAADFNlbGxvRW1pdGlkbwAAAAEAAAANc2VsbG9fZW1pdGlkbwAAAAAAAAMAAAAAAAAABmN1ZW50YQAAAAAAEwAAAAEAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAEAAAAAAAAAAmlkAAAAAAAEAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAAE0VuY3VlbnRyb0hhYmlsaXRhZG8AAAAAAQAAABRlbmN1ZW50cm9faGFiaWxpdGFkbwAAAAMAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAEAAAAAAAAABm5vbWJyZQAAAAAAEAAAAAAAAAAAAAAABHRlbWEAAAARAAAAAAAAAAI=",
        "AAAAAAAAAAAAAAAEbmFtZQAAAAAAAAABAAAAEA==",
        "AAAAAAAAAAAAAAAFYWRtaW4AAAAAAAAAAAAAAQAAABM=",
        "AAAAAAAAAAAAAAAFc2VsbG8AAAAAAAABAAAAAAAAAAJpZAAAAAAABAAAAAEAAAPpAAAH0AAAAAVTZWxsbwAAAAAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAAAAAAAFdG90YWwAAAAAAAAAAAAAAQAAAAQ=",
        "AAAAAAAAAGdFbCBtdXNlbyBkZSBsYSBzYWxhIGVtaXRlIGVsIHNlbGxvIGRlIHF1aWVuIGxsZWfDsyB5IGxhIHNhbGEgcmVnaXN0csOzLiBVbm8gcG9yIGN1ZW50YSB5IHBvciBlbmN1ZW50cm8uAAAAAAZlbWl0aXIAAAAAAAIAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAAAAAAGY3VlbnRhAAAAAAATAAAAAQAAA+kAAAAEAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAGc3ltYm9sAAAAAAAAAAAAAQAAABA=",
        "AAAAAAAAAAAAAAAGdW1icmFsAAAAAAAAAAAAAQAAABM=",
        "AAAAAAAAAAAAAAAHYmFsYW5jZQAAAAABAAAAAAAAAAVvd25lcgAAAAAAABMAAAABAAAABA==",
        "AAAAAAAAAGdDdWFscXVpZXJhIHB1ZWRlIGV4dGVuZGVyIGxhIHZpZGEgZGUgdW4gc2VsbG8geSBkZSBsb3MgZGF0b3MgcXVlIGxvIGFjb21wYcOxYW4sIHBhcmEgcXVlIG5vIHNlIGFyY2hpdmUuAAAAAAdyZW5vdmFyAAAAAAEAAAAAAAAAAmlkAAAAAAAEAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAIb3duZXJfb2YAAAABAAAAAAAAAAh0b2tlbl9pZAAAAAQAAAABAAAD6QAAABMAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAADRFbCBzZWxsbyBkZSB1bmEgY3VlbnRhIGVuIHVuIGVuY3VlbnRybywgc2kgbG8gdGllbmUuAAAACHNlbGxvX2VuAAAAAgAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAAAAAAZjdWVudGEAAAAAABMAAAABAAAD6AAAAAQ=",
        "AAAAAAAAAEJMb3Mgc2VsbG9zIG5vIHNlIHRyYW5zZmllcmVuOiBwcnVlYmFuIHF1ZSBlc2EgcGVyc29uYSBlc3R1dm8gYWjDrS4AAAAAAAh0cmFuc2ZlcgAAAAMAAAAAAAAABGZyb20AAAATAAAAAAAAAAJ0bwAAAAAAEwAAAAAAAAAIdG9rZW5faWQAAAAEAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAADpFbCBub21icmUgeSBlbCB0ZW1hIGRlbCBlbmN1ZW50cm8sIHNpIFVNQlJBTCBsbyBoYWJpbGl0w7MuAAAAAAAJZW5jdWVudHJvAAAAAAAAAQAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAQAAA+gAAAfQAAAACUVuY3VlbnRybwAAAA==",
        "AAAAAAAAAHNVTUJSQUwgaGFiaWxpdGEgdW5hIHNhbGEgY29tbyBlbmN1ZW50cm8sIGNvbiBzdSBub21icmUgeSBlbCB0ZW1hIGRlIHN1IG1vbmVkYS4gU29sbyBjb24gbGEgZmlybWEgZGVsIGFkbWluaXN0cmFkb3IuAAAAAAloYWJpbGl0YXIAAAAAAAADAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAABm5vbWJyZQAAAAAAEAAAAAAAAAAEdGVtYQAAABEAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAADpMb3Mgc2VsbG9zIGRlIHVuYSBjdWVudGEsIGVuIGVsIG9yZGVuIGVuIHF1ZSBsb3MgcmVjaWJpw7MuAAAAAAAJc2VsbG9zX2RlAAAAAAAAAQAAAAAAAAAGY3VlbnRhAAAAAAATAAAAAQAAA+oAAAAE",
        "AAAAAAAAAAAAAAAJdG9rZW5fdXJpAAAAAAAAAQAAAAAAAAAIdG9rZW5faWQAAAAEAAAAAQAAA+kAAAAQAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAADdDdcOhbnRhcyBwZXJzb25hcyByZWNpYmllcm9uIGVsIHNlbGxvIGRlIGVzZSBlbmN1ZW50cm8uAAAAAAphc2lzdGVudGVzAAAAAAABAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAABA==",
        "AAAAAAAAADNMb3MgZW5jdWVudHJvcyBoYWJpbGl0YWRvcywgZGVsIHByaW1lcm8gYWwgw7psdGltby4AAAAACmVuY3VlbnRyb3MAAAAAAAAAAAABAAAD6gAAA+4AAAAg",
        "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAIAAAAAAAAABnVtYnJhbAAAAAAAEwAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAA==" ]),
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
        balance: this.txFromJSON<u32>,
        renovar: this.txFromJSON<Result<void>>,
        owner_of: this.txFromJSON<Result<string>>,
        sello_en: this.txFromJSON<Option<u32>>,
        transfer: this.txFromJSON<Result<void>>,
        encuentro: this.txFromJSON<Option<Encuentro>>,
        habilitar: this.txFromJSON<Result<void>>,
        sellos_de: this.txFromJSON<Array<u32>>,
        token_uri: this.txFromJSON<Result<string>>,
        asistentes: this.txFromJSON<u32>,
        encuentros: this.txFromJSON<Array<Buffer>>
  }
}