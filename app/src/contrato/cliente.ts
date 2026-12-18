// @ts-nocheck
// Generated from the contract with: stellar contract bindings typescript. Do not edit by hand.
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
   * There is already a mark (or a room) with that identifier.
   */
  1: {message:"YaExiste"},
  /**
   * There is no mark (or datum) with that identifier.
   */
  2: {message:"NoExiste"},
  /**
   * The mark, or the root work of its chain, was withdrawn.
   */
  3: {message:"Retirada"},
  /**
   * The author does not allow comments on that mark.
   */
  4: {message:"NoAdmiteRespuestas"},
  /**
   * That currency has no prices loaded.
   */
  5: {message:"MonedaNoAceptada"},
  /**
   * The amount of a support has to be greater than zero.
   */
  6: {message:"MontoInvalido"},
  /**
   * There is no balance to withdraw.
   */
  7: {message:"NadaParaCobrar"},
  /**
   * Only the author can do this.
   */
  8: {message:"NoEsElAutor"},
  /**
   * The artist's percentage has to be between the floor and 100%.
   */
  9: {message:"PorcentajeInvalido"},
  /**
   * A price has to be greater than zero.
   */
  10: {message:"PrecioInvalido"},
  /**
   * A sum went past the maximum.
   */
  11: {message:"Desborde"},
  /**
   * There is no room with that identifier.
   */
  12: {message:"SalaNoExiste"},
  /**
   * That account already has an unused invitation in that room.
   */
  13: {message:"YaInvitada"},
  /**
   * The current price is higher than the maximum whoever pays accepted.
   */
  14: {message:"PrecioSuperado"},
  /**
   * The show's dates do not work: it is already over, it starts too far away, it lasts
   * more than 180 days, the room has another that has not ended yet, or there is no
   * show in progress to close.
   */
  15: {message:"MuestraInvalida"},
  /**
   * The room's fund is not enough for that withdrawal.
   */
  16: {message:"FondoInsuficiente"},
  /**
   * The notice period has to be between 1 hour and 90 days.
   */
  17: {message:"PlazoInvalido"},
  /**
   * The notice period of that proposal has not passed yet.
   */
  18: {message:"PlazoNoCumplido"},
  /**
   * There is no pending proposal of that type.
   */
  19: {message:"NoHayPropuesta"},
  /**
   * That account cannot do this.
   */
  20: {message:"NoAutorizado"},
  /**
   * The proposal expired without being applied: it has to be proposed again.
   */
  21: {message:"PropuestaVencida"},
  /**
   * That chain of replies is already as long as allowed.
   */
  22: {message:"CadenaMuyLarga"},
  /**
   * A datum the contract stores when it is created is missing.
   */
  23: {message:"FaltaDato"}
}


/**
 * A sensitive change with its new value.
 */
export type Cambio = {tag: "Codigo", values: readonly [Buffer]} | {tag: "ParteAutor", values: readonly [u32]} | {tag: "Admin", values: readonly [string]} | {tag: "Tesoro", values: readonly [string]};


export interface Huella {
  activa: boolean;
  admite_respuestas: boolean;
  /**
 * Number of voluntary supports received.
 */
apoyos: u32;
  /**
 * Whoever opened the work this mark descends from. On the original
 * work it is the same author. They are the only one who is paid, along the whole chain.
 */
artista: string;
  autor: string;
  /**
 * Ledger date when it was registered.
 */
creada: u64;
  /**
 * SHA-256 of the exact document. The content lives off the network.
 */
digest: Buffer;
  /**
 * Mark it was born from, if it is a continuation.
 */
padre: Option<Buffer>;
  /**
 * `true` only if the room's fund paid it because of an invitation from the
 * museum: proof that the person was there. Since contrato-10 only marks on works
 * can have it; before, a work could too.
 */
presencial: boolean;
  /**
 * Work the chain started with. On the original work it is its own
 * identifier. If the root is withdrawn, the whole chain stops accepting
 * continuations and supports.
 */
raiz: Buffer;
  respuestas: u32;
  /**
 * Museum room it belongs to, if it belongs to one.
 */
sala: Option<Buffer>;
}



/**
 * A room's show with dates. The dates are seconds since 1970.
 */
export interface Muestra {
  desde: u64;
  hasta: u64;
  /**
 * Opening number in that room (1, 2, 3...). It goes up every time a
 * show is opened, so reopening an identical one does not revive old agreements.
 */
numero: u32;
  /**
 * Share of each continuation that the room receives, in basis points.
 */
parte_sala_bps: u32;
}


/**
 * Prices in the currency's minimum unit (7 decimals in XLM and USDC).
 */
export interface Precios {
  comentario: i128;
  huella: i128;
}


/**
 * A proposed change and between which dates it can be applied (seconds since
 * 1970, both included).
 */
export interface Propuesta {
  aplicable_desde: u64;
  aplicable_hasta: u64;
  cambio: Cambio;
}

/**
 * Type of sensitive change. There is at most one pending proposal per type.
 */
export type TipoCambio = {tag: "Codigo", values: void} | {tag: "ParteAutor", values: void} | {tag: "Admin", values: void} | {tag: "Tesoro", values: void};























export interface Client {
  /**
   * Construct and simulate a fondo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * How much is left in a room's sponsorship fund.
   */
  fondo: ({sala, moneda}: {sala: Buffer, moneda: string}, options?: MethodOptions) => Promise<AssembledTransaction<i128>>

