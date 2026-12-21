//! Umbral: a registry of marks with value (version 3).
//!
//! Each mark (a text, a photo or an audio) is recorded with its author, the
//! code that identifies its content and, if it is a continuation, the mark it
//! was born from and the root work of the chain. Leaving a mark and continuing it
//! are paid in an accepted currency (USDC or XLM). On a continuation, a share is credited
//! to the artist who opened the work, along the whole chain. A support is a
//! voluntary payment of any amount that also goes to the artist. Whoever replies is not
//! paid. The content is never stored here: only its code (SHA-256).
//!
//! Sensitive changes (code, the artist's share, admin and treasury)
//! are done in two steps: first they are proposed, with a public notice, and they can
//! be applied only after the period set in the constructor. That way anyone
//! sees the change coming and can withdraw before it.
#![no_std]
use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, token, xdr::ToXdr, Address,
    Bytes, BytesN, Env, TryFromVal, Val,
};

/// One day in ledgers (one every 5 seconds, approximately).
const DIA: u32 = 17_280;
/// How much the lifetime of each datum is extended when it is touched.
const VIDA: u32 = 120 * DIA;
/// Below this remaining lifetime, it is renewed.
const UMBRAL_VIDA: u32 = VIDA - DIA;
/// One day in seconds.
const SEGUNDOS_DIA: u64 = 86_400;
/// 100% in basis points.
const TOTAL_BPS: u32 = 10_000;
/// Umbral's fixed share during a show in which the room charges something
/// (30%): there Umbral takes part in putting the show together. The room takes its share and the
/// artist, the rest. If the room charges nothing, the usual split applies.
const MUESTRA_UMBRAL_BPS: u32 = 3_000;
/// Floor of the artist's share on a continuation (30%). No
/// admin can lower it below this.
const PISO_AUTOR_BPS: u32 = 3_000;
/// Cap on the share a room can receive during its show (40%).
/// The room's share is chosen when each show is opened; with Umbral's 30%,
/// the artist keeps the rest, which never goes below the floor.
const MUESTRA_SALA_MAX_BPS: u32 = 4_000;
/// Maximum length of a show (180 days).
const MUESTRA_MAX: u64 = 180 * SEGUNDOS_DIA;
/// How long before today a show that is opened can start (1 day).
const MUESTRA_ATRASO_MAX: u64 = SEGUNDOS_DIA;
/// How long after today a show that is opened can start (365 days).
const MUESTRA_ANTICIPO_MAX: u64 = 365 * SEGUNDOS_DIA;
/// How long before its show starts a room can already hang works for free (30 days).
const MONTAJE: u64 = 30 * SEGUNDOS_DIA;
/// Most works that can be exhibited for free in one show. From there on, the
/// museum and its artists pay the usual price.
const OBRAS_GRATIS_MAX: u32 = 200;
/// How long after the museum registered an arrival the room's fund still pays that
/// person's mark (7 days). Later on it no longer proves they were there.
const VALIDEZ_INVITACION: u64 = 7 * SEGUNDOS_DIA;
/// Minimum period between proposing a sensitive change and applying it (1 hour).
const PLAZO_MIN: u64 = 3_600;
/// Test network identifier (testnet). Only there can sensitive changes be applied
/// without waiting, whatever period the contract was created with.
const RED_DE_PRUEBA: [u8; 32] = [
    0xce, 0xe0, 0x30, 0x2d, 0x59, 0x84, 0x4d, 0x32, 0xbd, 0xca, 0x91, 0x5c, 0x82, 0x03, 0xdd, 0x44,
    0xb3, 0x3f, 0xbb, 0x7e, 0xdc, 0x19, 0x05, 0x1e, 0xa3, 0x7a, 0xbe, 0xdf, 0x28, 0xec, 0xd4, 0x72,
];
/// Maximum period, so a mistake when creating the contract does not leave it
/// unable to change anything (90 days).
const PLAZO_MAX: u64 = 90 * SEGUNDOS_DIA;
/// How long, after the period has elapsed, a
/// proposal can be applied (14 days). After that it expires and has to be proposed again.
const VIGENCIA_PROPUESTA: u64 = 14 * SEGUNDOS_DIA;
/// Seconds per ledger, approximate, to turn dates into lifetime.
const SEGUNDOS_LEDGER: u64 = 5;
/// Version of the shape of the stored data. Only the constructor stores it: updating
/// the code neither changes the stored number nor migrates anything. If the shape ever
/// changes, the new code has to read the old one too, or bring its own migration step.
const VERSION_DATOS: u32 = 2;
/// Most replies there can be between a mark and its root work. Every one of them is
/// checked to know whether the chain is still open, so this bounds the cost: a
/// continuation beyond it is rejected instead of being left unchecked.
const PROFUNDIDAD_MAX: u32 = 64;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    /// There is already a mark (or a room) with that identifier.
    YaExiste = 1,
    /// There is no mark (or datum) with that identifier.
    NoExiste = 2,
    /// The mark, or the root work of its chain, was withdrawn.
    Retirada = 3,
    /// The author does not allow comments on that mark.
    NoAdmiteRespuestas = 4,
    /// That currency has no prices loaded.
    MonedaNoAceptada = 5,
    /// The amount of a support has to be greater than zero.
    MontoInvalido = 6,
    /// There is no balance to withdraw.
    NadaParaCobrar = 7,
    /// Only the author can do this.
    NoEsElAutor = 8,
    /// The artist's percentage has to be between the floor and 100%.
    PorcentajeInvalido = 9,
    /// A price has to be greater than zero.
    PrecioInvalido = 10,
    /// A sum went past the maximum.
    Desborde = 11,
    /// There is no room with that identifier.
    SalaNoExiste = 12,
    /// That account already has an unused invitation in that room.
    YaInvitada = 13,
    /// The current price is higher than the maximum whoever pays accepted.
    PrecioSuperado = 14,
    /// The show's dates do not work: it is already over, it starts too far away, it lasts
    /// more than 180 days, the room has another that has not ended yet, or there is no
    /// show in progress to close.
    MuestraInvalida = 15,
    /// The room's fund is not enough for that withdrawal.
    FondoInsuficiente = 16,
    /// The notice period has to be between 1 hour and 90 days.
    PlazoInvalido = 17,
    /// The notice period of that proposal has not passed yet.
    PlazoNoCumplido = 18,
    /// There is no pending proposal of that type.
    NoHayPropuesta = 19,
    /// That account cannot do this.
    NoAutorizado = 20,
    /// The proposal expired without being applied: it has to be proposed again.
    PropuestaVencida = 21,
    /// That chain of replies is already as long as allowed.
    CadenaMuyLarga = 22,
    /// A datum the contract stores when it is created is missing.
    FaltaDato = 23,
}

/// Prices in the currency's minimum unit (7 decimals in XLM and USDC).
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Precios {
    pub huella: i128,
    pub comentario: i128,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Huella {
    pub autor: Address,
    /// Whoever opened the work this mark descends from. On the original
    /// work it is the same author. They are the only one who is paid, along the whole chain.
    pub artista: Address,
    /// SHA-256 of the exact document. The content lives off the network.
    pub digest: BytesN<32>,
    /// Mark it was born from, if it is a continuation.
    pub padre: Option<BytesN<32>>,
    /// Work the chain started with. On the original work it is its own
    /// identifier. If the root is withdrawn, the whole chain stops accepting
    /// continuations and supports.
    pub raiz: BytesN<32>,
    /// Museum room it belongs to, if it belongs to one.
    pub sala: Option<BytesN<32>>,
    /// `true` only if the room's fund paid it because of an invitation from the
    /// museum: proof that the person was there. Since contrato-10 only marks on works
    /// can have it; before, a work could too.
    pub presencial: bool,
    pub admite_respuestas: bool,
    pub activa: bool,
    /// Number of voluntary supports received.
    pub apoyos: u32,
    pub respuestas: u32,
    /// Ledger date when it was registered.
    pub creada: u64,
}

/// A room's show with dates. The dates are seconds since 1970.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Muestra {
    /// Opening number in that room (1, 2, 3...). It goes up every time a
    /// show is opened, so reopening an identical one does not revive old agreements.
    pub numero: u32,
    pub desde: u64,
    pub hasta: u64,
    /// Share of each continuation that the room receives, in basis points.
    pub parte_sala_bps: u32,
}

/// Type of sensitive change. There is at most one pending proposal per type.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum TipoCambio {
    Codigo,
    ParteAutor,
    Admin,
    Tesoro,
}

/// A sensitive change with its new value.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Cambio {
    /// Hash of the new code, already uploaded to the network.
    Codigo(BytesN<32>),
    /// New share for the artist, in basis points.
    ParteAutor(u32),
    /// Account of the new admin.
    Admin(Address),
    /// Account of the new treasury.
    Tesoro(Address),
}

/// A proposed change and between which dates it can be applied (seconds since
/// 1970, both included).
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Propuesta {
    pub cambio: Cambio,
    pub aplicable_desde: u64,
    pub aplicable_hasta: u64,
}

#[contracttype]
#[derive(Clone)]
pub enum Clave {
    Admin,
    Tesoro,
    ParteAutor,
    /// Seconds between proposing a sensitive change and being able to apply it.
    PlazoAviso,
    /// Pending proposal of a type of change.
    Propuesta(TipoCambio),
    Precios(Address),
    Huella(BytesN<32>),
    /// Room of a museum or institution: stores who opened it.
    Sala(BytesN<32>),
    /// A room's show with dates.
    Muestra(BytesN<32>),
    /// An artist's agreement with a room's show: (room, artist).
    /// Stores the exact show they accepted (dates and the room's share).
    Acuerdo(BytesN<32>, Address),
    /// Sponsorship fund of a room: (room, currency).
    Fondo(BytesN<32>, Address),
    /// A room's invitation to an account: (room, account). `true` while
    /// it is available, `false` once it has been used (and they can be invited again).
    Invitacion(BytesN<32>, Address),
    /// Balance to withdraw: (author, currency).
    Saldo(Address, Address),
    /// Version of the shape of the data (see `VERSION_DATOS`).
    Version,
    /// The room's museum approved that artist to join its shows: (room, artist).
    /// It is deleted if the museum revokes it (`revocar_artista`).
    Aprobado(BytesN<32>, Address),
    /// The most a room's fund pays for a mark on a work: (room, currency).
    /// The museum decides it.
    TopeFondo(BytesN<32>, Address),
    /// Artist's share a work was exhibited with, per root work.
    /// It is stored when the work is left and it does not change again.
    ParteObra(BytesN<32>),
    /// Artist's share of the works from before `ParteObra`: the one in force
    /// before the first change. It is recorded only once.
    ParteBase,
    /// How many works were exhibited for free in a show: (room, show number).
    ObrasGratis(BytesN<32>, u32),
    /// When the museum last registered a person's arrival: (room, account).
    Llegada(BytesN<32>, Address),
    /// Number of the show a work was exhibited for free in, per root work.
    ObraDeMuestra(BytesN<32>),
    /// The show an artist left before it ended: (room, artist). Their works
    /// exhibited for free in it keep its split until it ends.
    Salida(BytesN<32>, Address),
}

/// The contract was created: who administers it, where Umbral's share goes, what
/// share the artist receives and how much notice is given before a sensitive change.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Creado {
    pub admin: Address,
    pub tesoro: Address,
    pub parte_autor_bps: u32,
    pub plazo_aviso: u64,
}

/// A sensitive change was proposed. It can be applied between `aplicable_desde`
/// and `aplicable_hasta`.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CambioPropuesto {
    pub cambio: Cambio,
    pub aplicable_desde: u64,
    pub aplicable_hasta: u64,
}

/// A sensitive change that had been proposed was applied.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CambioAplicado {
    pub cambio: Cambio,
}

/// A proposed sensitive change was cancelled.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PropuestaCancelada {
    pub cambio: Cambio,
}

/// A mark of any amount: how much was paid for it.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct MarcaDejada {
    #[topic]
    pub id: BytesN<32>,
    pub moneda: Address,
    pub monto: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct HuellaDejada {
    #[topic]
    pub id: BytesN<32>,
    pub autor: Address,
    pub artista: Address,
    pub digest: BytesN<32>,
    pub padre: Option<BytesN<32>>,
    pub sala: Option<BytesN<32>>,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct HuellaApoyada {
    #[topic]
    pub id: BytesN<32>,
    pub quien: Address,
    pub moneda: Address,
    pub monto: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct HuellaRetirada {
    #[topic]
    pub id: BytesN<32>,
    /// `true` if Umbral's moderation withdrew it, `false` if its author did.
    pub por_moderacion: bool,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Cobro {
    #[topic]
    pub autor: Address,
    pub moneda: Address,
    pub monto: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct SalaAbierta {
    #[topic]
    pub sala: BytesN<32>,
    pub museo: Address,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct SalaPatrocinada {
    #[topic]
    pub sala: BytesN<32>,
    pub quien: Address,
    pub moneda: Address,
    pub monto: i128,
}

/// The museum set the most its room's fund pays for each mark or
/// continuation in that currency.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct TopeFondoFijado {
    #[topic]
    pub sala: BytesN<32>,
    pub moneda: Address,
    pub tope: i128,
}

/// A room has a show with dates: while it lasts, it receives a share of
/// each continuation made on its works.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct MuestraAbierta {
    #[topic]
    pub sala: BytesN<32>,
    pub numero: u32,
    pub desde: u64,
    pub hasta: u64,
    pub parte_sala_bps: u32,
}

/// A room's show was closed early. `quien` is the museum or the
/// admin; `hasta` is the new end date.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct MuestraCerrada {
    #[topic]
    pub sala: BytesN<32>,
    pub quien: Address,
    pub hasta: u64,
}

/// A room's museum approved an artist to join its shows.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ArtistaAprobado {
    #[topic]
    pub sala: BytesN<32>,
    #[topic]
    pub artista: Address,
}

/// A room's museum stopped approving an artist. `acuerdo_anulado` is `true` if they
/// also had an agreement with the room's show and it was cancelled.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ArtistaRevocado {
    #[topic]
    pub sala: BytesN<32>,
    #[topic]
    pub artista: Address,
    pub acuerdo_anulado: bool,
}

/// An artist accepted the split of a room's show for their works.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct MuestraAceptada {
    #[topic]
    pub sala: BytesN<32>,
    pub artista: Address,
    pub numero: u32,
    pub desde: u64,
    pub parte_sala_bps: u32,
}

/// An artist left a room's show: their agreement no longer counts.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct MuestraAbandonada {
    #[topic]
    pub sala: BytesN<32>,
    pub artista: Address,
}

/// A room's museum invited a visitor to leave a mark.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct VisitanteInvitado {
    #[topic]
    pub sala: BytesN<32>,
    pub cuenta: Address,
}

/// A room's fund paid the mark or the continuation of an invited account.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct FondoUsado {
    #[topic]
    pub sala: BytesN<32>,
    pub cuenta: Address,
    pub moneda: Address,
    pub monto: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct FondoRetirado {
    #[topic]
    pub sala: BytesN<32>,
    pub museo: Address,
    pub moneda: Address,
    pub monto: i128,
}

/// A share of a payment was recorded in someone's name.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct SaldoAcreditado {
    #[topic]
    pub beneficiario: Address,
    pub moneda: Address,
    pub monto: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PreciosFijados {
    #[topic]
    pub moneda: Address,
    pub huella: i128,
    pub comentario: i128,
}

/// A currency stopped being accepted for new payments. Balances and funds already
/// stored in that currency can still be withdrawn.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct MonedaQuitada {
    #[topic]
    pub moneda: Address,
}

#[contract]
pub struct Umbral;

#[contractimpl]
impl Umbral {
    /// `parte_autor_bps`: what share of a continuation goes to the artist who
    /// opened the work, in basis points (5000 = 50%). The rest goes to Umbral.
    /// `plazo_aviso`: seconds between proposing a sensitive change and being able to
    /// apply it (between 3600 and 90 days). It stays fixed.
    pub fn __constructor(
        env: Env,
        admin: Address,
        tesoro: Address,
        parte_autor_bps: u32,
        plazo_aviso: u64,
    ) {
        if !(PISO_AUTOR_BPS..=TOTAL_BPS).contains(&parte_autor_bps) {
            soroban_sdk::panic_with_error!(&env, Error::PorcentajeInvalido);
        }
        let minimo = if env.ledger().network_id().to_array() == RED_DE_PRUEBA {
            0
        } else {
            PLAZO_MIN
        };
        if !(minimo..=PLAZO_MAX).contains(&plazo_aviso) {
            soroban_sdk::panic_with_error!(&env, Error::PlazoInvalido);
        }
        let inst = env.storage().instance();
        inst.set(&Clave::Admin, &admin);
        inst.set(&Clave::Tesoro, &tesoro);
        inst.set(&Clave::ParteAutor, &parte_autor_bps);
        inst.set(&Clave::PlazoAviso, &plazo_aviso);
        inst.set(&Clave::Version, &VERSION_DATOS);
        Self::renovar_instancia(&env);
        Creado {
            admin,
            tesoro,
            parte_autor_bps,
            plazo_aviso,
        }
        .publish(&env);
    }

    // ---------- Administration ----------

    /// Loads or changes a currency's prices. With this the currency becomes accepted.
    pub fn fijar_precios(env: Env, moneda: Address, precios: Precios) -> Result<(), Error> {
        Self::admin(&env).require_auth();
        if precios.huella <= 0 || precios.comentario <= 0 {
            return Err(Error::PrecioInvalido);
        }
        env.storage()
            .instance()
            .set(&Clave::Precios(moneda.clone()), &precios);
        Self::renovar_instancia(&env);
        PreciosFijados {
            moneda,
            huella: precios.huella,
            comentario: precios.comentario,
        }
        .publish(&env);
        Ok(())
    }

    /// Stops accepting a currency for new payments (marks, continuations,
    /// supports and sponsorships). It does not touch what is already stored: balances can still
    /// be withdrawn and funds can still be withdrawn.
    pub fn quitar_moneda(env: Env, moneda: Address) -> Result<(), Error> {
        Self::admin(&env).require_auth();
        let clave = Clave::Precios(moneda.clone());
        if !env.storage().instance().has(&clave) {
            return Err(Error::MonedaNoAceptada);
        }
        env.storage().instance().remove(&clave);
        Self::renovar_instancia(&env);
        MonedaQuitada { moneda }.publish(&env);
        Ok(())
    }

    /// Moderation: Umbral's admin withdraws a mark. It does not delete the
    /// record and the notice says it was by moderation. Everything that hangs
    /// from that mark (or the whole chain, if it is the root work) stops accepting
    /// continuations and supports.
    pub fn moderar(env: Env, id: BytesN<32>) -> Result<(), Error> {
        Self::admin(&env).require_auth();
        Self::desactivar(&env, id, true)
    }

    // ---------- Sensitive changes in two steps ----------

    /// Proposes replacing the contract code with one already uploaded to the network.
    /// Returns from when it can be applied.
    pub fn proponer_actualizacion(env: Env, wasm_hash: BytesN<32>) -> Result<u64, Error> {
        Self::proponer(&env, TipoCambio::Codigo, Cambio::Codigo(wasm_hash))
    }

    /// Applies the proposed update, if the period has already passed. Without losing
    /// marks, balances or funds. Only the admin.
    pub fn aplicar_actualizacion(env: Env) -> Result<(), Error> {
        Self::admin(&env).require_auth();
        if let Cambio::Codigo(wasm_hash) = Self::tomar_propuesta(&env, TipoCambio::Codigo)? {
            CambioAplicado {
                cambio: Cambio::Codigo(wasm_hash.clone()),
            }
            .publish(&env);
            env.deployer()
                .update_current_contract(soroban_sdk::ContractExecutable::Wasm(wasm_hash));
        }
        Ok(())
    }