  /**
   * Construct and simulate a id_de transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Identifier of a mark: SHA-256 of the author's account followed by the
   * content code. The contract calculates it, so nobody can take
   * someone else's identifier or end up as the author of someone else's submission.
   */
  id_de: ({autor, digest}: {autor: string, digest: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Buffer>>

  /**
   * Construct and simulate a saldo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  saldo: ({autor, moneda}: {autor: string, moneda: string}, options?: MethodOptions) => Promise<AssembledTransaction<i128>>

  /**
   * Construct and simulate a apoyar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Voluntary support of any amount on any active mark of an
   * active work. The artist's share (`parte_autor`, the same as on a
   * mark outside a show) is credited to them (they withdraw it with `cobrar`)
   * and the rest goes to Umbral, which also keeps what is left from
   * rounding. Whoever wrote a reply is not paid.
   */
  apoyar: ({quien, id, moneda, monto}: {quien: string, id: Buffer, moneda: string, monto: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a cobrar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The artist withdraws what they collected in a currency. Returns the amount withdrawn.
   * It works even if the currency is no longer accepted for new payments.
   */
  cobrar: ({autor, moneda}: {autor: string, moneda: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<i128>>>

  /**
   * Construct and simulate a tesoro transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  tesoro: (options?: MethodOptions) => Promise<AssembledTransaction<string>>

  /**
   * Construct and simulate a id_sala transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Identifier of a room: SHA-256 of the bytes "sala", followed by the
   * museum's account (in XDR, as in `id_de`) and by the seed. The prefix
   * separates it from mark identifiers.
   */
  id_sala: ({museo, semilla}: {museo: string, semilla: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Buffer>>

  /**
   * Construct and simulate a llegada transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * When the museum last registered that person's arrival (seconds since 1970).
   * Nothing if it never did, or if it did before contrato-10.
   */
  llegada: ({sala, cuenta}: {sala: Buffer, cuenta: string}, options?: MethodOptions) => Promise<AssembledTransaction<Option<u64>>>

  /**
   * Construct and simulate a moderar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Moderation: Umbral's admin withdraws a mark. It does not delete the
   * record and the notice says it was by moderation. Everything that hangs
   * from that mark (or the whole chain, if it is the root work) stops accepting
   * continuations and supports.
   */
  moderar: ({id}: {id: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a muestra transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * A room's show, if it ever had one.
   */
  muestra: ({sala}: {sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Muestra>>>

  /**
   * Construct and simulate a obtener transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  obtener: ({id}: {id: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<Huella>>>

  /**
   * Construct and simulate a precios transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  precios: ({moneda}: {moneda: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<Precios>>>

  /**
   * Construct and simulate a renovar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Anyone can renew a mark's lifetime so it is not
   * archived for lack of activity. It does not change any datum.
   */
  renovar: ({id}: {id: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a retirar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The author withdraws their mark: it stops accepting comments and supports.
   * The historical record is not deleted.
   */
  retirar: ({autor, id}: {autor: string, id: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a version transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Version of the shape of the stored data. A contract from before
   * this number did not store it: it counts as 1.
   */
  version: (options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a aprobado transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Whether the room's museum approved that artist.
   */
  aprobado: ({sala, artista}: {sala: Buffer, artista: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a comentar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Continues an existing mark. A share of the payment is credited to the
   * artist who opened the work (whatever the level of the chain) and the
   * rest goes to Umbral. Whoever wrote the continued mark is not paid.
   * It fails if the continued mark or the root work were withdrawn.
   * If the work belongs to a room, the museum invited whoever comments, the fund
   * is enough and it is not their own work, the room's fund pays (with the
   * same split) and the continuation is marked as in-person. If
   * any of that is missing, whoever comments pays and the invitation is not spent.
   * `precio_max`: the most whoever signs accepts to pay.
   */
  comentar: ({autor, digest, padre, admite_respuestas, moneda, precio_max}: {autor: string, digest: Buffer, padre: Buffer, admite_respuestas: boolean, moneda: string, precio_max: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a invitada transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Whether an account has an unused invitation in a room.
   */
  invitada: ({sala, cuenta}: {sala: Buffer, cuenta: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a museo_de transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Who opened a room.
   */
  museo_de: ({sala}: {sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<string>>>

  /**
   * Construct and simulate a propuesta transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The pending proposal of a type, if there is one.
   */
  propuesta: ({tipo}: {tipo: TipoCambio}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Propuesta>>>

  /**
   * Construct and simulate a abrir_sala transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * A museum or institution opens its room inside Umbral. The identifier
   * is calculated by the contract from the museum's account and a `semilla`
   * (see `id_sala`), so nobody can take someone else's. It returns it.
   */
  abrir_sala: ({museo, semilla}: {museo: string, semilla: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<Buffer>>>

  /**
   * Construct and simulate a parte_obra transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Artist's share that applies to a work (by its root work) outside
   * a show: the one in force when it was exhibited.
   */
  parte_obra: ({raiz}: {raiz: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a patrocinar transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Anyone (the museum or whoever supports it) puts money in a room's
   * fund. That fund pays each visitor the museum invited for a
   * mark on a work from the room. It never pays for exhibiting works. Loading it does
   * not set how much it can pay: until the museum signs its cap (`fijar_tope_fondo`),
   * the fund pays nothing.
   */
  patrocinar: ({quien, sala, moneda, monto}: {quien: string, sala: Buffer, moneda: string, monto: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a registrada transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Whether the room ever invited that account, whether or not they used the
   * invitation. It does not say when: the coin contract asks for `llegada`.
   */
  registrada: ({sala, cuenta}: {sala: Buffer, cuenta: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a tope_fondo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The most a room's fund pays for a mark on a work
   * in that currency. 0 if the museum has not set it yet.
   */
  tope_fondo: ({sala, moneda}: {sala: Buffer, moneda: string}, options?: MethodOptions) => Promise<AssembledTransaction<i128>>

  /**
   * Construct and simulate a parte_autor transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  parte_autor: (options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a plazo_aviso transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Seconds between proposing a sensitive change and being able to apply it.
   * On testnet it is always 0. The coin contract uses this same period.
   */
  plazo_aviso: (options?: MethodOptions) => Promise<AssembledTransaction<u64>>

  /**
   * Construct and simulate a dejar_huella transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Leaves a new mark (exhibits a work). The price goes to the Umbral museum.
   * **At an in-person UMBRAL ABIERTO it is free** for the museum and for the
   * artists who signed their show (see `expone_gratis`): nothing is charged and
   * the work is recorded in the room. With no room, or with a room with no show
   * in force (exhibition on the web), it costs `precios.huella`.
   * To name a room a real link is required: being its museum or having accepted
   * its show (in progress or about to start); otherwise, `NoAutorizado`. A
   * visitor's registration does not count: the room's fund pays marks on works, never
   * the works themselves.
   * Always returns `false`: until contrato-9 it said whether the fund had paid.
   * The contract calculates the identifier (see `id_de`).
   * `precio_max`: the most whoever signs accepts to pay; if the price
   * rose, it fails instead of charging more. It is not compared if it is free.
   */
  dejar_huella: ({autor, digest, admite_respuestas, moneda, precio_max, sala}: {autor: string, digest: Buffer, admite_respuestas: boolean, moneda: string, precio_max: i128, sala: Option<Buffer>}, options?: MethodOptions) => Promise<AssembledTransaction<Result<boolean>>>

  /**
   * Construct and simulate a obras_gratis transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * How many works were exhibited for free in that show of the room.
   */
  obras_gratis: ({sala, numero}: {sala: Buffer, numero: u32}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a renovar_sala transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Anyone can renew the lifetime of a room and of its show.
   */
  renovar_sala: ({sala}: {sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a abrir_muestra transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Umbral opens a room's show with dates, at its museum's request.
   * While it lasts, each continuation on a work from that room leaves
   * the room `parte_sala_bps` (from 0 to 40%), which is agreed for each
   * show and stays published. The artist never goes below the floor. It starts
   * at most 1 day before today and 365 days after, lasts at most 180
   * days and a room cannot have two shows at once.
   */
  abrir_muestra: ({sala, desde, hasta, parte_sala_bps}: {sala: Buffer, desde: u64, hasta: u64, parte_sala_bps: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a administrador transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  administrador: (options?: MethodOptions) => Promise<AssembledTransaction<string>>

  /**
   * Construct and simulate a aplicar_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Applies the proposed admin, if the period has already passed. The new
   * admin signs it, so the contract is not handed to an account that
   * nobody controls. It deletes the other pending proposals (code, treasury
   * and the artist's share): the new admin starts with no leftovers.
   */
  aplicar_admin: (options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a expone_gratis transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Whether `autor` can exhibit a work in that room for free right now: the room
   * exists, UMBRAL loaded a show for it that is in progress or starts within 30
   * days, that show has not used up its free works (`obras_gratis`, up to 200) and
   * `autor` is the room's museum or an artist the museum approved who signed that
   * same show. Any other case pays the price of exhibiting on the web
   * (`precios.huella`).
   */
  expone_gratis: ({sala, autor}: {sala: Buffer, autor: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a fijar_precios transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Loads or changes a currency's prices. With this the currency becomes accepted.
   */
  fijar_precios: ({moneda, precios}: {moneda: string, precios: Precios}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a quitar_moneda transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Stops accepting a currency for new payments (marks, continuations,
   * supports and sponsorships). It does not touch what is already stored: balances can still
   * be withdrawn and funds can still be withdrawn.
   */
  quitar_moneda: ({moneda}: {moneda: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a renovar_fondo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Anyone can renew the lifetime of a room's fund in a currency.
   */
  renovar_fondo: ({sala, moneda}: {sala: Buffer, moneda: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a renovar_saldo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Anyone can renew the lifetime of an account's balance in a
   * currency. It does not change the amount.
   */
  renovar_saldo: ({autor, moneda}: {autor: string, moneda: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a retirar_fondo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The room's museum withdraws unused money from the fund. It does not go back
   * to whoever sponsored it: it goes to the museum, which decides who to invite.
   */
  retirar_fondo: ({sala, moneda, monto}: {sala: Buffer, moneda: string, monto: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a acepto_muestra transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Whether an artist accepted the show that room has loaded.
   */
  acepto_muestra: ({sala, artista}: {sala: Buffer, artista: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a aplicar_tesoro transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Applies the proposed treasury, if the period has already passed. Only the admin.
   */
  aplicar_tesoro: (options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a cerrar_muestra transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Closes a room's show now (in progress or about to start). The room's
   * museum or the admin signs it. Agreements signed with that
   * show stop counting on their own and the room can open another right away.
   */
  cerrar_muestra: ({quien, sala}: {quien: string, sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a proponer_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Proposes a new admin (for example, a multisig account).
   */
  proponer_admin: ({nuevo}: {nuevo: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

  /**
   * Construct and simulate a aceptar_muestra transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The artist accepts, with their signature, the split of a room's show
   * for their works in that room. Without this signature, their works keep the
   * usual split even if the room is in a show. `numero`, `desde`,
   * `hasta` and `parte_sala_bps` are the show the artist saw: if they do not
   * match, it fails.
   * The room's museum has to have approved them first (`aprobar_artista`).
   */
  aceptar_muestra: ({artista, sala, numero, desde, hasta, parte_sala_bps}: {artista: string, sala: Buffer, numero: u32, desde: u64, hasta: u64, parte_sala_bps: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a aprobar_artista transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The room's museum approves an artist to join its shows. Without this
   * approval, `aceptar_muestra` fails with `NoAutorizado`. The museum can revoke
   * it whenever it wants with `revocar_artista`.
   */
  aprobar_artista: ({sala, artista}: {sala: Buffer, artista: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a proponer_tesoro transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Proposes a new account for Umbral's treasury.
   */
  proponer_tesoro: ({nuevo}: {nuevo: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

  /**
   * Construct and simulate a renovar_acuerdo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Anyone can renew the lifetime of an artist's agreement with a
   * room's show: until the end of that show, and at least the
   * usual lifetime.
   */
  renovar_acuerdo: ({sala, artista}: {sala: Buffer, artista: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a revocar_artista transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The room's museum stops approving an artist and cancels their agreement with
   * the show, if they had one. From that moment they cannot accept the room's shows
   * or name it on new works, and marks on their works in the room go back to the
   * usual split. What was already credited does not change: the artist's and the
   * room's balances are withdrawn as always. Their works stay in the room, so the
   * room's fund still pays its guests' marks on them. It fails with `NoExiste` if the artist
   * had neither approval nor agreement.
   */
  revocar_artista: ({sala, artista}: {sala: Buffer, artista: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a fijar_tope_fondo transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The room's museum sets the most its fund pays for a mark
   * in that currency. If the price rises above that
   * cap, the fund stops paying until the museum accepts it: nobody else
   * can make the fund pay a price the museum did not see. With
   * a cap of 0 the fund is paused.
   */
  fijar_tope_fondo: ({sala, moneda, tope}: {sala: Buffer, moneda: string, tope: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a salir_de_muestra transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The artist leaves a room's show they had accepted. From
   * that moment their works in that room go back to the usual split. They can
   * accept it again with `aceptar_muestra`. It fails if they have no agreement.
   */
  salir_de_muestra: ({artista, sala}: {artista: string, sala: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a registrar_llegada transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The museum that opened the room registers a person's arrival at the
   * in-person event: the one who showed their QR at the entrance. That registration
   * is what later lets them receive the "Estuve ahí" coin (see
   * `llegada`). While it is unused, the room's fund also pays them
   * a mark on a work from the room (that is not their own), once per
   * registration (see `invitada`). It does not let them exhibit in the room. Only the museum
   * decides who it registers, so nobody can empty the fund by creating
   * accounts. A registration already used can be renewed for another event, and
   * one that is still unused can be registered again after a day: it stays a single
   * invitation and only the arrival date changes (see `llegada`).
   */
  registrar_llegada: ({sala, cuenta}: {sala: Buffer, cuenta: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a cancelar_propuesta transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The admin cancels a pending proposal.
   */
  cancelar_propuesta: ({tipo}: {tipo: TipoCambio}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a comentar_con_monto transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Like `comentar`, but whoever signs chooses how much they pay: the price is the
   * minimum and the whole amount is split the same way. If the room's fund pays,
   * it covers the price and the difference comes from whoever signs.
   */
  comentar_con_monto: ({autor, digest, padre, admite_respuestas, moneda, monto}: {autor: string, digest: Buffer, padre: Buffer, admite_respuestas: boolean, moneda: string, monto: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a aplicar_parte_autor transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Applies the proposed artist's share, if the period has already passed. Balances
   * already recorded do not change.
   */
  aplicar_parte_autor: (options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a proponer_parte_autor transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Proposes changing the share the artist receives. Never below the floor.
   */
  proponer_parte_autor: ({parte_autor_bps}: {parte_autor_bps: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

  /**
   * Construct and simulate a aplicar_actualizacion transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Applies the proposed update, if the period has already passed. Without losing
   * marks, balances or funds. Only the admin.
   */
  aplicar_actualizacion: (options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a proponer_actualizacion transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Proposes replacing the contract code with one already uploaded to the network.
   * Returns from when it can be applied.
   */
  proponer_actualizacion: ({wasm_hash}: {wasm_hash: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
        /** Constructor/Initialization Args for the contract's `__constructor` method */
        {admin, tesoro, parte_autor_bps, plazo_aviso}: {admin: string, tesoro: string, parte_autor_bps: u32, plazo_aviso: u64},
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
    return ContractClient.deploy({admin, tesoro, parte_autor_bps, plazo_aviso}, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAAFwAAADlUaGVyZSBpcyBhbHJlYWR5IGEgbWFyayAob3IgYSByb29tKSB3aXRoIHRoYXQgaWRlbnRpZmllci4AAAAAAAAIWWFFeGlzdGUAAAABAAAAMVRoZXJlIGlzIG5vIG1hcmsgKG9yIGRhdHVtKSB3aXRoIHRoYXQgaWRlbnRpZmllci4AAAAAAAAITm9FeGlzdGUAAAACAAAAN1RoZSBtYXJrLCBvciB0aGUgcm9vdCB3b3JrIG9mIGl0cyBjaGFpbiwgd2FzIHdpdGhkcmF3bi4AAAAACFJldGlyYWRhAAAAAwAAADBUaGUgYXV0aG9yIGRvZXMgbm90IGFsbG93IGNvbW1lbnRzIG9uIHRoYXQgbWFyay4AAAASTm9BZG1pdGVSZXNwdWVzdGFzAAAAAAAEAAAAI1RoYXQgY3VycmVuY3kgaGFzIG5vIHByaWNlcyBsb2FkZWQuAAAAABBNb25lZGFOb0FjZXB0YWRhAAAABQAAADRUaGUgYW1vdW50IG9mIGEgc3VwcG9ydCBoYXMgdG8gYmUgZ3JlYXRlciB0aGFuIHplcm8uAAAADU1vbnRvSW52YWxpZG8AAAAAAAAGAAAAIFRoZXJlIGlzIG5vIGJhbGFuY2UgdG8gd2l0aGRyYXcuAAAADk5hZGFQYXJhQ29icmFyAAAAAAAHAAAAHE9ubHkgdGhlIGF1dGhvciBjYW4gZG8gdGhpcy4AAAALTm9Fc0VsQXV0b3IAAAAACAAAAD1UaGUgYXJ0aXN0J3MgcGVyY2VudGFnZSBoYXMgdG8gYmUgYmV0d2VlbiB0aGUgZmxvb3IgYW5kIDEwMCUuAAAAAAAAElBvcmNlbnRhamVJbnZhbGlkbwAAAAAACQAAACRBIHByaWNlIGhhcyB0byBiZSBncmVhdGVyIHRoYW4gemVyby4AAAAOUHJlY2lvSW52YWxpZG8AAAAAAAoAAAAcQSBzdW0gd2VudCBwYXN0IHRoZSBtYXhpbXVtLgAAAAhEZXNib3JkZQAAAAsAAAAmVGhlcmUgaXMgbm8gcm9vbSB3aXRoIHRoYXQgaWRlbnRpZmllci4AAAAAAAxTYWxhTm9FeGlzdGUAAAAMAAAAO1RoYXQgYWNjb3VudCBhbHJlYWR5IGhhcyBhbiB1bnVzZWQgaW52aXRhdGlvbiBpbiB0aGF0IHJvb20uAAAAAApZYUludml0YWRhAAAAAAANAAAAQ1RoZSBjdXJyZW50IHByaWNlIGlzIGhpZ2hlciB0aGFuIHRoZSBtYXhpbXVtIHdob2V2ZXIgcGF5cyBhY2NlcHRlZC4AAAAADlByZWNpb1N1cGVyYWRvAAAAAAAOAAAAvVRoZSBzaG93J3MgZGF0ZXMgZG8gbm90IHdvcms6IGl0IGlzIGFscmVhZHkgb3ZlciwgaXQgc3RhcnRzIHRvbyBmYXIgYXdheSwgaXQgbGFzdHMKbW9yZSB0aGFuIDE4MCBkYXlzLCB0aGUgcm9vbSBoYXMgYW5vdGhlciB0aGF0IGhhcyBub3QgZW5kZWQgeWV0LCBvciB0aGVyZSBpcyBubwpzaG93IGluIHByb2dyZXNzIHRvIGNsb3NlLgAAAAAAAA9NdWVzdHJhSW52YWxpZGEAAAAADwAAADJUaGUgcm9vbSdzIGZ1bmQgaXMgbm90IGVub3VnaCBmb3IgdGhhdCB3aXRoZHJhd2FsLgAAAAAAEUZvbmRvSW5zdWZpY2llbnRlAAAAAAAAEAAAADdUaGUgbm90aWNlIHBlcmlvZCBoYXMgdG8gYmUgYmV0d2VlbiAxIGhvdXIgYW5kIDkwIGRheXMuAAAAAA1QbGF6b0ludmFsaWRvAAAAAAAAEQAAADZUaGUgbm90aWNlIHBlcmlvZCBvZiB0aGF0IHByb3Bvc2FsIGhhcyBub3QgcGFzc2VkIHlldC4AAAAAAA9QbGF6b05vQ3VtcGxpZG8AAAAAEgAAACpUaGVyZSBpcyBubyBwZW5kaW5nIHByb3Bvc2FsIG9mIHRoYXQgdHlwZS4AAAAAAA5Ob0hheVByb3B1ZXN0YQAAAAAAEwAAABxUaGF0IGFjY291bnQgY2Fubm90IGRvIHRoaXMuAAAADE5vQXV0b3JpemFkbwAAABQAAABIVGhlIHByb3Bvc2FsIGV4cGlyZWQgd2l0aG91dCBiZWluZyBhcHBsaWVkOiBpdCBoYXMgdG8gYmUgcHJvcG9zZWQgYWdhaW4uAAAAEFByb3B1ZXN0YVZlbmNpZGEAAAAVAAAANFRoYXQgY2hhaW4gb2YgcmVwbGllcyBpcyBhbHJlYWR5IGFzIGxvbmcgYXMgYWxsb3dlZC4AAAAOQ2FkZW5hTXV5TGFyZ2EAAAAAABYAAAA6QSBkYXR1bSB0aGUgY29udHJhY3Qgc3RvcmVzIHdoZW4gaXQgaXMgY3JlYXRlZCBpcyBtaXNzaW5nLgAAAAAACUZhbHRhRGF0bwAAAAAAABc=",
        "AAAABQAAAAAAAAAAAAAABUNvYnJvAAAAAAAAAQAAAAVjb2JybwAAAAAAAAMAAAAAAAAABWF1dG9yAAAAAAAAEwAAAAEAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAAAAAAAAAAABW1vbnRvAAAAAAAACwAAAAAAAAAC",
        "AAAAAgAAACZBIHNlbnNpdGl2ZSBjaGFuZ2Ugd2l0aCBpdHMgbmV3IHZhbHVlLgAAAAAAAAAAAAZDYW1iaW8AAAAAAAQAAAABAAAANkhhc2ggb2YgdGhlIG5ldyBjb2RlLCBhbHJlYWR5IHVwbG9hZGVkIHRvIHRoZSBuZXR3b3JrLgAAAAAABkNvZGlnbwAAAAAAAQAAA+4AAAAgAAAAAQAAACpOZXcgc2hhcmUgZm9yIHRoZSBhcnRpc3QsIGluIGJhc2lzIHBvaW50cy4AAAAAAApQYXJ0ZUF1dG9yAAAAAAABAAAABAAAAAEAAAAZQWNjb3VudCBvZiB0aGUgbmV3IGFkbWluLgAAAAAAAAVBZG1pbgAAAAAAAAEAAAATAAAAAQAAABxBY2NvdW50IG9mIHRoZSBuZXcgdHJlYXN1cnkuAAAABlRlc29ybwAAAAAAAQAAABM=",
        "AAAAAQAAAAAAAAAAAAAABkh1ZWxsYQAAAAAADAAAAAAAAAAGYWN0aXZhAAAAAAABAAAAAAAAABFhZG1pdGVfcmVzcHVlc3RhcwAAAAAAAAEAAAAmTnVtYmVyIG9mIHZvbHVudGFyeSBzdXBwb3J0cyByZWNlaXZlZC4AAAAAAAZhcG95b3MAAAAAAAQAAACWV2hvZXZlciBvcGVuZWQgdGhlIHdvcmsgdGhpcyBtYXJrIGRlc2NlbmRzIGZyb20uIE9uIHRoZSBvcmlnaW5hbAp3b3JrIGl0IGlzIHRoZSBzYW1lIGF1dGhvci4gVGhleSBhcmUgdGhlIG9ubHkgb25lIHdobyBpcyBwYWlkLCBhbG9uZyB0aGUgd2hvbGUgY2hhaW4uAAAAAAAHYXJ0aXN0YQAAAAATAAAAAAAAAAVhdXRvcgAAAAAAABMAAAAjTGVkZ2VyIGRhdGUgd2hlbiBpdCB3YXMgcmVnaXN0ZXJlZC4AAAAABmNyZWFkYQAAAAAABgAAAEFTSEEtMjU2IG9mIHRoZSBleGFjdCBkb2N1bWVudC4gVGhlIGNvbnRlbnQgbGl2ZXMgb2ZmIHRoZSBuZXR3b3JrLgAAAAAAAAZkaWdlc3QAAAAAA+4AAAAgAAAAL01hcmsgaXQgd2FzIGJvcm4gZnJvbSwgaWYgaXQgaXMgYSBjb250aW51YXRpb24uAAAAAAVwYWRyZQAAAAAAA+gAAAPuAAAAIAAAAL5gdHJ1ZWAgb25seSBpZiB0aGUgcm9vbSdzIGZ1bmQgcGFpZCBpdCBiZWNhdXNlIG9mIGFuIGludml0YXRpb24gZnJvbSB0aGUKbXVzZXVtOiBwcm9vZiB0aGF0IHRoZSBwZXJzb24gd2FzIHRoZXJlLiBTaW5jZSBjb250cmF0by0xMCBvbmx5IG1hcmtzIG9uIHdvcmtzCmNhbiBoYXZlIGl0OyBiZWZvcmUsIGEgd29yayBjb3VsZCB0b28uAAAAAAAKcHJlc2VuY2lhbAAAAAAAAQAAAKFXb3JrIHRoZSBjaGFpbiBzdGFydGVkIHdpdGguIE9uIHRoZSBvcmlnaW5hbCB3b3JrIGl0IGlzIGl0cyBvd24KaWRlbnRpZmllci4gSWYgdGhlIHJvb3QgaXMgd2l0aGRyYXduLCB0aGUgd2hvbGUgY2hhaW4gc3RvcHMgYWNjZXB0aW5nCmNvbnRpbnVhdGlvbnMgYW5kIHN1cHBvcnRzLgAAAAAAAARyYWl6AAAD7gAAACAAAAAAAAAACnJlc3B1ZXN0YXMAAAAAAAQAAAAwTXVzZXVtIHJvb20gaXQgYmVsb25ncyB0bywgaWYgaXQgYmVsb25ncyB0byBvbmUuAAAABHNhbGEAAAPoAAAD7gAAACA=",
        "AAAABQAAAJ9UaGUgY29udHJhY3Qgd2FzIGNyZWF0ZWQ6IHdobyBhZG1pbmlzdGVycyBpdCwgd2hlcmUgVW1icmFsJ3Mgc2hhcmUgZ29lcywgd2hhdApzaGFyZSB0aGUgYXJ0aXN0IHJlY2VpdmVzIGFuZCBob3cgbXVjaCBub3RpY2UgaXMgZ2l2ZW4gYmVmb3JlIGEgc2Vuc2l0aXZlIGNoYW5nZS4AAAAAAAAAAAZDcmVhZG8AAAAAAAEAAAAGY3JlYWRvAAAAAAAEAAAAAAAAAAVhZG1pbgAAAAAAABMAAAAAAAAAAAAAAAZ0ZXNvcm8AAAAAABMAAAAAAAAAAAAAAA9wYXJ0ZV9hdXRvcl9icHMAAAAABAAAAAAAAAAAAAAAC3BsYXpvX2F2aXNvAAAAAAYAAAAAAAAAAg==",
        "AAAAAQAAADtBIHJvb20ncyBzaG93IHdpdGggZGF0ZXMuIFRoZSBkYXRlcyBhcmUgc2Vjb25kcyBzaW5jZSAxOTcwLgAAAAAAAAAAB011ZXN0cmEAAAAABAAAAAAAAAAFZGVzZGUAAAAAAAAGAAAAAAAAAAVoYXN0YQAAAAAAAAYAAACPT3BlbmluZyBudW1iZXIgaW4gdGhhdCByb29tICgxLCAyLCAzLi4uKS4gSXQgZ29lcyB1cCBldmVyeSB0aW1lIGEKc2hvdyBpcyBvcGVuZWQsIHNvIHJlb3BlbmluZyBhbiBpZGVudGljYWwgb25lIGRvZXMgbm90IHJldml2ZSBvbGQgYWdyZWVtZW50cy4AAAAABm51bWVybwAAAAAABAAAAENTaGFyZSBvZiBlYWNoIGNvbnRpbnVhdGlvbiB0aGF0IHRoZSByb29tIHJlY2VpdmVzLCBpbiBiYXNpcyBwb2ludHMuAAAAAA5wYXJ0ZV9zYWxhX2JwcwAAAAAABA==",
        "AAAAAQAAAENQcmljZXMgaW4gdGhlIGN1cnJlbmN5J3MgbWluaW11bSB1bml0ICg3IGRlY2ltYWxzIGluIFhMTSBhbmQgVVNEQykuAAAAAAAAAAAHUHJlY2lvcwAAAAACAAAAAAAAAApjb21lbnRhcmlvAAAAAAALAAAAAAAAAAZodWVsbGEAAAAAAAs=",
        "AAAAAQAAAGBBIHByb3Bvc2VkIGNoYW5nZSBhbmQgYmV0d2VlbiB3aGljaCBkYXRlcyBpdCBjYW4gYmUgYXBwbGllZCAoc2Vjb25kcyBzaW5jZQoxOTcwLCBib3RoIGluY2x1ZGVkKS4AAAAAAAAACVByb3B1ZXN0YQAAAAAAAAMAAAAAAAAAD2FwbGljYWJsZV9kZXNkZQAAAAAGAAAAAAAAAA9hcGxpY2FibGVfaGFzdGEAAAAABgAAAAAAAAAGY2FtYmlvAAAAAAfQAAAABkNhbWJpbwAA",
        "AAAAAgAAAElUeXBlIG9mIHNlbnNpdGl2ZSBjaGFuZ2UuIFRoZXJlIGlzIGF0IG1vc3Qgb25lIHBlbmRpbmcgcHJvcG9zYWwgcGVyIHR5cGUuAAAAAAAAAAAAAApUaXBvQ2FtYmlvAAAAAAAEAAAAAAAAAAAAAAAGQ29kaWdvAAAAAAAAAAAAAAAAAApQYXJ0ZUF1dG9yAAAAAAAAAAAAAAAAAAVBZG1pbgAAAAAAAAAAAAAAAAAABlRlc29ybwAA",
        "AAAABQAAAEZBIHJvb20ncyBmdW5kIHBhaWQgdGhlIG1hcmsgb3IgdGhlIGNvbnRpbnVhdGlvbiBvZiBhbiBpbnZpdGVkIGFjY291bnQuAAAAAAAAAAAACkZvbmRvVXNhZG8AAAAAAAEAAAALZm9uZG9fdXNhZG8AAAAABAAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAQAAAAAAAAAGY3VlbnRhAAAAAAATAAAAAAAAAAAAAAAGbW9uZWRhAAAAAAATAAAAAAAAAAAAAAAFbW9udG8AAAAAAAALAAAAAAAAAAI=",
        "AAAABQAAAC9BIG1hcmsgb2YgYW55IGFtb3VudDogaG93IG11Y2ggd2FzIHBhaWQgZm9yIGl0LgAAAAAAAAAAC01hcmNhRGVqYWRhAAAAAAEAAAAMbWFyY2FfZGVqYWRhAAAAAwAAAAAAAAACaWQAAAAAA+4AAAAgAAAAAQAAAAAAAAAGbW9uZWRhAAAAAAATAAAAAAAAAAAAAAAFbW9udG8AAAAAAAALAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAAC1NhbGFBYmllcnRhAAAAAAEAAAAMc2FsYV9hYmllcnRhAAAAAgAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAQAAAAAAAAAFbXVzZW8AAAAAAAATAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAADEh1ZWxsYURlamFkYQAAAAEAAAANaHVlbGxhX2RlamFkYQAAAAAAAAYAAAAAAAAAAmlkAAAAAAPuAAAAIAAAAAEAAAAAAAAABWF1dG9yAAAAAAAAEwAAAAAAAAAAAAAAB2FydGlzdGEAAAAAEwAAAAAAAAAAAAAABmRpZ2VzdAAAAAAD7gAAACAAAAAAAAAAAAAAAAVwYWRyZQAAAAAAA+gAAAPuAAAAIAAAAAAAAAAAAAAABHNhbGEAAAPoAAAD7gAAACAAAAAAAAAAAg==",
        "AAAABQAAAAAAAAAAAAAADUZvbmRvUmV0aXJhZG8AAAAAAAABAAAADmZvbmRvX3JldGlyYWRvAAAAAAAEAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAAAAAAAAVtdXNlbwAAAAAAABMAAAAAAAAAAAAAAAZtb25lZGEAAAAAABMAAAAAAAAAAAAAAAVtb250bwAAAAAAAAsAAAAAAAAAAg==",
        "AAAABQAAAAAAAAAAAAAADUh1ZWxsYUFwb3lhZGEAAAAAAAABAAAADmh1ZWxsYV9hcG95YWRhAAAAAAAEAAAAAAAAAAJpZAAAAAAD7gAAACAAAAABAAAAAAAAAAVxdWllbgAAAAAAABMAAAAAAAAAAAAAAAZtb25lZGEAAAAAABMAAAAAAAAAAAAAAAVtb250bwAAAAAAAAsAAAAAAAAAAg==",
        "AAAABQAAAH5BIGN1cnJlbmN5IHN0b3BwZWQgYmVpbmcgYWNjZXB0ZWQgZm9yIG5ldyBwYXltZW50cy4gQmFsYW5jZXMgYW5kIGZ1bmRzIGFscmVhZHkKc3RvcmVkIGluIHRoYXQgY3VycmVuY3kgY2FuIHN0aWxsIGJlIHdpdGhkcmF3bi4AAAAAAAAAAAANTW9uZWRhUXVpdGFkYQAAAAAAAAEAAAAObW9uZWRhX3F1aXRhZGEAAAAAAAEAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAEAAAAC",
        "AAAABQAAADZBIHNlbnNpdGl2ZSBjaGFuZ2UgdGhhdCBoYWQgYmVlbiBwcm9wb3NlZCB3YXMgYXBwbGllZC4AAAAAAAAAAAAOQ2FtYmlvQXBsaWNhZG8AAAAAAAEAAAAPY2FtYmlvX2FwbGljYWRvAAAAAAEAAAAAAAAABmNhbWJpbwAAAAAH0AAAAAZDYW1iaW8AAAAAAAAAAAAC",
        "AAAABQAAAAAAAAAAAAAADkh1ZWxsYVJldGlyYWRhAAAAAAABAAAAD2h1ZWxsYV9yZXRpcmFkYQAAAAACAAAAAAAAAAJpZAAAAAAD7gAAACAAAAABAAAARWB0cnVlYCBpZiBVbWJyYWwncyBtb2RlcmF0aW9uIHdpdGhkcmV3IGl0LCBgZmFsc2VgIGlmIGl0cyBhdXRob3IgZGlkLgAAAAAAAA5wb3JfbW9kZXJhY2lvbgAAAAAAAQAAAAAAAAAC",
        "AAAABQAAAGlBIHJvb20gaGFzIGEgc2hvdyB3aXRoIGRhdGVzOiB3aGlsZSBpdCBsYXN0cywgaXQgcmVjZWl2ZXMgYSBzaGFyZSBvZgplYWNoIGNvbnRpbnVhdGlvbiBtYWRlIG9uIGl0cyB3b3Jrcy4AAAAAAAAAAAAADk11ZXN0cmFBYmllcnRhAAAAAAABAAAAD211ZXN0cmFfYWJpZXJ0YQAAAAAFAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAAAAAAAAZudW1lcm8AAAAAAAQAAAAAAAAAAAAAAAVkZXNkZQAAAAAAAAYAAAAAAAAAAAAAAAVoYXN0YQAAAAAAAAYAAAAAAAAAAAAAAA5wYXJ0ZV9zYWxhX2JwcwAAAAAABAAAAAAAAAAC",
        "AAAABQAAAGBBIHJvb20ncyBzaG93IHdhcyBjbG9zZWQgZWFybHkuIGBxdWllbmAgaXMgdGhlIG11c2V1bSBvciB0aGUKYWRtaW47IGBoYXN0YWAgaXMgdGhlIG5ldyBlbmQgZGF0ZS4AAAAAAAAADk11ZXN0cmFDZXJyYWRhAAAAAAABAAAAD211ZXN0cmFfY2VycmFkYQAAAAADAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAAAAAAAAVxdWllbgAAAAAAABMAAAAAAAAAAAAAAAVoYXN0YQAAAAAAAAYAAAAAAAAAAg==",
        "AAAABQAAAAAAAAAAAAAADlByZWNpb3NGaWphZG9zAAAAAAABAAAAD3ByZWNpb3NfZmlqYWRvcwAAAAADAAAAAAAAAAZtb25lZGEAAAAAABMAAAABAAAAAAAAAAZodWVsbGEAAAAAAAsAAAAAAAAAAAAAAApjb21lbnRhcmlvAAAAAAALAAAAAAAAAAI=",
        "AAAABQAAADVBIHJvb20ncyBtdXNldW0gYXBwcm92ZWQgYW4gYXJ0aXN0IHRvIGpvaW4gaXRzIHNob3dzLgAAAAAAAAAAAAAPQXJ0aXN0YUFwcm9iYWRvAAAAAAEAAAAQYXJ0aXN0YV9hcHJvYmFkbwAAAAIAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAEAAAAAAAAAB2FydGlzdGEAAAAAEwAAAAEAAAAC",
        "AAAABQAAAJFBIHJvb20ncyBtdXNldW0gc3RvcHBlZCBhcHByb3ZpbmcgYW4gYXJ0aXN0LiBgYWN1ZXJkb19hbnVsYWRvYCBpcyBgdHJ1ZWAgaWYgdGhleQphbHNvIGhhZCBhbiBhZ3JlZW1lbnQgd2l0aCB0aGUgcm9vbSdzIHNob3cgYW5kIGl0IHdhcyBjYW5jZWxsZWQuAAAAAAAAAAAAAA9BcnRpc3RhUmV2b2NhZG8AAAAAAQAAABBhcnRpc3RhX3Jldm9jYWRvAAAAAwAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAQAAAAAAAAAHYXJ0aXN0YQAAAAATAAAAAQAAAAAAAAAPYWN1ZXJkb19hbnVsYWRvAAAAAAEAAAAAAAAAAg==",
        "AAAABQAAAGNBIHNlbnNpdGl2ZSBjaGFuZ2Ugd2FzIHByb3Bvc2VkLiBJdCBjYW4gYmUgYXBwbGllZCBiZXR3ZWVuIGBhcGxpY2FibGVfZGVzZGVgCmFuZCBgYXBsaWNhYmxlX2hhc3RhYC4AAAAAAAAAAA9DYW1iaW9Qcm9wdWVzdG8AAAAAAQAAABBjYW1iaW9fcHJvcHVlc3RvAAAAAwAAAAAAAAAGY2FtYmlvAAAAAAfQAAAABkNhbWJpbwAAAAAAAAAAAAAAAAAPYXBsaWNhYmxlX2Rlc2RlAAAAAAYAAAAAAAAAAAAAAA9hcGxpY2FibGVfaGFzdGEAAAAABgAAAAAAAAAC",
        "AAAABQAAAD5BbiBhcnRpc3QgYWNjZXB0ZWQgdGhlIHNwbGl0IG9mIGEgcm9vbSdzIHNob3cgZm9yIHRoZWlyIHdvcmtzLgAAAAAAAAAAAA9NdWVzdHJhQWNlcHRhZGEAAAAAAQAAABBtdWVzdHJhX2FjZXB0YWRhAAAABQAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAQAAAAAAAAAHYXJ0aXN0YQAAAAATAAAAAAAAAAAAAAAGbnVtZXJvAAAAAAAEAAAAAAAAAAAAAAAFZGVzZGUAAAAAAAAGAAAAAAAAAAAAAAAOcGFydGVfc2FsYV9icHMAAAAAAAQAAAAAAAAAAg==",
        "AAAABQAAAAAAAAAAAAAAD1NhbGFQYXRyb2NpbmFkYQAAAAABAAAAEHNhbGFfcGF0cm9jaW5hZGEAAAAEAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAAAAAAAAVxdWllbgAAAAAAABMAAAAAAAAAAAAAAAZtb25lZGEAAAAAABMAAAAAAAAAAAAAAAVtb250bwAAAAAAAAsAAAAAAAAAAg==",
        "AAAABQAAADRBIHNoYXJlIG9mIGEgcGF5bWVudCB3YXMgcmVjb3JkZWQgaW4gc29tZW9uZSdzIG5hbWUuAAAAAAAAAA9TYWxkb0FjcmVkaXRhZG8AAAAAAQAAABBzYWxkb19hY3JlZGl0YWRvAAAAAwAAAAAAAAAMYmVuZWZpY2lhcmlvAAAAEwAAAAEAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAAAAAAAAAAABW1vbnRvAAAAAAAACwAAAAAAAAAC",
        "AAAABQAAAFxUaGUgbXVzZXVtIHNldCB0aGUgbW9zdCBpdHMgcm9vbSdzIGZ1bmQgcGF5cyBmb3IgZWFjaCBtYXJrIG9yCmNvbnRpbnVhdGlvbiBpbiB0aGF0IGN1cnJlbmN5LgAAAAAAAAAPVG9wZUZvbmRvRmlqYWRvAAAAAAEAAAARdG9wZV9mb25kb19maWphZG8AAAAAAAADAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAAAAAAAAZtb25lZGEAAAAAABMAAAAAAAAAAAAAAAR0b3BlAAAACwAAAAAAAAAC",
        "AAAABQAAAD9BbiBhcnRpc3QgbGVmdCBhIHJvb20ncyBzaG93OiB0aGVpciBhZ3JlZW1lbnQgbm8gbG9uZ2VyIGNvdW50cy4AAAAAAAAAABFNdWVzdHJhQWJhbmRvbmFkYQAAAAAAAAEAAAASbXVlc3RyYV9hYmFuZG9uYWRhAAAAAAACAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAAAAAAAAdhcnRpc3RhAAAAABMAAAAAAAAAAg==",
        "AAAABQAAADJBIHJvb20ncyBtdXNldW0gaW52aXRlZCBhIHZpc2l0b3IgdG8gbGVhdmUgYSBtYXJrLgAAAAAAAAAAABFWaXNpdGFudGVJbnZpdGFkbwAAAAAAAAEAAAASdmlzaXRhbnRlX2ludml0YWRvAAAAAAACAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAAAAAAAAZjdWVudGEAAAAAABMAAAAAAAAAAg==",
        "AAAABQAAACpBIHByb3Bvc2VkIHNlbnNpdGl2ZSBjaGFuZ2Ugd2FzIGNhbmNlbGxlZC4AAAAAAAAAAAASUHJvcHVlc3RhQ2FuY2VsYWRhAAAAAAABAAAAE3Byb3B1ZXN0YV9jYW5jZWxhZGEAAAAAAQAAAAAAAAAGY2FtYmlvAAAAAAfQAAAABkNhbWJpbwAAAAAAAAAAAAI=",
        "AAAAAAAAAC5Ib3cgbXVjaCBpcyBsZWZ0IGluIGEgcm9vbSdzIHNwb25zb3JzaGlwIGZ1bmQuAAAAAAAFZm9uZG8AAAAAAAACAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAEAAAAL",
        "AAAAAAAAANJJZGVudGlmaWVyIG9mIGEgbWFyazogU0hBLTI1NiBvZiB0aGUgYXV0aG9yJ3MgYWNjb3VudCBmb2xsb3dlZCBieSB0aGUKY29udGVudCBjb2RlLiBUaGUgY29udHJhY3QgY2FsY3VsYXRlcyBpdCwgc28gbm9ib2R5IGNhbiB0YWtlCnNvbWVvbmUgZWxzZSdzIGlkZW50aWZpZXIgb3IgZW5kIHVwIGFzIHRoZSBhdXRob3Igb2Ygc29tZW9uZSBlbHNlJ3Mgc3VibWlzc2lvbi4AAAAAAAVpZF9kZQAAAAAAAAIAAAAAAAAABWF1dG9yAAAAAAAAEwAAAAAAAAAGZGlnZXN0AAAAAAPuAAAAIAAAAAEAAAPuAAAAIA==",
        "AAAAAAAAAAAAAAAFc2FsZG8AAAAAAAACAAAAAAAAAAVhdXRvcgAAAAAAABMAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAEAAAAL",
        "AAAAAAAAATBWb2x1bnRhcnkgc3VwcG9ydCBvZiBhbnkgYW1vdW50IG9uIGFueSBhY3RpdmUgbWFyayBvZiBhbgphY3RpdmUgd29yay4gVGhlIGFydGlzdCdzIHNoYXJlIChgcGFydGVfYXV0b3JgLCB0aGUgc2FtZSBhcyBvbiBhCm1hcmsgb3V0c2lkZSBhIHNob3cpIGlzIGNyZWRpdGVkIHRvIHRoZW0gKHRoZXkgd2l0aGRyYXcgaXQgd2l0aCBgY29icmFyYCkKYW5kIHRoZSByZXN0IGdvZXMgdG8gVW1icmFsLCB3aGljaCBhbHNvIGtlZXBzIHdoYXQgaXMgbGVmdCBmcm9tCnJvdW5kaW5nLiBXaG9ldmVyIHdyb3RlIGEgcmVwbHkgaXMgbm90IHBhaWQuAAAABmFwb3lhcgAAAAAABAAAAAAAAAAFcXVpZW4AAAAAAAATAAAAAAAAAAJpZAAAAAAD7gAAACAAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAAAAAAFbW9udG8AAAAAAAALAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAJtUaGUgYXJ0aXN0IHdpdGhkcmF3cyB3aGF0IHRoZXkgY29sbGVjdGVkIGluIGEgY3VycmVuY3kuIFJldHVybnMgdGhlIGFtb3VudCB3aXRoZHJhd24uCkl0IHdvcmtzIGV2ZW4gaWYgdGhlIGN1cnJlbmN5IGlzIG5vIGxvbmdlciBhY2NlcHRlZCBmb3IgbmV3IHBheW1lbnRzLgAAAAAGY29icmFyAAAAAAACAAAAAAAAAAVhdXRvcgAAAAAAABMAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAEAAAPpAAAACwAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAAAAAAAGdGVzb3JvAAAAAAAAAAAAAQAAABM=",
        "AAAAAAAAAKtJZGVudGlmaWVyIG9mIGEgcm9vbTogU0hBLTI1NiBvZiB0aGUgYnl0ZXMgInNhbGEiLCBmb2xsb3dlZCBieSB0aGUKbXVzZXVtJ3MgYWNjb3VudCAoaW4gWERSLCBhcyBpbiBgaWRfZGVgKSBhbmQgYnkgdGhlIHNlZWQuIFRoZSBwcmVmaXgKc2VwYXJhdGVzIGl0IGZyb20gbWFyayBpZGVudGlmaWVycy4AAAAAB2lkX3NhbGEAAAAAAgAAAAAAAAAFbXVzZW8AAAAAAAATAAAAAAAAAAdzZW1pbGxhAAAAA+4AAAAgAAAAAQAAA+4AAAAg",
        "AAAAAAAAAIVXaGVuIHRoZSBtdXNldW0gbGFzdCByZWdpc3RlcmVkIHRoYXQgcGVyc29uJ3MgYXJyaXZhbCAoc2Vjb25kcyBzaW5jZSAxOTcwKS4KTm90aGluZyBpZiBpdCBuZXZlciBkaWQsIG9yIGlmIGl0IGRpZCBiZWZvcmUgY29udHJhdG8tMTAuAAAAAAAAB2xsZWdhZGEAAAAAAgAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAAAAAAZjdWVudGEAAAAAABMAAAABAAAD6AAAAAY=",
        "AAAAAAAAAPJNb2RlcmF0aW9uOiBVbWJyYWwncyBhZG1pbiB3aXRoZHJhd3MgYSBtYXJrLiBJdCBkb2VzIG5vdCBkZWxldGUgdGhlCnJlY29yZCBhbmQgdGhlIG5vdGljZSBzYXlzIGl0IHdhcyBieSBtb2RlcmF0aW9uLiBFdmVyeXRoaW5nIHRoYXQgaGFuZ3MKZnJvbSB0aGF0IG1hcmsgKG9yIHRoZSB3aG9sZSBjaGFpbiwgaWYgaXQgaXMgdGhlIHJvb3Qgd29yaykgc3RvcHMgYWNjZXB0aW5nCmNvbnRpbnVhdGlvbnMgYW5kIHN1cHBvcnRzLgAAAAAAB21vZGVyYXIAAAAAAQAAAAAAAAACaWQAAAAAA+4AAAAgAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAACJBIHJvb20ncyBzaG93LCBpZiBpdCBldmVyIGhhZCBvbmUuAAAAAAAHbXVlc3RyYQAAAAABAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAD6AAAB9AAAAAHTXVlc3RyYQA=",
        "AAAAAAAAAAAAAAAHb2J0ZW5lcgAAAAABAAAAAAAAAAJpZAAAAAAD7gAAACAAAAABAAAD6QAAB9AAAAAGSHVlbGxhAAAAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAAAAAAAHcHJlY2lvcwAAAAABAAAAAAAAAAZtb25lZGEAAAAAABMAAAABAAAD6QAAB9AAAAAHUHJlY2lvcwAAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAGxBbnlvbmUgY2FuIHJlbmV3IGEgbWFyaydzIGxpZmV0aW1lIHNvIGl0IGlzIG5vdAphcmNoaXZlZCBmb3IgbGFjayBvZiBhY3Rpdml0eS4gSXQgZG9lcyBub3QgY2hhbmdlIGFueSBkYXR1bS4AAAAHcmVub3ZhcgAAAAABAAAAAAAAAAJpZAAAAAAD7gAAACAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAHBUaGUgYXV0aG9yIHdpdGhkcmF3cyB0aGVpciBtYXJrOiBpdCBzdG9wcyBhY2NlcHRpbmcgY29tbWVudHMgYW5kIHN1cHBvcnRzLgpUaGUgaGlzdG9yaWNhbCByZWNvcmQgaXMgbm90IGRlbGV0ZWQuAAAAB3JldGlyYXIAAAAAAgAAAAAAAAAFYXV0b3IAAAAAAAATAAAAAAAAAAJpZAAAAAAD7gAAACAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAG1WZXJzaW9uIG9mIHRoZSBzaGFwZSBvZiB0aGUgc3RvcmVkIGRhdGEuIEEgY29udHJhY3QgZnJvbSBiZWZvcmUKdGhpcyBudW1iZXIgZGlkIG5vdCBzdG9yZSBpdDogaXQgY291bnRzIGFzIDEuAAAAAAAAB3ZlcnNpb24AAAAAAAAAAAEAAAAE",
        "AAAAAAAAAC9XaGV0aGVyIHRoZSByb29tJ3MgbXVzZXVtIGFwcHJvdmVkIHRoYXQgYXJ0aXN0LgAAAAAIYXByb2JhZG8AAAACAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAAB2FydGlzdGEAAAAAEwAAAAEAAAAB",
        "AAAAAAAAAmFDb250aW51ZXMgYW4gZXhpc3RpbmcgbWFyay4gQSBzaGFyZSBvZiB0aGUgcGF5bWVudCBpcyBjcmVkaXRlZCB0byB0aGUKYXJ0aXN0IHdobyBvcGVuZWQgdGhlIHdvcmsgKHdoYXRldmVyIHRoZSBsZXZlbCBvZiB0aGUgY2hhaW4pIGFuZCB0aGUKcmVzdCBnb2VzIHRvIFVtYnJhbC4gV2hvZXZlciB3cm90ZSB0aGUgY29udGludWVkIG1hcmsgaXMgbm90IHBhaWQuCkl0IGZhaWxzIGlmIHRoZSBjb250aW51ZWQgbWFyayBvciB0aGUgcm9vdCB3b3JrIHdlcmUgd2l0aGRyYXduLgpJZiB0aGUgd29yayBiZWxvbmdzIHRvIGEgcm9vbSwgdGhlIG11c2V1bSBpbnZpdGVkIHdob2V2ZXIgY29tbWVudHMsIHRoZSBmdW5kCmlzIGVub3VnaCBhbmQgaXQgaXMgbm90IHRoZWlyIG93biB3b3JrLCB0aGUgcm9vbSdzIGZ1bmQgcGF5cyAod2l0aCB0aGUKc2FtZSBzcGxpdCkgYW5kIHRoZSBjb250aW51YXRpb24gaXMgbWFya2VkIGFzIGluLXBlcnNvbi4gSWYKYW55IG9mIHRoYXQgaXMgbWlzc2luZywgd2hvZXZlciBjb21tZW50cyBwYXlzIGFuZCB0aGUgaW52aXRhdGlvbiBpcyBub3Qgc3BlbnQuCmBwcmVjaW9fbWF4YDogdGhlIG1vc3Qgd2hvZXZlciBzaWducyBhY2NlcHRzIHRvIHBheS4AAAAAAAAIY29tZW50YXIAAAAGAAAAAAAAAAVhdXRvcgAAAAAAABMAAAAAAAAABmRpZ2VzdAAAAAAD7gAAACAAAAAAAAAABXBhZHJlAAAAAAAD7gAAACAAAAAAAAAAEWFkbWl0ZV9yZXNwdWVzdGFzAAAAAAAAAQAAAAAAAAAGbW9uZWRhAAAAAAATAAAAAAAAAApwcmVjaW9fbWF4AAAAAAALAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAADZXaGV0aGVyIGFuIGFjY291bnQgaGFzIGFuIHVudXNlZCBpbnZpdGF0aW9uIGluIGEgcm9vbS4AAAAAAAhpbnZpdGFkYQAAAAIAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAAAAAAGY3VlbnRhAAAAAAATAAAAAQAAAAE=",
        "AAAAAAAAABJXaG8gb3BlbmVkIGEgcm9vbS4AAAAAAAhtdXNlb19kZQAAAAEAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAEAAAPpAAAAEwAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAADBUaGUgcGVuZGluZyBwcm9wb3NhbCBvZiBhIHR5cGUsIGlmIHRoZXJlIGlzIG9uZS4AAAAJcHJvcHVlc3RhAAAAAAAAAQAAAAAAAAAEdGlwbwAAB9AAAAAKVGlwb0NhbWJpbwAAAAAAAQAAA+gAAAfQAAAACVByb3B1ZXN0YQAAAA==",
        "AAAAAAAAAM9BIG11c2V1bSBvciBpbnN0aXR1dGlvbiBvcGVucyBpdHMgcm9vbSBpbnNpZGUgVW1icmFsLiBUaGUgaWRlbnRpZmllcgppcyBjYWxjdWxhdGVkIGJ5IHRoZSBjb250cmFjdCBmcm9tIHRoZSBtdXNldW0ncyBhY2NvdW50IGFuZCBhIGBzZW1pbGxhYAooc2VlIGBpZF9zYWxhYCksIHNvIG5vYm9keSBjYW4gdGFrZSBzb21lb25lIGVsc2Uncy4gSXQgcmV0dXJucyBpdC4AAAAACmFicmlyX3NhbGEAAAAAAAIAAAAAAAAABW11c2VvAAAAAAAAEwAAAAAAAAAHc2VtaWxsYQAAAAPuAAAAIAAAAAEAAAPpAAAD7gAAACAAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAHBBcnRpc3QncyBzaGFyZSB0aGF0IGFwcGxpZXMgdG8gYSB3b3JrIChieSBpdHMgcm9vdCB3b3JrKSBvdXRzaWRlCmEgc2hvdzogdGhlIG9uZSBpbiBmb3JjZSB3aGVuIGl0IHdhcyBleGhpYml0ZWQuAAAACnBhcnRlX29icmEAAAAAAAEAAAAAAAAABHJhaXoAAAPuAAAAIAAAAAEAAAAE",
        "AAAAAAAAATdBbnlvbmUgKHRoZSBtdXNldW0gb3Igd2hvZXZlciBzdXBwb3J0cyBpdCkgcHV0cyBtb25leSBpbiBhIHJvb20ncwpmdW5kLiBUaGF0IGZ1bmQgcGF5cyBlYWNoIHZpc2l0b3IgdGhlIG11c2V1bSBpbnZpdGVkIGZvciBhCm1hcmsgb24gYSB3b3JrIGZyb20gdGhlIHJvb20uIEl0IG5ldmVyIHBheXMgZm9yIGV4aGliaXRpbmcgd29ya3MuIExvYWRpbmcgaXQgZG9lcwpub3Qgc2V0IGhvdyBtdWNoIGl0IGNhbiBwYXk6IHVudGlsIHRoZSBtdXNldW0gc2lnbnMgaXRzIGNhcCAoYGZpamFyX3RvcGVfZm9uZG9gKSwKdGhlIGZ1bmQgcGF5cyBub3RoaW5nLgAAAAAKcGF0cm9jaW5hcgAAAAAABAAAAAAAAAAFcXVpZW4AAAAAAAATAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAAAAAAFbW9udG8AAAAAAAALAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAJBXaGV0aGVyIHRoZSByb29tIGV2ZXIgaW52aXRlZCB0aGF0IGFjY291bnQsIHdoZXRoZXIgb3Igbm90IHRoZXkgdXNlZCB0aGUKaW52aXRhdGlvbi4gSXQgZG9lcyBub3Qgc2F5IHdoZW46IHRoZSBjb2luIGNvbnRyYWN0IGFza3MgZm9yIGBsbGVnYWRhYC4AAAAKcmVnaXN0cmFkYQAAAAAAAgAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAAAAAAZjdWVudGEAAAAAABMAAAABAAAAAQ==",
        "AAAAAAAAAGZUaGUgbW9zdCBhIHJvb20ncyBmdW5kIHBheXMgZm9yIGEgbWFyayBvbiBhIHdvcmsKaW4gdGhhdCBjdXJyZW5jeS4gMCBpZiB0aGUgbXVzZXVtIGhhcyBub3Qgc2V0IGl0IHlldC4AAAAAAAp0b3BlX2ZvbmRvAAAAAAACAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAEAAAAL",
        "AAAAAAAAAAAAAAALcGFydGVfYXV0b3IAAAAAAAAAAAEAAAAE",
        "AAAAAAAAAIxTZWNvbmRzIGJldHdlZW4gcHJvcG9zaW5nIGEgc2Vuc2l0aXZlIGNoYW5nZSBhbmQgYmVpbmcgYWJsZSB0byBhcHBseSBpdC4KT24gdGVzdG5ldCBpdCBpcyBhbHdheXMgMC4gVGhlIGNvaW4gY29udHJhY3QgdXNlcyB0aGlzIHNhbWUgcGVyaW9kLgAAAAtwbGF6b19hdmlzbwAAAAAAAAAAAQAAAAY=",
        "AAAAAAAAA3FMZWF2ZXMgYSBuZXcgbWFyayAoZXhoaWJpdHMgYSB3b3JrKS4gVGhlIHByaWNlIGdvZXMgdG8gdGhlIFVtYnJhbCBtdXNldW0uCioqQXQgYW4gaW4tcGVyc29uIFVNQlJBTCBBQklFUlRPIGl0IGlzIGZyZWUqKiBmb3IgdGhlIG11c2V1bSBhbmQgZm9yIHRoZQphcnRpc3RzIHdobyBzaWduZWQgdGhlaXIgc2hvdyAoc2VlIGBleHBvbmVfZ3JhdGlzYCk6IG5vdGhpbmcgaXMgY2hhcmdlZCBhbmQKdGhlIHdvcmsgaXMgcmVjb3JkZWQgaW4gdGhlIHJvb20uIFdpdGggbm8gcm9vbSwgb3Igd2l0aCBhIHJvb20gd2l0aCBubyBzaG93CmluIGZvcmNlIChleGhpYml0aW9uIG9uIHRoZSB3ZWIpLCBpdCBjb3N0cyBgcHJlY2lvcy5odWVsbGFgLgpUbyBuYW1lIGEgcm9vbSBhIHJlYWwgbGluayBpcyByZXF1aXJlZDogYmVpbmcgaXRzIG11c2V1bSBvciBoYXZpbmcgYWNjZXB0ZWQKaXRzIHNob3cgKGluIHByb2dyZXNzIG9yIGFib3V0IHRvIHN0YXJ0KTsgb3RoZXJ3aXNlLCBgTm9BdXRvcml6YWRvYC4gQQp2aXNpdG9yJ3MgcmVnaXN0cmF0aW9uIGRvZXMgbm90IGNvdW50OiB0aGUgcm9vbSdzIGZ1bmQgcGF5cyBtYXJrcyBvbiB3b3JrcywgbmV2ZXIKdGhlIHdvcmtzIHRoZW1zZWx2ZXMuCkFsd2F5cyByZXR1cm5zIGBmYWxzZWA6IHVudGlsIGNvbnRyYXRvLTkgaXQgc2FpZCB3aGV0aGVyIHRoZSBmdW5kIGhhZCBwYWlkLgpUaGUgY29udHJhY3QgY2FsY3VsYXRlcyB0aGUgaWRlbnRpZmllciAoc2VlIGBpZF9kZWApLgpgcHJlY2lvX21heGA6IHRoZSBtb3N0IHdob2V2ZXIgc2lnbnMgYWNjZXB0cyB0byBwYXk7IGlmIHRoZSBwcmljZQpyb3NlLCBpdCBmYWlscyBpbnN0ZWFkIG9mIGNoYXJnaW5nIG1vcmUuIEl0IGlzIG5vdCBjb21wYXJlZCBpZiBpdCBpcyBmcmVlLgAAAAAAAAxkZWphcl9odWVsbGEAAAAGAAAAAAAAAAVhdXRvcgAAAAAAABMAAAAAAAAABmRpZ2VzdAAAAAAD7gAAACAAAAAAAAAAEWFkbWl0ZV9yZXNwdWVzdGFzAAAAAAAAAQAAAAAAAAAGbW9uZWRhAAAAAAATAAAAAAAAAApwcmVjaW9fbWF4AAAAAAALAAAAAAAAAARzYWxhAAAD6AAAA+4AAAAgAAAAAQAAA+kAAAABAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAEBIb3cgbWFueSB3b3JrcyB3ZXJlIGV4aGliaXRlZCBmb3IgZnJlZSBpbiB0aGF0IHNob3cgb2YgdGhlIHJvb20uAAAADG9icmFzX2dyYXRpcwAAAAIAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAAAAAAGbnVtZXJvAAAAAAAEAAAAAQAAAAQ=",
        "AAAAAAAAADhBbnlvbmUgY2FuIHJlbmV3IHRoZSBsaWZldGltZSBvZiBhIHJvb20gYW5kIG9mIGl0cyBzaG93LgAAAAxyZW5vdmFyX3NhbGEAAAABAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAARFgcGFydGVfYXV0b3JfYnBzYDogd2hhdCBzaGFyZSBvZiBhIGNvbnRpbnVhdGlvbiBnb2VzIHRvIHRoZSBhcnRpc3Qgd2hvCm9wZW5lZCB0aGUgd29yaywgaW4gYmFzaXMgcG9pbnRzICg1MDAwID0gNTAlKS4gVGhlIHJlc3QgZ29lcyB0byBVbWJyYWwuCmBwbGF6b19hdmlzb2A6IHNlY29uZHMgYmV0d2VlbiBwcm9wb3NpbmcgYSBzZW5zaXRpdmUgY2hhbmdlIGFuZCBiZWluZyBhYmxlIHRvCmFwcGx5IGl0IChiZXR3ZWVuIDM2MDAgYW5kIDkwIGRheXMpLiBJdCBzdGF5cyBmaXhlZC4AAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAQAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAGdGVzb3JvAAAAAAATAAAAAAAAAA9wYXJ0ZV9hdXRvcl9icHMAAAAABAAAAAAAAAALcGxhem9fYXZpc28AAAAABgAAAAA=",
        "AAAAAAAAAYBVbWJyYWwgb3BlbnMgYSByb29tJ3Mgc2hvdyB3aXRoIGRhdGVzLCBhdCBpdHMgbXVzZXVtJ3MgcmVxdWVzdC4KV2hpbGUgaXQgbGFzdHMsIGVhY2ggY29udGludWF0aW9uIG9uIGEgd29yayBmcm9tIHRoYXQgcm9vbSBsZWF2ZXMKdGhlIHJvb20gYHBhcnRlX3NhbGFfYnBzYCAoZnJvbSAwIHRvIDQwJSksIHdoaWNoIGlzIGFncmVlZCBmb3IgZWFjaApzaG93IGFuZCBzdGF5cyBwdWJsaXNoZWQuIFRoZSBhcnRpc3QgbmV2ZXIgZ29lcyBiZWxvdyB0aGUgZmxvb3IuIEl0IHN0YXJ0cwphdCBtb3N0IDEgZGF5IGJlZm9yZSB0b2RheSBhbmQgMzY1IGRheXMgYWZ0ZXIsIGxhc3RzIGF0IG1vc3QgMTgwCmRheXMgYW5kIGEgcm9vbSBjYW5ub3QgaGF2ZSB0d28gc2hvd3MgYXQgb25jZS4AAAANYWJyaXJfbXVlc3RyYQAAAAAAAAQAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAAAAAAFZGVzZGUAAAAAAAAGAAAAAAAAAAVoYXN0YQAAAAAAAAYAAAAAAAAADnBhcnRlX3NhbGFfYnBzAAAAAAAEAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAANYWRtaW5pc3RyYWRvcgAAAAAAAAAAAAABAAAAEw==",
        "AAAAAAAAAQ9BcHBsaWVzIHRoZSBwcm9wb3NlZCBhZG1pbiwgaWYgdGhlIHBlcmlvZCBoYXMgYWxyZWFkeSBwYXNzZWQuIFRoZSBuZXcKYWRtaW4gc2lnbnMgaXQsIHNvIHRoZSBjb250cmFjdCBpcyBub3QgaGFuZGVkIHRvIGFuIGFjY291bnQgdGhhdApub2JvZHkgY29udHJvbHMuIEl0IGRlbGV0ZXMgdGhlIG90aGVyIHBlbmRpbmcgcHJvcG9zYWxzIChjb2RlLCB0cmVhc3VyeQphbmQgdGhlIGFydGlzdCdzIHNoYXJlKTogdGhlIG5ldyBhZG1pbiBzdGFydHMgd2l0aCBubyBsZWZ0b3ZlcnMuAAAAAA1hcGxpY2FyX2FkbWluAAAAAAAAAAAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAYtXaGV0aGVyIGBhdXRvcmAgY2FuIGV4aGliaXQgYSB3b3JrIGluIHRoYXQgcm9vbSBmb3IgZnJlZSByaWdodCBub3c6IHRoZSByb29tCmV4aXN0cywgVU1CUkFMIGxvYWRlZCBhIHNob3cgZm9yIGl0IHRoYXQgaXMgaW4gcHJvZ3Jlc3Mgb3Igc3RhcnRzIHdpdGhpbiAzMApkYXlzLCB0aGF0IHNob3cgaGFzIG5vdCB1c2VkIHVwIGl0cyBmcmVlIHdvcmtzIChgb2JyYXNfZ3JhdGlzYCwgdXAgdG8gMjAwKSBhbmQKYGF1dG9yYCBpcyB0aGUgcm9vbSdzIG11c2V1bSBvciBhbiBhcnRpc3QgdGhlIG11c2V1bSBhcHByb3ZlZCB3aG8gc2lnbmVkIHRoYXQKc2FtZSBzaG93LiBBbnkgb3RoZXIgY2FzZSBwYXlzIHRoZSBwcmljZSBvZiBleGhpYml0aW5nIG9uIHRoZSB3ZWIKKGBwcmVjaW9zLmh1ZWxsYWApLgAAAAANZXhwb25lX2dyYXRpcwAAAAAAAAIAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAAAAAAFYXV0b3IAAAAAAAATAAAAAQAAAAE=",
        "AAAAAAAAAE5Mb2FkcyBvciBjaGFuZ2VzIGEgY3VycmVuY3kncyBwcmljZXMuIFdpdGggdGhpcyB0aGUgY3VycmVuY3kgYmVjb21lcyBhY2NlcHRlZC4AAAAAAA1maWphcl9wcmVjaW9zAAAAAAAAAgAAAAAAAAAGbW9uZWRhAAAAAAATAAAAAAAAAAdwcmVjaW9zAAAAB9AAAAAHUHJlY2lvcwAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAMpTdG9wcyBhY2NlcHRpbmcgYSBjdXJyZW5jeSBmb3IgbmV3IHBheW1lbnRzIChtYXJrcywgY29udGludWF0aW9ucywKc3VwcG9ydHMgYW5kIHNwb25zb3JzaGlwcykuIEl0IGRvZXMgbm90IHRvdWNoIHdoYXQgaXMgYWxyZWFkeSBzdG9yZWQ6IGJhbGFuY2VzIGNhbiBzdGlsbApiZSB3aXRoZHJhd24gYW5kIGZ1bmRzIGNhbiBzdGlsbCBiZSB3aXRoZHJhd24uAAAAAAANcXVpdGFyX21vbmVkYQAAAAAAAAEAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAD1BbnlvbmUgY2FuIHJlbmV3IHRoZSBsaWZldGltZSBvZiBhIHJvb20ncyBmdW5kIGluIGEgY3VycmVuY3kuAAAAAAAADXJlbm92YXJfZm9uZG8AAAAAAAACAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAGNBbnlvbmUgY2FuIHJlbmV3IHRoZSBsaWZldGltZSBvZiBhbiBhY2NvdW50J3MgYmFsYW5jZSBpbiBhCmN1cnJlbmN5LiBJdCBkb2VzIG5vdCBjaGFuZ2UgdGhlIGFtb3VudC4AAAAADXJlbm92YXJfc2FsZG8AAAAAAAACAAAAAAAAAAVhdXRvcgAAAAAAABMAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAJhUaGUgcm9vbSdzIG11c2V1bSB3aXRoZHJhd3MgdW51c2VkIG1vbmV5IGZyb20gdGhlIGZ1bmQuIEl0IGRvZXMgbm90IGdvIGJhY2sKdG8gd2hvZXZlciBzcG9uc29yZWQgaXQ6IGl0IGdvZXMgdG8gdGhlIG11c2V1bSwgd2hpY2ggZGVjaWRlcyB3aG8gdG8gaW52aXRlLgAAAA1yZXRpcmFyX2ZvbmRvAAAAAAAAAwAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAAAAAAZtb25lZGEAAAAAABMAAAAAAAAABW1vbnRvAAAAAAAACwAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAADlXaGV0aGVyIGFuIGFydGlzdCBhY2NlcHRlZCB0aGUgc2hvdyB0aGF0IHJvb20gaGFzIGxvYWRlZC4AAAAAAAAOYWNlcHRvX211ZXN0cmEAAAAAAAIAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAAAAAAHYXJ0aXN0YQAAAAATAAAAAQAAAAE=",
        "AAAAAAAAAFBBcHBsaWVzIHRoZSBwcm9wb3NlZCB0cmVhc3VyeSwgaWYgdGhlIHBlcmlvZCBoYXMgYWxyZWFkeSBwYXNzZWQuIE9ubHkgdGhlIGFkbWluLgAAAA5hcGxpY2FyX3Rlc29ybwAAAAAAAAAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAMhDbG9zZXMgYSByb29tJ3Mgc2hvdyBub3cgKGluIHByb2dyZXNzIG9yIGFib3V0IHRvIHN0YXJ0KS4gVGhlIHJvb20ncwptdXNldW0gb3IgdGhlIGFkbWluIHNpZ25zIGl0LiBBZ3JlZW1lbnRzIHNpZ25lZCB3aXRoIHRoYXQKc2hvdyBzdG9wIGNvdW50aW5nIG9uIHRoZWlyIG93biBhbmQgdGhlIHJvb20gY2FuIG9wZW4gYW5vdGhlciByaWdodCBhd2F5LgAAAA5jZXJyYXJfbXVlc3RyYQAAAAAAAgAAAAAAAAAFcXVpZW4AAAAAAAATAAAAAAAAAARzYWxhAAAD7gAAACAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAADdQcm9wb3NlcyBhIG5ldyBhZG1pbiAoZm9yIGV4YW1wbGUsIGEgbXVsdGlzaWcgYWNjb3VudCkuAAAAAA5wcm9wb25lcl9hZG1pbgAAAAAAAQAAAAAAAAAFbnVldm8AAAAAAAATAAAAAQAAA+kAAAAGAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAW5UaGUgYXJ0aXN0IGFjY2VwdHMsIHdpdGggdGhlaXIgc2lnbmF0dXJlLCB0aGUgc3BsaXQgb2YgYSByb29tJ3Mgc2hvdwpmb3IgdGhlaXIgd29ya3MgaW4gdGhhdCByb29tLiBXaXRob3V0IHRoaXMgc2lnbmF0dXJlLCB0aGVpciB3b3JrcyBrZWVwIHRoZQp1c3VhbCBzcGxpdCBldmVuIGlmIHRoZSByb29tIGlzIGluIGEgc2hvdy4gYG51bWVyb2AsIGBkZXNkZWAsCmBoYXN0YWAgYW5kIGBwYXJ0ZV9zYWxhX2Jwc2AgYXJlIHRoZSBzaG93IHRoZSBhcnRpc3Qgc2F3OiBpZiB0aGV5IGRvIG5vdAptYXRjaCwgaXQgZmFpbHMuClRoZSByb29tJ3MgbXVzZXVtIGhhcyB0byBoYXZlIGFwcHJvdmVkIHRoZW0gZmlyc3QgKGBhcHJvYmFyX2FydGlzdGFgKS4AAAAAAA9hY2VwdGFyX211ZXN0cmEAAAAABgAAAAAAAAAHYXJ0aXN0YQAAAAATAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAABm51bWVybwAAAAAABAAAAAAAAAAFZGVzZGUAAAAAAAAGAAAAAAAAAAVoYXN0YQAAAAAAAAYAAAAAAAAADnBhcnRlX3NhbGFfYnBzAAAAAAAEAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAL5UaGUgcm9vbSdzIG11c2V1bSBhcHByb3ZlcyBhbiBhcnRpc3QgdG8gam9pbiBpdHMgc2hvd3MuIFdpdGhvdXQgdGhpcwphcHByb3ZhbCwgYGFjZXB0YXJfbXVlc3RyYWAgZmFpbHMgd2l0aCBgTm9BdXRvcml6YWRvYC4gVGhlIG11c2V1bSBjYW4gcmV2b2tlCml0IHdoZW5ldmVyIGl0IHdhbnRzIHdpdGggYHJldm9jYXJfYXJ0aXN0YWAuAAAAAAAPYXByb2Jhcl9hcnRpc3RhAAAAAAIAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAAAAAAHYXJ0aXN0YQAAAAATAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAC1Qcm9wb3NlcyBhIG5ldyBhY2NvdW50IGZvciBVbWJyYWwncyB0cmVhc3VyeS4AAAAAAAAPcHJvcG9uZXJfdGVzb3JvAAAAAAEAAAAAAAAABW51ZXZvAAAAAAAAEwAAAAEAAAPpAAAABgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAIdBbnlvbmUgY2FuIHJlbmV3IHRoZSBsaWZldGltZSBvZiBhbiBhcnRpc3QncyBhZ3JlZW1lbnQgd2l0aCBhCnJvb20ncyBzaG93OiB1bnRpbCB0aGUgZW5kIG9mIHRoYXQgc2hvdywgYW5kIGF0IGxlYXN0IHRoZQp1c3VhbCBsaWZldGltZS4AAAAAD3Jlbm92YXJfYWN1ZXJkbwAAAAACAAAAAAAAAARzYWxhAAAD7gAAACAAAAAAAAAAB2FydGlzdGEAAAAAEwAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAgFUaGUgcm9vbSdzIG11c2V1bSBzdG9wcyBhcHByb3ZpbmcgYW4gYXJ0aXN0IGFuZCBjYW5jZWxzIHRoZWlyIGFncmVlbWVudCB3aXRoCnRoZSBzaG93LCBpZiB0aGV5IGhhZCBvbmUuIEZyb20gdGhhdCBtb21lbnQgdGhleSBjYW5ub3QgYWNjZXB0IHRoZSByb29tJ3Mgc2hvd3MKb3IgbmFtZSBpdCBvbiBuZXcgd29ya3MsIGFuZCBtYXJrcyBvbiB0aGVpciB3b3JrcyBpbiB0aGUgcm9vbSBnbyBiYWNrIHRvIHRoZQp1c3VhbCBzcGxpdC4gV2hhdCB3YXMgYWxyZWFkeSBjcmVkaXRlZCBkb2VzIG5vdCBjaGFuZ2U6IHRoZSBhcnRpc3QncyBhbmQgdGhlCnJvb20ncyBiYWxhbmNlcyBhcmUgd2l0aGRyYXduIGFzIGFsd2F5cy4gVGhlaXIgd29ya3Mgc3RheSBpbiB0aGUgcm9vbSwgc28gdGhlCnJvb20ncyBmdW5kIHN0aWxsIHBheXMgaXRzIGd1ZXN0cycgbWFya3Mgb24gdGhlbS4gSXQgZmFpbHMgd2l0aCBgTm9FeGlzdGVgIGlmIHRoZSBhcnRpc3QKaGFkIG5laXRoZXIgYXBwcm92YWwgbm9yIGFncmVlbWVudC4AAAAAAAAPcmV2b2Nhcl9hcnRpc3RhAAAAAAIAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAAAAAAHYXJ0aXN0YQAAAAATAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAQZUaGUgcm9vbSdzIG11c2V1bSBzZXRzIHRoZSBtb3N0IGl0cyBmdW5kIHBheXMgZm9yIGEgbWFyawppbiB0aGF0IGN1cnJlbmN5LiBJZiB0aGUgcHJpY2UgcmlzZXMgYWJvdmUgdGhhdApjYXAsIHRoZSBmdW5kIHN0b3BzIHBheWluZyB1bnRpbCB0aGUgbXVzZXVtIGFjY2VwdHMgaXQ6IG5vYm9keSBlbHNlCmNhbiBtYWtlIHRoZSBmdW5kIHBheSBhIHByaWNlIHRoZSBtdXNldW0gZGlkIG5vdCBzZWUuIFdpdGgKYSBjYXAgb2YgMCB0aGUgZnVuZCBpcyBwYXVzZWQuAAAAAAAQZmlqYXJfdG9wZV9mb25kbwAAAAMAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAAAAAAGbW9uZWRhAAAAAAATAAAAAAAAAAR0b3BlAAAACwAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAM1UaGUgYXJ0aXN0IGxlYXZlcyBhIHJvb20ncyBzaG93IHRoZXkgaGFkIGFjY2VwdGVkLiBGcm9tCnRoYXQgbW9tZW50IHRoZWlyIHdvcmtzIGluIHRoYXQgcm9vbSBnbyBiYWNrIHRvIHRoZSB1c3VhbCBzcGxpdC4gVGhleSBjYW4KYWNjZXB0IGl0IGFnYWluIHdpdGggYGFjZXB0YXJfbXVlc3RyYWAuIEl0IGZhaWxzIGlmIHRoZXkgaGF2ZSBubyBhZ3JlZW1lbnQuAAAAAAAAEHNhbGlyX2RlX211ZXN0cmEAAAACAAAAAAAAAAdhcnRpc3RhAAAAABMAAAAAAAAABHNhbGEAAAPuAAAAIAAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAsVUaGUgbXVzZXVtIHRoYXQgb3BlbmVkIHRoZSByb29tIHJlZ2lzdGVycyBhIHBlcnNvbidzIGFycml2YWwgYXQgdGhlCmluLXBlcnNvbiBldmVudDogdGhlIG9uZSB3aG8gc2hvd2VkIHRoZWlyIFFSIGF0IHRoZSBlbnRyYW5jZS4gVGhhdCByZWdpc3RyYXRpb24KaXMgd2hhdCBsYXRlciBsZXRzIHRoZW0gcmVjZWl2ZSB0aGUgIkVzdHV2ZSBhaMOtIiBjb2luIChzZWUKYGxsZWdhZGFgKS4gV2hpbGUgaXQgaXMgdW51c2VkLCB0aGUgcm9vbSdzIGZ1bmQgYWxzbyBwYXlzIHRoZW0KYSBtYXJrIG9uIGEgd29yayBmcm9tIHRoZSByb29tICh0aGF0IGlzIG5vdCB0aGVpciBvd24pLCBvbmNlIHBlcgpyZWdpc3RyYXRpb24gKHNlZSBgaW52aXRhZGFgKS4gSXQgZG9lcyBub3QgbGV0IHRoZW0gZXhoaWJpdCBpbiB0aGUgcm9vbS4gT25seSB0aGUgbXVzZXVtCmRlY2lkZXMgd2hvIGl0IHJlZ2lzdGVycywgc28gbm9ib2R5IGNhbiBlbXB0eSB0aGUgZnVuZCBieSBjcmVhdGluZwphY2NvdW50cy4gQSByZWdpc3RyYXRpb24gYWxyZWFkeSB1c2VkIGNhbiBiZSByZW5ld2VkIGZvciBhbm90aGVyIGV2ZW50LCBhbmQKb25lIHRoYXQgaXMgc3RpbGwgdW51c2VkIGNhbiBiZSByZWdpc3RlcmVkIGFnYWluIGFmdGVyIGEgZGF5OiBpdCBzdGF5cyBhIHNpbmdsZQppbnZpdGF0aW9uIGFuZCBvbmx5IHRoZSBhcnJpdmFsIGRhdGUgY2hhbmdlcyAoc2VlIGBsbGVnYWRhYCkuAAAAAAAAEXJlZ2lzdHJhcl9sbGVnYWRhAAAAAAAAAgAAAAAAAAAEc2FsYQAAA+4AAAAgAAAAAAAAAAZjdWVudGEAAAAAABMAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAACVUaGUgYWRtaW4gY2FuY2VscyBhIHBlbmRpbmcgcHJvcG9zYWwuAAAAAAAAEmNhbmNlbGFyX3Byb3B1ZXN0YQAAAAAAAQAAAAAAAAAEdGlwbwAAB9AAAAAKVGlwb0NhbWJpbwAAAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAANxMaWtlIGBjb21lbnRhcmAsIGJ1dCB3aG9ldmVyIHNpZ25zIGNob29zZXMgaG93IG11Y2ggdGhleSBwYXk6IHRoZSBwcmljZSBpcyB0aGUKbWluaW11bSBhbmQgdGhlIHdob2xlIGFtb3VudCBpcyBzcGxpdCB0aGUgc2FtZSB3YXkuIElmIHRoZSByb29tJ3MgZnVuZCBwYXlzLAppdCBjb3ZlcnMgdGhlIHByaWNlIGFuZCB0aGUgZGlmZmVyZW5jZSBjb21lcyBmcm9tIHdob2V2ZXIgc2lnbnMuAAAAEmNvbWVudGFyX2Nvbl9tb250bwAAAAAABgAAAAAAAAAFYXV0b3IAAAAAAAATAAAAAAAAAAZkaWdlc3QAAAAAA+4AAAAgAAAAAAAAAAVwYWRyZQAAAAAAA+4AAAAgAAAAAAAAABFhZG1pdGVfcmVzcHVlc3RhcwAAAAAAAAEAAAAAAAAABm1vbmVkYQAAAAAAEwAAAAAAAAAFbW9udG8AAAAAAAALAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAG9BcHBsaWVzIHRoZSBwcm9wb3NlZCBhcnRpc3QncyBzaGFyZSwgaWYgdGhlIHBlcmlvZCBoYXMgYWxyZWFkeSBwYXNzZWQuIEJhbGFuY2VzCmFscmVhZHkgcmVjb3JkZWQgZG8gbm90IGNoYW5nZS4AAAAAE2FwbGljYXJfcGFydGVfYXV0b3IAAAAAAAAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAEdQcm9wb3NlcyBjaGFuZ2luZyB0aGUgc2hhcmUgdGhlIGFydGlzdCByZWNlaXZlcy4gTmV2ZXIgYmVsb3cgdGhlIGZsb29yLgAAAAAUcHJvcG9uZXJfcGFydGVfYXV0b3IAAAABAAAAAAAAAA9wYXJ0ZV9hdXRvcl9icHMAAAAABAAAAAEAAAPpAAAABgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAHdBcHBsaWVzIHRoZSBwcm9wb3NlZCB1cGRhdGUsIGlmIHRoZSBwZXJpb2QgaGFzIGFscmVhZHkgcGFzc2VkLiBXaXRob3V0IGxvc2luZwptYXJrcywgYmFsYW5jZXMgb3IgZnVuZHMuIE9ubHkgdGhlIGFkbWluLgAAAAAVYXBsaWNhcl9hY3R1YWxpemFjaW9uAAAAAAAAAAAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAHNQcm9wb3NlcyByZXBsYWNpbmcgdGhlIGNvbnRyYWN0IGNvZGUgd2l0aCBvbmUgYWxyZWFkeSB1cGxvYWRlZCB0byB0aGUgbmV0d29yay4KUmV0dXJucyBmcm9tIHdoZW4gaXQgY2FuIGJlIGFwcGxpZWQuAAAAABZwcm9wb25lcl9hY3R1YWxpemFjaW9uAAAAAAABAAAAAAAAAAl3YXNtX2hhc2gAAAAAAAPuAAAAIAAAAAEAAAPpAAAABgAAB9AAAAAFRXJyb3IAAAA=" ]),
      options
    )
  }
  public readonly fromJSON = {
    fondo: this.txFromJSON<i128>,
        id_de: this.txFromJSON<Buffer>,
        saldo: this.txFromJSON<i128>,
        apoyar: this.txFromJSON<Result<void>>,
        cobrar: this.txFromJSON<Result<i128>>,
        tesoro: this.txFromJSON<string>,
        id_sala: this.txFromJSON<Buffer>,
        llegada: this.txFromJSON<Option<u64>>,
        moderar: this.txFromJSON<Result<void>>,
        muestra: this.txFromJSON<Option<Muestra>>,
        obtener: this.txFromJSON<Result<Huella>>,
        precios: this.txFromJSON<Result<Precios>>,
        renovar: this.txFromJSON<Result<void>>,
        retirar: this.txFromJSON<Result<void>>,
        version: this.txFromJSON<u32>,
        aprobado: this.txFromJSON<boolean>,
        comentar: this.txFromJSON<Result<void>>,
        invitada: this.txFromJSON<boolean>,
        museo_de: this.txFromJSON<Result<string>>,
        propuesta: this.txFromJSON<Option<Propuesta>>,
        abrir_sala: this.txFromJSON<Result<Buffer>>,
        parte_obra: this.txFromJSON<u32>,
        patrocinar: this.txFromJSON<Result<void>>,
        registrada: this.txFromJSON<boolean>,
        tope_fondo: this.txFromJSON<i128>,
        parte_autor: this.txFromJSON<u32>,
        plazo_aviso: this.txFromJSON<u64>,
        dejar_huella: this.txFromJSON<Result<boolean>>,
        obras_gratis: this.txFromJSON<u32>,
        renovar_sala: this.txFromJSON<Result<void>>,
        abrir_muestra: this.txFromJSON<Result<void>>,
        administrador: this.txFromJSON<string>,
        aplicar_admin: this.txFromJSON<Result<void>>,
        expone_gratis: this.txFromJSON<boolean>,
        fijar_precios: this.txFromJSON<Result<void>>,
        quitar_moneda: this.txFromJSON<Result<void>>,
        renovar_fondo: this.txFromJSON<Result<void>>,
        renovar_saldo: this.txFromJSON<Result<void>>,
        retirar_fondo: this.txFromJSON<Result<void>>,
        acepto_muestra: this.txFromJSON<boolean>,
        aplicar_tesoro: this.txFromJSON<Result<void>>,
        cerrar_muestra: this.txFromJSON<Result<void>>,
        proponer_admin: this.txFromJSON<Result<u64>>,
        aceptar_muestra: this.txFromJSON<Result<void>>,
        aprobar_artista: this.txFromJSON<Result<void>>,
        proponer_tesoro: this.txFromJSON<Result<u64>>,
        renovar_acuerdo: this.txFromJSON<Result<void>>,
        revocar_artista: this.txFromJSON<Result<void>>,
        fijar_tope_fondo: this.txFromJSON<Result<void>>,
        salir_de_muestra: this.txFromJSON<Result<void>>,
        registrar_llegada: this.txFromJSON<Result<void>>,
        cancelar_propuesta: this.txFromJSON<Result<void>>,
        comentar_con_monto: this.txFromJSON<Result<void>>,
        aplicar_parte_autor: this.txFromJSON<Result<void>>,
        proponer_parte_autor: this.txFromJSON<Result<u64>>,
        aplicar_actualizacion: this.txFromJSON<Result<void>>,
        proponer_actualizacion: this.txFromJSON<Result<u64>>
  }
}