    /// Proposes changing the share the artist receives. Never below the floor.
    pub fn proponer_parte_autor(env: Env, parte_autor_bps: u32) -> Result<u64, Error> {
        if !(PISO_AUTOR_BPS..=TOTAL_BPS).contains(&parte_autor_bps) {
            return Err(Error::PorcentajeInvalido);
        }
        Self::proponer(
            &env,
            TipoCambio::ParteAutor,
            Cambio::ParteAutor(parte_autor_bps),
        )
    }

    /// Applies the proposed artist's share, if the period has already passed. Balances
    /// already recorded do not change.
    pub fn aplicar_parte_autor(env: Env) -> Result<(), Error> {
        Self::admin(&env).require_auth();
        if let Cambio::ParteAutor(bps) = Self::tomar_propuesta(&env, TipoCambio::ParteAutor)? {
            let inst = env.storage().instance();
            // Works without their own share keep the one they had.
            if !inst.has(&Clave::ParteBase) {
                let anterior: u32 = Self::dato(&env, &Clave::ParteAutor);
                inst.set(&Clave::ParteBase, &anterior);
            }
            inst.set(&Clave::ParteAutor, &bps);
            CambioAplicado {
                cambio: Cambio::ParteAutor(bps),
            }
            .publish(&env);
        }
        Ok(())
    }

    /// Proposes a new admin (for example, a multisig account).
    pub fn proponer_admin(env: Env, nuevo: Address) -> Result<u64, Error> {
        Self::proponer(&env, TipoCambio::Admin, Cambio::Admin(nuevo))
    }

    /// Applies the proposed admin, if the period has already passed. The new
    /// admin signs it, so the contract is not handed to an account that
    /// nobody controls. It deletes the other pending proposals (code, treasury
    /// and the artist's share): the new admin starts with no leftovers.
    pub fn aplicar_admin(env: Env) -> Result<(), Error> {
        let p = Self::leer_propuesta(&env, TipoCambio::Admin)?;
        if let Cambio::Admin(nuevo) = p.cambio {
            nuevo.require_auth();
            Self::tomar_propuesta(&env, TipoCambio::Admin)?;
            for tipo in [
                TipoCambio::Codigo,
                TipoCambio::Tesoro,
                TipoCambio::ParteAutor,
            ] {
                let clave = Clave::Propuesta(tipo);
                let pendiente: Option<Propuesta> = env.storage().instance().get(&clave);
                if let Some(vieja) = pendiente {
                    env.storage().instance().remove(&clave);
                    PropuestaCancelada {
                        cambio: vieja.cambio,
                    }
                    .publish(&env);
                }
            }
            env.storage().instance().set(&Clave::Admin, &nuevo);
            CambioAplicado {
                cambio: Cambio::Admin(nuevo),
            }
            .publish(&env);
        }
        Ok(())
    }

    /// Proposes a new account for Umbral's treasury.
    pub fn proponer_tesoro(env: Env, nuevo: Address) -> Result<u64, Error> {
        Self::proponer(&env, TipoCambio::Tesoro, Cambio::Tesoro(nuevo))
    }

    /// Applies the proposed treasury, if the period has already passed. Only the admin.
    pub fn aplicar_tesoro(env: Env) -> Result<(), Error> {
        Self::admin(&env).require_auth();
        if let Cambio::Tesoro(nuevo) = Self::tomar_propuesta(&env, TipoCambio::Tesoro)? {
            env.storage().instance().set(&Clave::Tesoro, &nuevo);
            CambioAplicado {
                cambio: Cambio::Tesoro(nuevo),
            }
            .publish(&env);
        }
        Ok(())
    }

    /// The admin cancels a pending proposal.
    pub fn cancelar_propuesta(env: Env, tipo: TipoCambio) -> Result<(), Error> {
        Self::admin(&env).require_auth();
        let p = Self::leer_propuesta(&env, tipo.clone())?;
        env.storage().instance().remove(&Clave::Propuesta(tipo));
        Self::renovar_instancia(&env);
        PropuestaCancelada { cambio: p.cambio }.publish(&env);
        Ok(())
    }

    // ---------- Museum rooms and sponsorship ----------

    /// A museum or institution opens its room inside Umbral. The identifier
    /// is calculated by the contract from the museum's account and a `semilla`
    /// (see `id_sala`), so nobody can take someone else's. It returns it.
    pub fn abrir_sala(env: Env, museo: Address, semilla: BytesN<32>) -> Result<BytesN<32>, Error> {
        museo.require_auth();
        let sala = Self::id_sala(env.clone(), museo.clone(), semilla);
        let clave = Clave::Sala(sala.clone());
        if env.storage().persistent().has(&clave) {
            return Err(Error::YaExiste);
        }
        env.storage().persistent().set(&clave, &museo);
        env.storage()
            .persistent()
            .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        Self::renovar_instancia(&env);
        SalaAbierta {
            sala: sala.clone(),
            museo,
        }
        .publish(&env);
        Ok(sala)
    }

    /// Umbral opens a room's show with dates, at its museum's request.
    /// While it lasts, each continuation on a work from that room leaves
    /// the room `parte_sala_bps` (from 0 to 40%), which is agreed for each
    /// show and stays published. The artist never goes below the floor. It starts
    /// at most 1 day before today and 365 days after, lasts at most 180
    /// days and a room cannot have two shows at once.
    pub fn abrir_muestra(
        env: Env,
        sala: BytesN<32>,
        desde: u64,
        hasta: u64,
        parte_sala_bps: u32,
    ) -> Result<(), Error> {
        Self::admin(&env).require_auth();
        if parte_sala_bps > MUESTRA_SALA_MAX_BPS {
            return Err(Error::PorcentajeInvalido);
        }
        Self::museo_de(env.clone(), sala.clone())?;
        let ahora = env.ledger().timestamp();
        if hasta <= desde
            || hasta <= ahora
            || hasta - desde > MUESTRA_MAX
            || desde.saturating_add(MUESTRA_ATRASO_MAX) < ahora
            || desde > ahora.saturating_add(MUESTRA_ANTICIPO_MAX)
        {
            return Err(Error::MuestraInvalida);
        }
        let clave = Clave::Muestra(sala.clone());
        let anterior: Option<Muestra> = env.storage().persistent().get(&clave);
        let mut numero: u32 = 1;
        if let Some(m) = anterior {
            if m.hasta >= ahora {
                return Err(Error::MuestraInvalida);
            }
            numero = m.numero.checked_add(1).ok_or(Error::Desborde)?;
        }
        env.storage().persistent().set(
            &clave,
            &Muestra {
                numero,
                desde,
                hasta,
                parte_sala_bps,
            },
        );
        Self::extender_hasta(&env, &clave, hasta);
        Self::extender_sala(&env, &sala);
        MuestraAbierta {
            sala,
            numero,
            desde,
            hasta,
            parte_sala_bps,
        }
        .publish(&env);
        Ok(())
    }

    /// Closes a room's show now (in progress or about to start). The room's
    /// museum or the admin signs it. Agreements signed with that
    /// show stop counting on their own and the room can open another right away.
    pub fn cerrar_muestra(env: Env, quien: Address, sala: BytesN<32>) -> Result<(), Error> {
        quien.require_auth();
        let museo = Self::museo_de(env.clone(), sala.clone())?;
        if quien != museo && quien != Self::admin(&env) {
            return Err(Error::NoAutorizado);
        }
        let clave = Clave::Muestra(sala.clone());
        let mut m: Muestra = env
            .storage()
            .persistent()
            .get(&clave)
            .ok_or(Error::MuestraInvalida)?;
        let ahora = env.ledger().timestamp();
        if m.hasta < ahora {
            return Err(Error::MuestraInvalida);
        }
        // It ends one second before now: it stops counting in this same ledger.
        m.hasta = ahora.saturating_sub(1);
        if m.desde > m.hasta {
            m.desde = m.hasta;
        }
        env.storage().persistent().set(&clave, &m);
        env.storage()
            .persistent()
            .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        Self::extender_sala(&env, &sala);
        MuestraCerrada {
            sala,
            quien,
            hasta: m.hasta,
        }
        .publish(&env);
        Ok(())
    }

    /// The room's museum approves an artist to join its shows. Without this
    /// approval, `aceptar_muestra` fails with `NoAutorizado`. The museum can revoke
    /// it whenever it wants with `revocar_artista`.
    pub fn aprobar_artista(env: Env, sala: BytesN<32>, artista: Address) -> Result<(), Error> {
        let museo = Self::museo_de(env.clone(), sala.clone())?;
        museo.require_auth();
        let clave = Clave::Aprobado(sala.clone(), artista.clone());
        env.storage().persistent().set(&clave, &true);
        env.storage()
            .persistent()
            .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        Self::extender_sala(&env, &sala);
        ArtistaAprobado { sala, artista }.publish(&env);
        Ok(())
    }

    /// The room's museum stops approving an artist and cancels their agreement with
    /// the show, if they had one. From that moment they cannot accept the room's shows
    /// or name it on new works, and marks on their works in the room go back to the
    /// usual split. What was already credited does not change: the artist's and the
    /// room's balances are withdrawn as always. Their works stay in the room, so the
    /// room's fund still pays its guests' marks on them. It fails with `NoExiste` if the artist
    /// had neither approval nor agreement.
    pub fn revocar_artista(env: Env, sala: BytesN<32>, artista: Address) -> Result<(), Error> {
        let museo = Self::museo_de(env.clone(), sala.clone())?;
        museo.require_auth();
        let almacen = env.storage().persistent();
        let clave_aprobado = Clave::Aprobado(sala.clone(), artista.clone());
        let clave_acuerdo = Clave::Acuerdo(sala.clone(), artista.clone());
        // An agreement without approval is cancelled too: the ones signed before
        // contrato-7, when the museum did not have to approve.
        // So is what an artist who already left still owed: the museum gives it up.
        let clave_salida = Clave::Salida(sala.clone(), artista.clone());
        let acuerdo_anulado = almacen.has(&clave_acuerdo) || almacen.has(&clave_salida);
        if !acuerdo_anulado && !almacen.has(&clave_aprobado) {
            return Err(Error::NoExiste);
        }
        almacen.remove(&clave_aprobado);
        almacen.remove(&clave_acuerdo);
        almacen.remove(&clave_salida);
        Self::extender_sala(&env, &sala);
        ArtistaRevocado {
            sala,
            artista,
            acuerdo_anulado,
        }
        .publish(&env);
        Ok(())
    }

    /// Whether the room's museum approved that artist.
    pub fn aprobado(env: Env, sala: BytesN<32>, artista: Address) -> bool {
        env.storage()
            .persistent()
            .has(&Clave::Aprobado(sala, artista))
    }

    /// The artist accepts, with their signature, the split of a room's show
    /// for their works in that room. Without this signature, their works keep the
    /// usual split even if the room is in a show. `numero`, `desde`,
    /// `hasta` and `parte_sala_bps` are the show the artist saw: if they do not
    /// match, it fails.
    /// The room's museum has to have approved them first (`aprobar_artista`).
    pub fn aceptar_muestra(
        env: Env,
        artista: Address,
        sala: BytesN<32>,
        numero: u32,
        desde: u64,
        hasta: u64,
        parte_sala_bps: u32,
    ) -> Result<(), Error> {
        artista.require_auth();
        let clave_muestra = Clave::Muestra(sala.clone());
        let m: Muestra = env
            .storage()
            .persistent()
            .get(&clave_muestra)
            .ok_or(Error::MuestraInvalida)?;
        if m.hasta < env.ledger().timestamp() {
            return Err(Error::MuestraInvalida);
        }
        if m.parte_sala_bps != parte_sala_bps {
            return Err(Error::PorcentajeInvalido);
        }
        if m.numero != numero || m.desde != desde || m.hasta != hasta {
            return Err(Error::MuestraInvalida);
        }
        // Only someone the museum approved gets in (or the museum itself): nobody joins someone else's room on their own.
        let museo = Self::museo_de(env.clone(), sala.clone())?;
        let clave_aprobado = Clave::Aprobado(sala.clone(), artista.clone());
        if artista != museo && !env.storage().persistent().has(&clave_aprobado) {
            return Err(Error::NoAutorizado);
        }
        if env.storage().persistent().has(&clave_aprobado) {
            env.storage()
                .persistent()
                .extend_ttl(&clave_aprobado, UMBRAL_VIDA, VIDA);
        }
        let clave = Clave::Acuerdo(sala.clone(), artista.clone());
        env.storage().persistent().set(&clave, &m);
        env.storage()
            .persistent()
            .remove(&Clave::Salida(sala.clone(), artista.clone()));
        Self::extender_hasta(&env, &clave, m.hasta);
        Self::extender_hasta(&env, &clave_muestra, m.hasta);
        Self::extender_sala(&env, &sala);
        MuestraAceptada {
            sala,
            artista,
            numero,
            desde: m.desde,
            parte_sala_bps,
        }
        .publish(&env);
        Ok(())
    }

    /// The artist leaves a room's show they had accepted. From
    /// that moment they cannot exhibit for free in it, and the works they had paid to
    /// exhibit go back to the usual split. **The works exhibited for free in that show keep
    /// the split they signed until it ends**: otherwise an artist could use the
    /// museum's room at no cost and then take away its share. They can
    /// accept it again with `aceptar_muestra`. It fails if they have no agreement.
    pub fn salir_de_muestra(env: Env, artista: Address, sala: BytesN<32>) -> Result<(), Error> {
        artista.require_auth();
        Self::museo_de(env.clone(), sala.clone())?;
        let clave = Clave::Acuerdo(sala.clone(), artista.clone());
        let acuerdo: Muestra = env
            .storage()
            .persistent()
            .get(&clave)
            .ok_or(Error::MuestraInvalida)?;
        env.storage().persistent().remove(&clave);
        let salida = Clave::Salida(sala.clone(), artista.clone());
        env.storage().persistent().set(&salida, &acuerdo);
        Self::extender_hasta(&env, &salida, acuerdo.hasta);
        Self::extender_sala(&env, &sala);
        MuestraAbandonada { sala, artista }.publish(&env);
        Ok(())
    }

    /// The museum that opened the room registers a person's arrival at the
    /// in-person event: the one who showed their QR at the entrance. That registration
    /// is what later lets them receive the "Estuve ahí" coin (see
    /// `llegada`). While it is unused, the room's fund also pays them
    /// a mark on a work from the room (that is not their own), once per
    /// registration and within 7 days of it (see `invitada`). It does not let them exhibit in the room. Only the museum
    /// decides who it registers, so nobody can empty the fund by creating
    /// accounts. A registration already used can be renewed for another event, and
    /// one that is still unused can be registered again after a day: it stays a single
    /// invitation and only the arrival date changes (see `llegada`).
    pub fn registrar_llegada(env: Env, sala: BytesN<32>, cuenta: Address) -> Result<(), Error> {
        let museo = Self::museo_de(env.clone(), sala.clone())?;
        museo.require_auth();
        let clave = Clave::Invitacion(sala.clone(), cuenta.clone());
        let disponible: bool = env.storage().persistent().get(&clave).unwrap_or(false);
        let ahora = env.ledger().timestamp();
        let anterior = Self::llegada(env.clone(), sala.clone(), cuenta.clone());
        if disponible && anterior.is_some_and(|t| ahora <= t.saturating_add(SEGUNDOS_DIA)) {
            return Err(Error::YaInvitada);
        }
        env.storage().persistent().set(&clave, &true);
        env.storage()
            .persistent()
            .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        let clave_llegada = Clave::Llegada(sala.clone(), cuenta.clone());
        env.storage().persistent().set(&clave_llegada, &ahora);
        env.storage()
            .persistent()
            .extend_ttl(&clave_llegada, UMBRAL_VIDA, VIDA);
        Self::extender_sala(&env, &sala);
        VisitanteInvitado { sala, cuenta }.publish(&env);
        Ok(())
    }

    /// Anyone (the museum or whoever supports it) puts money in a room's
    /// fund. That fund pays each visitor the museum invited for a
    /// mark on a work from the room. It never pays for exhibiting works. Loading it does
    /// not set how much it can pay: until the museum signs its cap (`fijar_tope_fondo`),
    /// the fund pays nothing.
    pub fn patrocinar(
        env: Env,
        quien: Address,
        sala: BytesN<32>,
        moneda: Address,
        monto: i128,
    ) -> Result<(), Error> {
        quien.require_auth();
        // Only currencies with prices are accepted.
        Self::precios(env.clone(), moneda.clone())?;
        if monto <= 0 {
            return Err(Error::MontoInvalido);
        }
        Self::museo_de(env.clone(), sala.clone())?;
        token::TokenClient::new(&env, &moneda).transfer(
            &quien,
            env.current_contract_address(),
            &monto,
        );
        let clave = Clave::Fondo(sala.clone(), moneda.clone());
        let actual: i128 = env.storage().persistent().get(&clave).unwrap_or(0);
        let nuevo = actual.checked_add(monto).ok_or(Error::Desborde)?;
        env.storage().persistent().set(&clave, &nuevo);
        env.storage()
            .persistent()
            .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        Self::extender_sala(&env, &sala);
        SalaPatrocinada {
            sala,
            quien,
            moneda,
            monto,
        }
        .publish(&env);
        Ok(())
    }

    /// The room's museum sets the most its fund pays for a mark
    /// in that currency. If the price rises above that
    /// cap, the fund stops paying until the museum accepts it: nobody else
    /// can make the fund pay a price the museum did not see. With
    /// a cap of 0 the fund is paused.
    pub fn fijar_tope_fondo(
        env: Env,
        sala: BytesN<32>,
        moneda: Address,
        tope: i128,
    ) -> Result<(), Error> {
        let museo = Self::museo_de(env.clone(), sala.clone())?;
        museo.require_auth();
        if tope < 0 {
            return Err(Error::MontoInvalido);
        }
        Self::guardar_tope(&env, &sala, &moneda, tope);
        Self::extender_sala(&env, &sala);
        Ok(())
    }

    /// The room's museum withdraws unused money from the fund. It does not go back
    /// to whoever sponsored it: it goes to the museum, which decides who to invite.
    pub fn retirar_fondo(
        env: Env,
        sala: BytesN<32>,
        moneda: Address,
        monto: i128,
    ) -> Result<(), Error> {
        let museo = Self::museo_de(env.clone(), sala.clone())?;
        museo.require_auth();
        if monto <= 0 {
            return Err(Error::MontoInvalido);
        }
        let clave = Clave::Fondo(sala.clone(), moneda.clone());
        let fondo: i128 = env.storage().persistent().get(&clave).unwrap_or(0);
        if fondo < monto {
            return Err(Error::FondoInsuficiente);
        }
        if fondo == monto {
            env.storage().persistent().remove(&clave);
        } else {
            let queda = fondo.checked_sub(monto).ok_or(Error::Desborde)?;
            env.storage().persistent().set(&clave, &queda);
            env.storage()
                .persistent()
                .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        }
        token::TokenClient::new(&env, &moneda).transfer(
            &env.current_contract_address(),
            &museo,
            &monto,
        );
        Self::extender_sala(&env, &sala);
        FondoRetirado {
            sala,
            museo,
            moneda,
            monto,
        }
        .publish(&env);
        Ok(())
    }

    // ---------- User actions ----------

    /// Leaves a new mark (exhibits a work). The price goes to the Umbral museum.
    /// **At an in-person UMBRAL ABIERTO it is free** for the museum and for the
    /// artists who signed their show (see `expone_gratis`): nothing is charged and
    /// the work is recorded in the room. With no room, or with a room with no show
    /// in force (exhibition on the web), it costs `precios.huella`.
    /// To name a room a real link is required: being its museum or having accepted
    /// its show (in progress or about to start); otherwise, `NoAutorizado`. A
    /// visitor's registration does not count: the room's fund pays marks on works, never
    /// the works themselves.
    /// Always returns `false`: until contrato-9 it said whether the fund had paid.
    /// The contract calculates the identifier (see `id_de`).
    /// `precio_max`: the most whoever signs accepts to pay; if the price
    /// rose, it fails instead of charging more. It is not compared if it is free.
    pub fn dejar_huella(
        env: Env,
        autor: Address,
        digest: BytesN<32>,
        admite_respuestas: bool,
        moneda: Address,
        precio_max: i128,
        sala: Option<BytesN<32>>,
    ) -> Result<bool, Error> {
        autor.require_auth();
        let precios = Self::precios(env.clone(), moneda.clone())?;
        // Exhibiting at an in-person UMBRAL ABIERTO costs nothing. It only counts with
        // a real room and a show that UMBRAL loaded and that is still in force.
        let gratis = match &sala {
            Some(s) => Self::exposicion_gratis(&env, s, &autor),
            None => None,
        };
        if gratis.is_none() && precios.huella > precio_max {
            return Err(Error::PrecioSuperado);
        }
        let id = Self::id_de(env.clone(), autor.clone(), digest.clone());
        Self::exigir_id_libre(&env, &id)?;

        if let Some(s) = &sala {
            match gratis {
                Some(m) => {
                    Self::contar_obra_gratis(&env, s, &m);
                    let clave = Clave::ObraDeMuestra(id.clone());
                    env.storage().persistent().set(&clave, &m.numero);
                    Self::extender_hasta(&env, &clave, m.hasta);
                }
                None => {
                    let museo = Self::museo_de(env.clone(), s.clone())?;
                    Self::extender_sala(&env, s);
                    if autor != museo && !Self::acuerdo_vigente(&env, s, &autor) {
                        return Err(Error::NoAutorizado);
                    }
                    Self::cobrar_y_repartir(
                        &env,
                        Some(&autor),
                        &moneda,
                        precios.huella,
                        None,
                        None,
                    )?;
                }
            }
        } else {
            Self::cobrar_y_repartir(&env, Some(&autor), &moneda, precios.huella, None, None)?;
        }
        let artista = autor.clone();
        let raiz = id.clone();
        Self::fijar_parte_obra(&env, &raiz);
        Self::guardar_nueva(
            &env,
            id,
            Nueva {
                autor,
                artista,
                digest,
                padre: None,
                raiz,
                sala,
                presencial: false,
                admite_respuestas,
            },
        );
        Ok(false)
    }

    /// Continues an existing mark. A share of the payment is credited to the
    /// artist who opened the work (whatever the level of the chain) and the
    /// rest goes to Umbral. Whoever wrote the continued mark is not paid.
    /// It fails if the continued mark or the root work were withdrawn.
    /// If the work belongs to a room, the museum invited whoever comments, the fund
    /// is enough and it is not their own work, the room's fund pays (with the
    /// same split) and the continuation is marked as in-person. If
    /// any of that is missing, whoever comments pays and the invitation is not spent.
    /// `precio_max`: the most whoever signs accepts to pay.
    pub fn comentar(
        env: Env,
        autor: Address,
        digest: BytesN<32>,
        padre: BytesN<32>,
        admite_respuestas: bool,
        moneda: Address,
        precio_max: i128,
    ) -> Result<(), Error> {
        autor.require_auth();
        let precios = Self::precios(env.clone(), moneda.clone())?;
        if precios.comentario > precio_max {
            return Err(Error::PrecioSuperado);
        }
        let precio = precios.comentario;
        Self::continuar(
            env,
            autor,
            digest,
            padre,
            admite_respuestas,
            moneda,
            precio,
            precio,
        )?;
        Ok(())
    }

    /// Like `comentar`, but whoever signs chooses how much they pay: the price is the
    /// minimum and the whole amount is split the same way. If the room's fund pays,
    /// it covers the price and the difference comes from whoever signs.
    pub fn comentar_con_monto(
        env: Env,
        autor: Address,
        digest: BytesN<32>,
        padre: BytesN<32>,
        admite_respuestas: bool,
        moneda: Address,
        monto: i128,
    ) -> Result<(), Error> {
        autor.require_auth();
        let precio = Self::precios(env.clone(), moneda.clone())?.comentario;
        if monto < precio {
            return Err(Error::MontoInvalido);
        }
        let id = Self::continuar(
            env.clone(),
            autor,
            digest,
            padre,
            admite_respuestas,
            moneda.clone(),
            precio,
            monto,
        )?;
        MarcaDejada { id, moneda, monto }.publish(&env);
        Ok(())
    }
    /// Voluntary support of any amount on any active mark of an
    /// active work. The artist's share (`parte_autor`, the same as on a
    /// mark outside a show) is credited to them (they withdraw it with `cobrar`)
    /// and the rest goes to Umbral, which also keeps what is left from
    /// rounding. Whoever wrote a reply is not paid.
    pub fn apoyar(
        env: Env,
        quien: Address,
        id: BytesN<32>,
        moneda: Address,
        monto: i128,
    ) -> Result<(), Error> {
        quien.require_auth();
        // Only currencies the museum enabled are accepted.
        Self::precios(env.clone(), moneda.clone())?;
        if monto <= 0 {
            return Err(Error::MontoInvalido);
        }
        let mut huella = Self::obtener(env.clone(), id.clone())?;
        Self::exigir_activa(&env, &id, &huella)?;

        // First the artist's share; the rounding stays on Umbral's side,
        // as in the rest of the contract.
        let bps_artista = Self::parte_de_obra(&env, &huella.raiz);
        let para_artista = Self::parte_de(monto, bps_artista)?;
        let para_umbral = monto.checked_sub(para_artista).ok_or(Error::Desborde)?;
        token::TokenClient::new(&env, &moneda).transfer(
            &quien,
            env.current_contract_address(),
            &monto,
        );
        if para_artista > 0 {
            Self::sumar_saldo(&env, &huella.artista, &moneda, para_artista);
        }
        Self::pagar_a_umbral(&env, &moneda, para_umbral);

        huella.apoyos = huella.apoyos.checked_add(1).ok_or(Error::Desborde)?;
        Self::guardar(&env, &id, &huella);
        Self::renovar_instancia(&env);
        HuellaApoyada {
            id,
            quien,
            moneda,
            monto,
        }
        .publish(&env);
        Ok(())
    }

    /// Anyone can renew a mark's lifetime so it is not
    /// archived for lack of activity. It does not change any datum.
    pub fn renovar(env: Env, id: BytesN<32>) -> Result<(), Error> {
        Self::extender(&env, &Clave::Huella(id.clone()), Error::NoExiste)?;
        let parte = Clave::ParteObra(id);
        if env.storage().persistent().has(&parte) {
            env.storage()
                .persistent()
                .extend_ttl(&parte, UMBRAL_VIDA, VIDA);
        }
        Ok(())
    }

    /// Anyone can renew the lifetime of an account's balance in a
    /// currency. It does not change the amount.
    pub fn renovar_saldo(env: Env, autor: Address, moneda: Address) -> Result<(), Error> {
        Self::extender(&env, &Clave::Saldo(autor, moneda), Error::NadaParaCobrar)
    }

    /// Anyone can renew the lifetime of a room's fund in a currency.
    pub fn renovar_fondo(env: Env, sala: BytesN<32>, moneda: Address) -> Result<(), Error> {
        Self::extender(&env, &Clave::Fondo(sala, moneda), Error::NoExiste)
    }

    /// Anyone can renew the lifetime of a room and of its show.
    pub fn renovar_sala(env: Env, sala: BytesN<32>) -> Result<(), Error> {
        Self::extender(&env, &Clave::Sala(sala.clone()), Error::SalaNoExiste)?;
        let muestra = Clave::Muestra(sala);
        if env.storage().persistent().has(&muestra) {
            env.storage()
                .persistent()
                .extend_ttl(&muestra, UMBRAL_VIDA, VIDA);
        }
        Ok(())
    }

    /// Anyone can renew the lifetime of an artist's agreement with a
    /// room's show: until the end of that show, and at least the
    /// usual lifetime.
    pub fn renovar_acuerdo(env: Env, sala: BytesN<32>, artista: Address) -> Result<(), Error> {
        let clave = Clave::Acuerdo(sala, artista);
        let a: Muestra = env
            .storage()
            .persistent()
            .get(&clave)
            .ok_or(Error::NoExiste)?;
        Self::extender_hasta(&env, &clave, a.hasta);
        Self::renovar_instancia(&env);
        Ok(())
    }

    /// The artist withdraws what they collected in a currency. Returns the amount withdrawn.
    /// It works even if the currency is no longer accepted for new payments.
    pub fn cobrar(env: Env, autor: Address, moneda: Address) -> Result<i128, Error> {
        autor.require_auth();
        let clave = Clave::Saldo(autor.clone(), moneda.clone());
        let monto: i128 = env.storage().persistent().get(&clave).unwrap_or(0);
        if monto <= 0 {
            return Err(Error::NadaParaCobrar);
        }
        // The balance is set to zero first and then it is paid.
        env.storage().persistent().remove(&clave);
        token::TokenClient::new(&env, &moneda).transfer(
            &env.current_contract_address(),
            &autor,
            &monto,
        );
        Self::renovar_instancia(&env);
        Cobro {
            autor,
            moneda,
            monto,
        }
        .publish(&env);
        Ok(monto)
    }

    /// The author withdraws their mark: it stops accepting comments and supports.
    /// The historical record is not deleted.
    pub fn retirar(env: Env, autor: Address, id: BytesN<32>) -> Result<(), Error> {
        autor.require_auth();
        let huella = Self::obtener(env.clone(), id.clone())?;
        if huella.autor != autor {
            return Err(Error::NoEsElAutor);
        }
        Self::desactivar(&env, id, false)
    }

    // ---------- Queries ----------

    /// Identifier of a mark: SHA-256 of the author's account followed by the
    /// content code. The contract calculates it, so nobody can take
    /// someone else's identifier or end up as the author of someone else's submission.
    pub fn id_de(env: Env, autor: Address, digest: BytesN<32>) -> BytesN<32> {
        Self::hash_de(&env, &autor, digest)
    }

    /// Identifier of a room: SHA-256 of the bytes "sala", followed by the
    /// museum's account (in XDR, as in `id_de`) and by the seed. The prefix
    /// separates it from mark identifiers.
    pub fn id_sala(env: Env, museo: Address, semilla: BytesN<32>) -> BytesN<32> {
        let mut todo = Bytes::from_slice(&env, b"sala");
        todo.append(&museo.to_xdr(&env));
        todo.append(&Bytes::from(semilla));
        env.crypto().sha256(&todo).to_bytes()
    }

    /// Whether an account has an invitation in a room that is unused and still valid
    /// (up to `VALIDEZ_INVITACION` after its arrival).
    pub fn invitada(env: Env, sala: BytesN<32>, cuenta: Address) -> bool {
        let sin_usar = env
            .storage()
            .persistent()
            .get(&Clave::Invitacion(sala.clone(), cuenta.clone()))
            .unwrap_or(false);
        sin_usar && Self::llegada_reciente(&env, &sala, &cuenta)
    }

    pub fn obtener(env: Env, id: BytesN<32>) -> Result<Huella, Error> {
        env.storage()
            .persistent()
            .get(&Clave::Huella(id))
            .ok_or(Error::NoExiste)
    }

    pub fn saldo(env: Env, autor: Address, moneda: Address) -> i128 {
        env.storage()
            .persistent()
            .get(&Clave::Saldo(autor, moneda))
            .unwrap_or(0)
    }

    pub fn precios(env: Env, moneda: Address) -> Result<Precios, Error> {
        env.storage()
            .instance()
            .get(&Clave::Precios(moneda))
            .ok_or(Error::MonedaNoAceptada)
    }

    /// Who opened a room.
    pub fn museo_de(env: Env, sala: BytesN<32>) -> Result<Address, Error> {
        env.storage()
            .persistent()
            .get(&Clave::Sala(sala))
            .ok_or(Error::SalaNoExiste)
    }

    /// Whether an artist accepted the show that room has loaded.
    pub fn acepto_muestra(env: Env, sala: BytesN<32>, artista: Address) -> bool {
        let m: Option<Muestra> = env
            .storage()
            .persistent()
            .get(&Clave::Muestra(sala.clone()));
        let aceptada: Option<Muestra> = env
            .storage()
            .persistent()
            .get(&Clave::Acuerdo(sala, artista));
        match (m, aceptada) {
            (Some(m), Some(a)) => m == a,
            _ => false,
        }
    }

    /// Whether `autor` can exhibit a work in that room for free right now: the room
    /// exists, UMBRAL loaded a show for it that is in progress or starts within 30
    /// days, that show has not used up its free works (`obras_gratis`, up to 200) and
    /// `autor` is the room's museum or an artist the museum approved who signed that
    /// same show. Any other case pays the price of exhibiting on the web
    /// (`precios.huella`).
    pub fn expone_gratis(env: Env, sala: BytesN<32>, autor: Address) -> bool {
        Self::exposicion_gratis(&env, &sala, &autor).is_some()
    }

    /// How many works were exhibited for free in that show of the room.
    pub fn obras_gratis(env: Env, sala: BytesN<32>, numero: u32) -> u32 {
        env.storage()
            .persistent()
            .get(&Clave::ObrasGratis(sala, numero))
            .unwrap_or(0)
    }

    /// A room's show, if it ever had one.
    pub fn muestra(env: Env, sala: BytesN<32>) -> Option<Muestra> {
        env.storage().persistent().get(&Clave::Muestra(sala))
    }

    /// How much is left in a room's sponsorship fund.
    pub fn fondo(env: Env, sala: BytesN<32>, moneda: Address) -> i128 {
        env.storage()
            .persistent()
            .get(&Clave::Fondo(sala, moneda))
            .unwrap_or(0)
    }

    /// The most a room's fund pays for a mark on a work
    /// in that currency. 0 if the museum has not set it yet.
    pub fn tope_fondo(env: Env, sala: BytesN<32>, moneda: Address) -> i128 {
        env.storage()
            .persistent()
            .get(&Clave::TopeFondo(sala, moneda))
            .unwrap_or(0)
    }

    pub fn parte_autor(env: Env) -> u32 {
        Self::dato(&env, &Clave::ParteAutor)
    }

    /// Artist's share that applies to a work (by its root work) outside
    /// a show: the one in force when it was exhibited.
    pub fn parte_obra(env: Env, raiz: BytesN<32>) -> u32 {
        Self::parte_de_obra(&env, &raiz)
    }

    pub fn tesoro(env: Env) -> Address {
        Self::dato(&env, &Clave::Tesoro)
    }

    pub fn administrador(env: Env) -> Address {
        Self::admin(&env)
    }

    /// Version of the shape of the stored data. A contract from before
    /// this number did not store it: it counts as 1.
    pub fn version(env: Env) -> u32 {
        env.storage().instance().get(&Clave::Version).unwrap_or(1)
    }

    /// Whether the room ever invited that account, whether or not they used the
    /// invitation. It does not say when: the coin contract asks for `llegada`.
    pub fn registrada(env: Env, sala: BytesN<32>, cuenta: Address) -> bool {
        env.storage()
            .persistent()
            .has(&Clave::Invitacion(sala, cuenta))
    }

    /// When the museum last registered that person's arrival (seconds since 1970).
    /// Nothing if it never did, or if it did before contrato-10.
    pub fn llegada(env: Env, sala: BytesN<32>, cuenta: Address) -> Option<u64> {
        env.storage()
            .persistent()
            .get(&Clave::Llegada(sala, cuenta))
    }

    /// Seconds between proposing a sensitive change and being able to apply it.
    /// On testnet it is always 0. The coin contract uses this same period.
    pub fn plazo_aviso(env: Env) -> u64 {
        if env.ledger().network_id() == BytesN::from_array(&env, &RED_DE_PRUEBA) {
            return 0;
        }
        Self::dato(&env, &Clave::PlazoAviso)
    }

    /// The pending proposal of a type, if there is one.
    pub fn propuesta(env: Env, tipo: TipoCambio) -> Option<Propuesta> {
        env.storage().instance().get(&Clave::Propuesta(tipo))
    }
}

// ---------- Internal functions ----------

/// Data of a new mark before storing it.
struct Nueva {
    autor: Address,
    artista: Address,
    digest: BytesN<32>,
    padre: Option<BytesN<32>>,
    raiz: BytesN<32>,
    sala: Option<BytesN<32>>,
    presencial: bool,
    admite_respuestas: bool,
}

impl Umbral {
    fn admin(env: &Env) -> Address {
        Self::dato(env, &Clave::Admin)
    }

    fn renovar_instancia(env: &Env) {
        env.storage().instance().extend_ttl(UMBRAL_VIDA, VIDA);
    }

    /// Renews the lifetime of a room (that already exists) and of the instance.
    fn extender_sala(env: &Env, sala: &BytesN<32>) {
        env.storage()
            .persistent()
            .extend_ttl(&Clave::Sala(sala.clone()), UMBRAL_VIDA, VIDA);
        Self::renovar_instancia(env);
    }

    /// Extends the lifetime of a persistent datum without rewriting it. If it does not
    /// exist, it returns `si_falta`.
    fn extender(env: &Env, clave: &Clave, si_falta: Error) -> Result<(), Error> {
        if !env.storage().persistent().has(clave) {
            return Err(si_falta);
        }
        env.storage()
            .persistent()
            .extend_ttl(clave, UMBRAL_VIDA, VIDA);
        Self::renovar_instancia(env);
        Ok(())
    }

    /// Extends the lifetime of a persistent datum at least until the date
    /// `hasta` (seconds since 1970) plus one day of margin, and at least the
    /// usual lifetime. It never goes past the maximum the network allows.
    fn extender_hasta(env: &Env, clave: &Clave, hasta: u64) {
        let ahora = env.ledger().timestamp();
        let ledgers = hasta.saturating_sub(ahora) / SEGUNDOS_LEDGER;
        let max = env.storage().max_ttl();
        let objetivo = u32::try_from(ledgers)
            .unwrap_or(u32::MAX)
            .saturating_add(DIA)
            .max(VIDA)
            .min(max);
        env.storage()
            .persistent()
            .extend_ttl(clave, objetivo.saturating_sub(DIA), objetivo);
    }

    fn hash_de(env: &Env, cuenta: &Address, datos: BytesN<32>) -> BytesN<32> {
        let mut todo: Bytes = cuenta.clone().to_xdr(env);
        todo.append(&Bytes::from(datos));
        env.crypto().sha256(&todo).to_bytes()
    }

    /// Stores a proposal (replaces the pending one of the same type and restarts
    /// the period). Only the admin. Returns from when it applies.
    fn proponer(env: &Env, tipo: TipoCambio, cambio: Cambio) -> Result<u64, Error> {
        Self::admin(env).require_auth();
        let plazo = Self::plazo_aviso(env.clone());
        let aplicable_desde = env
            .ledger()
            .timestamp()
            .checked_add(plazo)
            .ok_or(Error::Desborde)?;
        let aplicable_hasta = aplicable_desde
            .checked_add(VIGENCIA_PROPUESTA)
            .ok_or(Error::Desborde)?;
        let p = Propuesta {
            cambio: cambio.clone(),
            aplicable_desde,
            aplicable_hasta,
        };
        env.storage().instance().set(&Clave::Propuesta(tipo), &p);
        Self::renovar_instancia(env);
        CambioPropuesto {
            cambio,
            aplicable_desde,
            aplicable_hasta,
        }
        .publish(env);
        Ok(aplicable_desde)
    }

    fn leer_propuesta(env: &Env, tipo: TipoCambio) -> Result<Propuesta, Error> {
        env.storage()
            .instance()
            .get(&Clave::Propuesta(tipo))
            .ok_or(Error::NoHayPropuesta)
    }

    /// Takes the pending proposal of a type if its period has already passed and it has
    /// not expired yet, and returns the change. The signature is checked before, in each
    /// `aplicar_*`. An expired one stays stored until it is cancelled or
    /// replaced with another proposal, but it can no longer be applied.
    fn tomar_propuesta(env: &Env, tipo: TipoCambio) -> Result<Cambio, Error> {
        let p = Self::leer_propuesta(env, tipo.clone())?;
        let ahora = env.ledger().timestamp();
        if ahora < p.aplicable_desde {
            return Err(Error::PlazoNoCumplido);
        }
        if ahora > p.aplicable_hasta {
            return Err(Error::PropuestaVencida);
        }
        env.storage().instance().remove(&Clave::Propuesta(tipo));
        Self::renovar_instancia(env);
        Ok(p.cambio)
    }

    /// The mark has to be active, and so does each mark it
    /// descends from, up to the root work. That way withdrawing or moderating a mark cuts
    /// everything that hangs from it, not only when it is the root. Returns how many
    /// replies there are between the mark and the root. Beyond `PROFUNDIDAD_MAX`
    /// it fails: no chain is accepted without checking it whole.
    fn exigir_activa(env: &Env, id: &BytesN<32>, huella: &Huella) -> Result<u32, Error> {
        if !huella.activa {
            return Err(Error::Retirada);
        }
        let mut actual = huella.padre.clone();
        let mut revisadas = 0;
        while let Some(p) = actual {
            if p == huella.raiz {
                break;
            }
            if revisadas >= PROFUNDIDAD_MAX {
                return Err(Error::CadenaMuyLarga);
            }
            let h = Self::obtener(env.clone(), p)?;
            if !h.activa {
                return Err(Error::Retirada);
            }
            actual = h.padre;
            revisadas += 1;
        }
        if huella.raiz != *id {
            let raiz = Self::obtener(env.clone(), huella.raiz.clone())?;
            if !raiz.activa {
                return Err(Error::Retirada);
            }
        }
        Ok(revisadas)
    }

    /// If the mark belongs to a room whose show is in progress today and the
    /// artist accepted that show, it returns the museum and the agreed share. If the
    /// artist left it, the same goes for the works they exhibited for free in it.
    /// It renews the lifetime of the show, of the agreement and of the room it reads.
    fn museo_en_muestra(
        env: &Env,
        sala: &Option<BytesN<32>>,
        artista: &Address,
        raiz: &BytesN<32>,
    ) -> Option<(Address, u32)> {
        let s = sala.clone()?;
        let clave_muestra = Clave::Muestra(s.clone());
        let m: Muestra = env.storage().persistent().get(&clave_muestra)?;
        Self::extender_hasta(env, &clave_muestra, m.hasta);
        let ahora = env.ledger().timestamp();
        if ahora < m.desde || ahora > m.hasta {
            return None;
        }
        let clave_acuerdo = Clave::Acuerdo(s.clone(), artista.clone());
        let acuerdo: Option<Muestra> = env.storage().persistent().get(&clave_acuerdo);
        match acuerdo {
            Some(aceptada) => {
                Self::extender_hasta(env, &clave_acuerdo, aceptada.hasta);
                if aceptada != m {
                    return None;
                }
            }
            None if Self::sigue_comprometida(env, &s, artista, raiz, &m) => {}
            None => return None,
        }
        let museo: Address = env.storage().persistent().get(&Clave::Sala(s.clone()))?;
        Self::extender_sala(env, &s);
        Some((museo, m.parte_sala_bps))
    }

    /// Whether the artist left the show `m` but this work was exhibited for free in it.
    fn sigue_comprometida(
        env: &Env,
        sala: &BytesN<32>,
        artista: &Address,
        raiz: &BytesN<32>,
        m: &Muestra,
    ) -> bool {
        let almacen = env.storage().persistent();
        let salida: Option<Muestra> = almacen.get(&Clave::Salida(sala.clone(), artista.clone()));
        let numero: Option<u32> = almacen.get(&Clave::ObraDeMuestra(raiz.clone()));
        salida.as_ref() == Some(m) && numero == Some(m.numero)
    }

    /// Reads a datum the constructor always stores. If it were missing, the operation
    /// stops with a clear error and nothing changes.
    fn dato<T: TryFromVal<Env, Val>>(env: &Env, clave: &Clave) -> T {
        match env.storage().instance().get(clave) {
            Some(v) => v,
            None => soroban_sdk::panic_with_error!(env, Error::FaltaDato),
        }
    }

    fn fijar_parte_obra(env: &Env, raiz: &BytesN<32>) {
        let bps: u32 = Self::dato(env, &Clave::ParteAutor);
        let clave = Clave::ParteObra(raiz.clone());
        env.storage().persistent().set(&clave, &bps);
        env.storage()
            .persistent()
            .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
    }

    fn parte_de_obra(env: &Env, raiz: &BytesN<32>) -> u32 {
        let clave = Clave::ParteObra(raiz.clone());
        if let Some(bps) = env.storage().persistent().get(&clave) {
            env.storage()
                .persistent()
                .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
            return bps;
        }
        let inst = env.storage().instance();
        inst.get(&Clave::ParteBase)
            .unwrap_or_else(|| Self::dato(env, &Clave::ParteAutor))
    }

    /// `monto * bps / 10000`, with overflow checks. Rounds down:
    /// what is left from rounding goes to the treasury.
    fn parte_de(monto: i128, bps: u32) -> Result<i128, Error> {
        Ok(monto.checked_mul(bps as i128).ok_or(Error::Desborde)? / (TOTAL_BPS as i128))
    }

    /// Whether the museum registered that arrival at most `VALIDEZ_INVITACION` ago.
    fn llegada_reciente(env: &Env, sala: &BytesN<32>, cuenta: &Address) -> bool {
        let ahora = env.ledger().timestamp();
        Self::llegada(env.clone(), sala.clone(), cuenta.clone())
            .is_some_and(|t| ahora <= t.saturating_add(VALIDEZ_INVITACION))
    }

    /// Whether an account has an unused and still valid invitation in a room. If the
    /// invitation exists, its lifetime is renewed.
    fn invitacion_disponible(env: &Env, sala: &BytesN<32>, cuenta: &Address) -> bool {
        let clave = Clave::Invitacion(sala.clone(), cuenta.clone());
        let disponible: Option<bool> = env.storage().persistent().get(&clave);
        if disponible.is_some() {
            env.storage()
                .persistent()
                .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        }
        disponible.unwrap_or(false) && Self::llegada_reciente(env, sala, cuenta)
    }

    /// The show under which a work by `autor` in `sala` is exhibited at no cost (in-person
    /// UMBRAL ABIERTO), if there is one. The room has to exist and have a show, which only
    /// the admin can load (`abrir_muestra`), which has not ended, starts within `MONTAJE`
    /// and has free works left (`OBRAS_GRATIS_MAX`). Whoever
    /// exhibits has to be the room's museum or an artist with an agreement
    /// in force (`acuerdo_vigente`: the museum approved them and they signed that show). A
    /// room opened by anyone, with no UMBRAL show, is never free.
    fn exposicion_gratis(env: &Env, sala: &BytesN<32>, autor: &Address) -> Option<Muestra> {
        let almacen = env.storage().persistent();
        let museo: Address = almacen.get(&Clave::Sala(sala.clone()))?;
        let m: Muestra = almacen.get(&Clave::Muestra(sala.clone()))?;
        let ahora = env.ledger().timestamp();
        if ahora > m.hasta || ahora.saturating_add(MONTAJE) < m.desde {
            return None;
        }
        if Self::obras_gratis(env.clone(), sala.clone(), m.numero) >= OBRAS_GRATIS_MAX {
            return None;
        }
        (*autor == museo || Self::acuerdo_vigente(env, sala, autor)).then_some(m)
    }

    /// Adds one to the free works of that show.
    fn contar_obra_gratis(env: &Env, sala: &BytesN<32>, m: &Muestra) {
        let clave = Clave::ObrasGratis(sala.clone(), m.numero);
        let van = Self::obras_gratis(env.clone(), sala.clone(), m.numero);
        env.storage()
            .persistent()
            .set(&clave, &van.saturating_add(1));
        Self::extender_hasta(env, &clave, m.hasta);
    }

    /// Whether the artist accepted the show the room has loaded and that
    /// show has not ended yet (in progress or about to start). It renews the
    /// lifetime of the show and of the agreement it reads.
    fn acuerdo_vigente(env: &Env, sala: &BytesN<32>, artista: &Address) -> bool {
        let clave_muestra = Clave::Muestra(sala.clone());
        let m: Muestra = match env.storage().persistent().get(&clave_muestra) {
            Some(m) => m,
            None => return false,
        };
        Self::extender_hasta(env, &clave_muestra, m.hasta);
        let clave_acuerdo = Clave::Acuerdo(sala.clone(), artista.clone());
        let aceptada: Muestra = match env.storage().persistent().get(&clave_acuerdo) {
            Some(a) => a,
            None => return false,
        };
        Self::extender_hasta(env, &clave_acuerdo, aceptada.hasta);
        aceptada == m && env.ledger().timestamp() <= m.hasta
    }

    /// Whether the room's fund in that currency is enough for `precio`. If the
    /// fund exists, its lifetime is renewed.
    fn fondo_alcanza(env: &Env, sala: &BytesN<32>, moneda: &Address, precio: i128) -> bool {
        let clave = Clave::Fondo(sala.clone(), moneda.clone());
        let fondo: Option<i128> = env.storage().persistent().get(&clave);
        if fondo.is_some() {
            env.storage()
                .persistent()
                .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        }
        fondo.unwrap_or(0) >= precio && precio <= Self::tope_vigente(env, sala, moneda)
    }

    /// The cap the museum set for its room's fund (0 if there is none).
    /// If it exists, its lifetime is renewed.
    fn tope_vigente(env: &Env, sala: &BytesN<32>, moneda: &Address) -> i128 {
        let clave = Clave::TopeFondo(sala.clone(), moneda.clone());
        let tope: Option<i128> = env.storage().persistent().get(&clave);
        if tope.is_some() {
            env.storage()
                .persistent()
                .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        }
        tope.unwrap_or(0)
    }

    fn guardar_tope(env: &Env, sala: &BytesN<32>, moneda: &Address, tope: i128) {
        let clave = Clave::TopeFondo(sala.clone(), moneda.clone());
        env.storage().persistent().set(&clave, &tope);
        env.storage()
            .persistent()
            .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        TopeFondoFijado {
            sala: sala.clone(),
            moneda: moneda.clone(),
            tope,
        }
        .publish(env);
    }

    /// Spends the account's invitation and subtracts `precio` from the room's
    /// fund. The money does not move: it is already in the contract and whoever
    /// calls splits it. It fails with `FondoInsuficiente` if the fund is not enough, and with
    /// `NoAutorizado` if the account does not have an unused and valid invitation.
    fn usar_patrocinio(
        env: &Env,
        sala: &BytesN<32>,
        autor: &Address,
        moneda: &Address,
        precio: i128,
    ) -> Result<(), Error> {
        if precio <= 0 {
            return Err(Error::PrecioInvalido);
        }
        let invitacion = Clave::Invitacion(sala.clone(), autor.clone());
        if !Self::invitada(env.clone(), sala.clone(), autor.clone()) {
            return Err(Error::NoAutorizado);
        }
        let clave = Clave::Fondo(sala.clone(), moneda.clone());
        let fondo: i128 = env.storage().persistent().get(&clave).unwrap_or(0);
        if fondo < precio || precio > Self::tope_vigente(env, sala, moneda) {
            return Err(Error::FondoInsuficiente);
        }
        let queda = fondo.checked_sub(precio).ok_or(Error::Desborde)?;
        env.storage().persistent().set(&clave, &queda);
        env.storage()
            .persistent()
            .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        env.storage().persistent().set(&invitacion, &false);
        env.storage()
            .persistent()
            .extend_ttl(&invitacion, UMBRAL_VIDA, VIDA);
        FondoUsado {
            sala: sala.clone(),
            cuenta: autor.clone(),
            moneda: moneda.clone(),
            monto: precio,
        }
        .publish(env);
        Ok(())
    }

    fn sumar_saldo(env: &Env, autor: &Address, moneda: &Address, monto: i128) {
        let clave = Clave::Saldo(autor.clone(), moneda.clone());
        let actual: i128 = env.storage().persistent().get(&clave).unwrap_or(0);
        let nuevo = match actual.checked_add(monto) {
            Some(n) => n,
            None => soroban_sdk::panic_with_error!(env, Error::Desborde),
        };
        env.storage().persistent().set(&clave, &nuevo);
        env.storage()
            .persistent()
            .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
        SaldoAcreditado {
            beneficiario: autor.clone(),
            moneda: moneda.clone(),
            monto,
        }
        .publish(env);
    }

    fn exigir_id_libre(env: &Env, id: &BytesN<32>) -> Result<(), Error> {
        if env.storage().persistent().has(&Clave::Huella(id.clone())) {
            return Err(Error::YaExiste);
        }
        Ok(())
    }

    /// What `comentar` and `comentar_con_monto` share.
    #[allow(clippy::too_many_arguments)]
    fn continuar(
        env: Env,
        autor: Address,
        digest: BytesN<32>,
        padre: BytesN<32>,
        admite_respuestas: bool,
        moneda: Address,
        precio: i128,
        monto: i128,
    ) -> Result<BytesN<32>, Error> {
        let id = Self::id_de(env.clone(), autor.clone(), digest.clone());
        Self::exigir_id_libre(&env, &id)?;

        let mut original = Self::obtener(env.clone(), padre.clone())?;
        // The new mark hangs one step lower: it also has to fit in what is checked.
        if Self::exigir_activa(&env, &padre, &original)? >= PROFUNDIDAD_MAX {
            return Err(Error::CadenaMuyLarga);
        }
        if !original.admite_respuestas {
            return Err(Error::NoAdmiteRespuestas);
        }

        // In-person event: if the work belongs to a room, the museum invited
        // whoever comments, the fund is enough and it is not their own work, the room's
        // fund pays. The split is the same. If any of that is missing,
        // whoever comments pays and the invitation stays unspent.
        let mut patrocinada = false;
        if let Some(s) = original.sala.clone() {
            if autor != original.artista
                && Self::invitacion_disponible(&env, &s, &autor)
                && Self::fondo_alcanza(&env, &s, &moneda, precio)
            {
                Self::extender_sala(&env, &s);
                Self::usar_patrocinio(&env, &s, &autor, &moneda, precio)?;
                patrocinada = true;
            }
        }
        let museo = Self::museo_en_muestra(&env, &original.sala, &original.artista, &original.raiz);
        let artista = (&original.artista, Self::parte_de_obra(&env, &original.raiz));
        let museo = museo.as_ref().map(|(m, bps)| (m, *bps));
        // What the fund paid is already in the contract; whoever signs puts in the rest.
        let del_fondo = if patrocinada { precio } else { 0 };
        if del_fondo > 0 {
            Self::cobrar_y_repartir(&env, None, &moneda, del_fondo, Some(artista), museo)?;
        }
        if monto > del_fondo {
            Self::cobrar_y_repartir(
                &env,
                Some(&autor),
                &moneda,
                monto.checked_sub(del_fondo).ok_or(Error::Desborde)?,
                Some(artista),
                museo,
            )?;
        }

        original.respuestas = original.respuestas.checked_add(1).ok_or(Error::Desborde)?;
        Self::guardar(&env, &padre, &original);
        let nueva = Nueva {
            autor,
            artista: original.artista.clone(),
            digest,
            padre: Some(padre),
            raiz: original.raiz.clone(),
            sala: original.sala.clone(),
            presencial: patrocinada,
            admite_respuestas,
        };
        Self::guardar_nueva(&env, id.clone(), nueva);
        Ok(id)
    }

    fn guardar(env: &Env, id: &BytesN<32>, huella: &Huella) {
        let clave = Clave::Huella(id.clone());
        env.storage().persistent().set(&clave, huella);
        env.storage()
            .persistent()
            .extend_ttl(&clave, UMBRAL_VIDA, VIDA);
    }

    fn guardar_nueva(env: &Env, id: BytesN<32>, n: Nueva) {
        let huella = Huella {
            autor: n.autor.clone(),
            artista: n.artista.clone(),
            digest: n.digest.clone(),
            padre: n.padre.clone(),
            raiz: n.raiz,
            sala: n.sala.clone(),
            presencial: n.presencial,
            admite_respuestas: n.admite_respuestas,
            activa: true,
            apoyos: 0,
            respuestas: 0,
            creada: env.ledger().timestamp(),
        };
        Self::guardar(env, &id, &huella);
        Self::renovar_instancia(env);
        HuellaDejada {
            id,
            autor: n.autor,
            artista: n.artista,
            digest: n.digest,
            padre: n.padre,
            sala: n.sala,
        }
        .publish(env);
    }

    fn desactivar(env: &Env, id: BytesN<32>, por_moderacion: bool) -> Result<(), Error> {
        let mut huella = Self::obtener(env.clone(), id.clone())?;
        if !huella.activa {
            return Err(Error::Retirada);
        }
        huella.activa = false;
        Self::guardar(env, &id, &huella);
        Self::renovar_instancia(env);
        HuellaRetirada { id, por_moderacion }.publish(env);
        Ok(())
    }

    /// Charges `monto` to `pagador`. If there is an `artista`, their share is stored in
    /// the contract in their name (they withdraw it with `cobrar`) and the rest goes to Umbral.
    /// It is stored instead of paid directly so an artist who cannot
    /// receive that currency does not make someone else's action fail.
    /// Whoever pays makes a single transfer, to the contract, which then sends Umbral its
    /// share (see `pagar_a_umbral`). With `pagador` as `None`, the amount is already in the
    /// contract, because a room's fund paid it.
    fn cobrar_y_repartir(
        env: &Env,
        pagador: Option<&Address>,
        moneda: &Address,
        monto: i128,
        artista: Option<(&Address, u32)>,
        museo: Option<(&Address, u32)>,
    ) -> Result<(), Error> {
        if monto <= 0 {
            return Err(Error::PrecioInvalido);
        }
        // With no show, or with a show in which the room charges nothing: the
        // artist receives the share the work had when it was exhibited. With a show in progress and room > 0%:
        // Umbral keeps 30%, the room the agreed share and the
        // artist the rest, which never goes below the floor.
        let museo = museo.filter(|(_, bps)| *bps > 0);
        let (parte, parte_sala) = match (artista, museo) {
            (Some(_), Some((_, bps_sala))) => {
                let bps_artista = TOTAL_BPS
                    .saturating_sub(MUESTRA_UMBRAL_BPS)
                    .saturating_sub(bps_sala)
                    .max(PISO_AUTOR_BPS);
                (
                    Self::parte_de(monto, bps_artista)?,
                    Self::parte_de(monto, bps_sala)?,
                )
            }
            (Some((_, bps)), None) => (Self::parte_de(monto, bps)?, 0),
            (None, _) => (0, 0),
        };
        let al_contrato = parte.checked_add(parte_sala).ok_or(Error::Desborde)?;
        // More than what was paid is never split, even if an update changes the caps.
        if al_contrato > monto {
            return Err(Error::Desborde);
        }
        if let Some(p) = pagador {
            token::TokenClient::new(env, moneda).transfer(
                p,
                env.current_contract_address(),
                &monto,
            );
        }
        if let (Some((a, _)), true) = (artista, parte > 0) {
            Self::sumar_saldo(env, a, moneda, parte);
        }
        if let (Some((s, _)), true) = (museo, parte_sala > 0) {
            Self::sumar_saldo(env, s, moneda, parte_sala);
        }
        // Rounding stays on Umbral's side: it never charges more or less.
        let resto = monto.checked_sub(al_contrato).ok_or(Error::Desborde)?;
        Self::pagar_a_umbral(env, moneda, resto);
        Ok(())
    }

    /// Sends the treasury its share, which is already in the contract. If the treasury cannot
    /// receive that currency (frozen, without a trustline or with its limit full), the share is
    /// credited to it as a balance, to be withdrawn with `cobrar`: a problem with Umbral's
    /// account never stops a visitor, an artist or a museum.
    fn pagar_a_umbral(env: &Env, moneda: &Address, monto: i128) {
        if monto <= 0 {
            return;
        }
        let tesoro: Address = Self::dato(env, &Clave::Tesoro);
        let pago = token::TokenClient::new(env, moneda).try_transfer(
            &env.current_contract_address(),
            &tesoro,
            &monto,
        );
        if !matches!(pago, Ok(Ok(()))) {
            Self::sumar_saldo(env, &tesoro, moneda, monto);
        }
    }
}

mod test;
