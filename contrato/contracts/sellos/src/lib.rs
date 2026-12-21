//! UMBRAL coins: one unique NFT per person and per in-person event.
//!
//! Each event is a room of the UMBRAL contract. For it to give out coins,
//! UMBRAL enables it with its name, the theme of its coin and the dates on which
//! it happens (for example, "Museum night at the MUBA", from 8 to 9 November).
//! That way any account that opens a room cannot hand out coins.
//!
//! When someone arrives, the room registers them in the UMBRAL contract
//! (`registrar_llegada`, signed by the museum). Then the coin is issued here in one of two
//! ways: the visitor receives it with their own signature (`recibir`) or the museum hands it
//! over with another one (`emitir`). Either way it is issued only if the room is the event's, if
//! its museum registered that person (even if they already used the registration) and if the
//! event is on its dates. Each account has at most one coin per
//! event. The museum attests that the person was there: the contract checks
//! the signature, the date and the registration, not physical presence.
//!
//! The coins are not transferred. They prove that person was there, and if they
//! could be sold they would stop proving it.
//!
//! The admin is changed and the code is updated in two steps, with the
//! same notice period as the UMBRAL contract.
#![no_std]
use soroban_sdk::{
    contract, contractclient, contracterror, contractevent, contractimpl, contractmeta,
    contracttype, Address, Bytes, BytesN, Env, String, Symbol, TryFromVal, Val, Vec,
};

// Declares the standard it follows (SEP-47): it is an NFT according to SEP-50.
contractmeta!(key = "sep", val = "50");

/// One day in ledgers (one every 5 seconds, approximately).
const DIA: u32 = 17_280;
/// How much the lifetime of each datum is extended when it is touched.
const VIDA: u32 = 120 * DIA;
/// Below this remaining lifetime, it is renewed.
const UMBRAL_VIDA: u32 = VIDA - DIA;
/// Maximum length of an event's name.
const NOMBRE_MAX: u32 = 80;
/// Maximum length of the base address of each coin's links.
const URI_MAX: u32 = 100;
/// An event lasts at most one year.
const DURACION_MAX: u64 = 366 * 86_400;
/// Maximum number of events per page when listing them.
const PAGINA_MAX: u32 = 100;
/// A change proposal expires 14 days after it can be applied.
const VIGENCIA_PROPUESTA: u64 = 14 * 86_400;

/// What this contract reads from the UMBRAL contract.
#[contractclient(name = "UmbralClient")]
pub trait Umbral {
    fn museo_de(env: Env, sala: BytesN<32>) -> Address;
    fn llegada(env: Env, sala: BytesN<32>, cuenta: Address) -> Option<u64>;
    fn plazo_aviso(env: Env) -> u64;
}

/// How long before the event opens an arrival already counts (1 day), for
/// whoever is registered while the doors are still closed.
const ANTICIPO_LLEGADA: u64 = 86_400;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    /// That account already has the coin of that event.
    YaTieneSello = 1,
    /// That coin does not exist.
    NoExiste = 2,
    /// The coins are not transferred.
    NoSeTransfiere = 3,
    /// UMBRAL did not enable that room as an event.
    EncuentroNoHabilitado = 4,
    /// The room does not exist in the UMBRAL contract.
    SalaNoExiste = 5,
    /// The room did not register that person.
    NoRegistrada = 6,
    /// The event's name is empty or too long.
    NombreInvalido = 7,
    /// The event already handed out coins: its name and its theme cannot be changed.
    YaEntregoSellos = 8,
    /// The event is not on its dates (it has not started yet or it has already ended).
    FueraDeFecha = 9,
    /// The dates do not work: it ends before it starts or it lasts more than a year.
    FechasInvalidas = 10,
    /// There is no pending proposal of that type.
    NoHayPropuesta = 11,
    /// The notice period of that proposal has not passed yet.
    PlazoNoCumplido = 12,
    /// The proposal expired without being applied: it has to be proposed again.
    PropuestaVencida = 13,
    /// The base address of the links is empty or too long.
    UriInvalida = 14,
    /// A count went past the maximum.
    Desborde = 15,
    /// A datum the contract stores when it is created is missing.
    FaltaDato = 16,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Sello {
    pub cuenta: Address,
    pub sala: BytesN<32>,
    pub museo: Address,
    pub momento: u64,
}

/// An enabled event: its name, the coin's theme (for example
/// "escultura", "camara", "radio") and between which dates it gives out coins (seconds since 1970).
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Encuentro {
    pub nombre: String,
    pub tema: Symbol,
    pub desde: u64,
    pub hasta: u64,
}

/// A proposed change and from when it can be applied.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PropuestaAdmin {
    pub nuevo: Address,
    pub aplicable_desde: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PropuestaCodigo {
    pub wasm_hash: BytesN<32>,
    pub aplicable_desde: u64,
}

#[contracttype]
enum Clave {
    Umbral,
    Admin,
    Total,
    UriBase,
    Sello(u32),
    Encuentro(BytesN<32>),
    DeSala(BytesN<32>, Address),
    DeCuenta(Address),
    Asistentes(BytesN<32>),
    /// How many events are enabled.
    CantEncuentros,
    /// Event number n (from 0), in the order they were enabled.
    EncuentroN(u32),
    PropAdmin,
    PropCodigo,
}

#[contractevent]
pub struct SelloEmitido {
    #[topic]
    pub cuenta: Address,
    #[topic]
    pub sala: BytesN<32>,
    pub id: u32,
}

/// The standard SEP-50 notice when a coin is issued: `["mint", to]`, with the number.
#[contractevent(data_format = "single-value")]
pub struct Mint {
    #[topic]
    pub to: Address,
    pub token_id: u32,
}

#[contractevent]
pub struct EncuentroHabilitado {
    #[topic]
    pub sala: BytesN<32>,
    pub nombre: String,
    pub tema: Symbol,
    pub desde: u64,
    pub hasta: u64,
}

#[contractevent]
pub struct AdminPropuesto {
    pub nuevo: Address,
    pub aplicable_desde: u64,
}

#[contractevent]
pub struct AdminCambiado {
    pub nuevo: Address,
}

#[contractevent]
pub struct CodigoPropuesto {
    pub wasm_hash: BytesN<32>,
    pub aplicable_desde: u64,
}

#[contractevent]
pub struct CodigoActualizado {
    pub wasm_hash: BytesN<32>,
}

/// The pending proposals were discarded (admin and code).
#[contractevent]
pub struct PropuestasCanceladas {}

/// The links of a range of coins changed at once (SEP-50 0.2.0).
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct BatchMetadata {
    pub from_token_id: u32,
    pub to_token_id: u32,
}

/// The base address of the coins' links changed.
#[contractevent]
pub struct UriBaseCambiada {
    pub uri_base: Bytes,
}

#[contract]
pub struct Sellos;

fn renovar(env: &Env, clave: &Clave) {
    env.storage()
        .persistent()
        .extend_ttl(clave, UMBRAL_VIDA, VIDA);
}

fn renovar_instancia(env: &Env) {
    env.storage().instance().extend_ttl(UMBRAL_VIDA, VIDA);
}

/// Reads a datum the constructor always stores. If it were missing, the operation
/// stops with a clear error and nothing changes.
fn dato<T: TryFromVal<Env, Val>>(env: &Env, clave: &Clave) -> T {
    match env.storage().instance().get(clave) {
        Some(v) => v,
        None => soroban_sdk::panic_with_error!(env, Error::FaltaDato),
    }
}

fn admin(env: &Env) -> Address {
    dato(env, &Clave::Admin)
}

fn umbral(env: &Env) -> UmbralClient<'_> {
    UmbralClient::new(env, &dato(env, &Clave::Umbral))
}

fn validar_uri(uri: &Bytes) -> Result<(), Error> {
    if uri.is_empty() || uri.len() > URI_MAX {
        return Err(Error::UriInvalida);
    }
    Ok(())
}

/// Checks that the proposal can be applied now.
fn exigir_plazo(env: &Env, aplicable_desde: u64) -> Result<(), Error> {
    let ahora = env.ledger().timestamp();
    if ahora < aplicable_desde {
        return Err(Error::PlazoNoCumplido);
    }
    if ahora > aplicable_desde.saturating_add(VIGENCIA_PROPUESTA) {
        return Err(Error::PropuestaVencida);
    }
    Ok(())
}

/// The museum of a room that UMBRAL enabled as an event.
fn museo_del_encuentro(env: &Env, sala: &BytesN<32>) -> Result<Address, Error> {
    if !env
        .storage()
        .persistent()
        .has(&Clave::Encuentro(sala.clone()))
    {
        return Err(Error::EncuentroNoHabilitado);
    }
    match umbral(env).try_museo_de(sala) {
        Ok(Ok(m)) => Ok(m),
        _ => Err(Error::SalaNoExiste),
    }
}

/// Issues the coin, once whoever has to sign already signed. It checks the dates, that the
/// account does not have it yet and that the museum registered it.
fn entregar(env: &Env, sala: BytesN<32>, cuenta: Address, museo: Address) -> Result<u32, Error> {
    let clave_enc = Clave::Encuentro(sala.clone());
    let enc: Encuentro = env
        .storage()
        .persistent()
        .get(&clave_enc)
        .ok_or(Error::EncuentroNoHabilitado)?;
    let ahora = env.ledger().timestamp();
    if ahora < enc.desde || ahora > enc.hasta {
        return Err(Error::FueraDeFecha);
    }
    let clave_sala = Clave::DeSala(sala.clone(), cuenta.clone());
    if env.storage().persistent().has(&clave_sala) {
        return Err(Error::YaTieneSello);
    }
    // The museum registered their arrival at this event: an old registration in the same
    // room does not count. If they already used the invitation to leave their mark before
    // the coin arrives, they were there all the same.
    let abre = enc.desde.saturating_sub(ANTICIPO_LLEGADA);
    match umbral(env).llegada(&sala, &cuenta) {
        Some(t) if (abre..=enc.hasta).contains(&t) => {}
        _ => return Err(Error::NoRegistrada),
    }

    let entregadas: u32 = env.storage().instance().get(&Clave::Total).unwrap_or(0);
    let id = entregadas.checked_add(1).ok_or(Error::Desborde)?;
    env.storage().instance().set(&Clave::Total, &id);
    renovar_instancia(env);

    let sello = Sello {
        cuenta: cuenta.clone(),
        sala: sala.clone(),
        museo,
        momento: ahora,
    };
    let clave_sello = Clave::Sello(id);
    env.storage().persistent().set(&clave_sello, &sello);
    renovar(env, &clave_sello);
    env.storage().persistent().set(&clave_sala, &id);
    renovar(env, &clave_sala);
    renovar(env, &clave_enc);
    let clave_asis = Clave::Asistentes(sala.clone());
    let llegaron: u32 = env.storage().persistent().get(&clave_asis).unwrap_or(0);
    let asistentes = llegaron.checked_add(1).ok_or(Error::Desborde)?;
    env.storage().persistent().set(&clave_asis, &asistentes);
    renovar(env, &clave_asis);

    let clave_cuenta = Clave::DeCuenta(cuenta.clone());
    let mut lista: Vec<u32> = env
        .storage()
        .persistent()
        .get(&clave_cuenta)
        .unwrap_or(Vec::new(env));
    lista.push_back(id);
    env.storage().persistent().set(&clave_cuenta, &lista);
    renovar(env, &clave_cuenta);

    Mint {
        to: cuenta.clone(),
        token_id: id,
    }
    .publish(env);
    SelloEmitido { cuenta, sala, id }.publish(env);
    Ok(id)
}

#[contractimpl]
impl Sellos {
    /// `uri_base`: address to which each coin's number is appended to
    /// form its link (for example "https://umbralmuseo.vercel.app/api/sello/").
    pub fn __constructor(env: Env, umbral: Address, admin: Address, uri_base: Bytes) {
        if validar_uri(&uri_base).is_err() {
            soroban_sdk::panic_with_error!(&env, Error::UriInvalida);
        }
        env.storage().instance().set(&Clave::Umbral, &umbral);
        env.storage().instance().set(&Clave::Admin, &admin);
        env.storage().instance().set(&Clave::UriBase, &uri_base);
        renovar_instancia(&env);
    }

    /// UMBRAL enables a room as an event, with its name, the theme of its
    /// coin and the dates on which it gives out coins. Only with the
    /// admin's signature. While it has not handed out any coin it can be corrected;
    /// afterwards only the dates can be changed.
    pub fn habilitar(
        env: Env,
        sala: BytesN<32>,
        nombre: String,
        tema: Symbol,
        desde: u64,
        hasta: u64,
    ) -> Result<(), Error> {
        admin(&env).require_auth();
        if nombre.is_empty() || nombre.len() > NOMBRE_MAX {
            return Err(Error::NombreInvalido);
        }
        if hasta <= desde || hasta - desde > DURACION_MAX {
            return Err(Error::FechasInvalidas);
        }
        if umbral(&env).try_museo_de(&sala).is_err() {
            return Err(Error::SalaNoExiste);
        }
        let clave = Clave::Encuentro(sala.clone());
        let anterior: Option<Encuentro> = env.storage().persistent().get(&clave);
        if let Some(a) = &anterior {
            if Self::asistentes(env.clone(), sala.clone()) > 0
                && (a.nombre != nombre || a.tema != tema)
            {
                return Err(Error::YaEntregoSellos);
            }
        }
        env.storage().persistent().set(
            &clave,
            &Encuentro {
                nombre: nombre.clone(),
                tema: tema.clone(),
                desde,
                hasta,
            },
        );
        renovar(&env, &clave);
        if anterior.is_none() {
            let n: u32 = env
                .storage()
                .instance()
                .get(&Clave::CantEncuentros)
                .unwrap_or(0);
            let cuantos = n.checked_add(1).ok_or(Error::Desborde)?;
            let clave_n = Clave::EncuentroN(n);
            env.storage().persistent().set(&clave_n, &sala);
            renovar(&env, &clave_n);
            env.storage()
                .instance()
                .set(&Clave::CantEncuentros, &cuantos);
        }
        renovar_instancia(&env);
        EncuentroHabilitado {
            sala,
            nombre,
            tema,
            desde,
            hasta,
        }
        .publish(&env);
        Ok(())
    }

    /// The room's museum issues the coin of whoever arrived and the room registered,
    /// while the event is on its dates. One per account and per event. The registration has to
    /// be from this event: an old one in the same room does not count.
    pub fn emitir(env: Env, sala: BytesN<32>, cuenta: Address) -> Result<u32, Error> {
        let museo = museo_del_encuentro(&env, &sala)?;
        museo.require_auth();
        entregar(&env, sala, cuenta, museo)
    }

    /// The visitor receives their own coin, with their signature. The museum already signed
    /// when it registered their arrival, so it does not sign again: without that registration there
    /// is no coin. Same rules as `emitir`: on the event's dates, one per account and with a
    /// registration from this event.
    pub fn recibir(env: Env, cuenta: Address, sala: BytesN<32>) -> Result<u32, Error> {
        cuenta.require_auth();
        let museo = museo_del_encuentro(&env, &sala)?;
        entregar(&env, sala, cuenta, museo)
    }

    /// Anyone can extend the lifetime of a coin and of the data that goes with it, so it is not archived.
    pub fn renovar(env: Env, id: u32) -> Result<(), Error> {
        let sello = Self::sello(env.clone(), id)?;
        renovar(&env, &Clave::Sello(id));
        renovar(
            &env,
            &Clave::DeSala(sello.sala.clone(), sello.cuenta.clone()),
        );
        renovar(&env, &Clave::DeCuenta(sello.cuenta));
        let enc = Clave::Encuentro(sello.sala.clone());
        if env.storage().persistent().has(&enc) {
            renovar(&env, &enc);
            renovar(&env, &Clave::Asistentes(sello.sala));
        }
        renovar_instancia(&env);
        Ok(())
    }

    // ---------- Administration in two steps ----------

    /// Proposes a new admin. It is applied after the UMBRAL contract's notice period.
    pub fn proponer_admin(env: Env, nuevo: Address) -> Result<u64, Error> {
        admin(&env).require_auth();
        let aplicable_desde = env
            .ledger()
            .timestamp()
            .saturating_add(umbral(&env).plazo_aviso());
        env.storage().instance().set(
            &Clave::PropAdmin,
            &PropuestaAdmin {
                nuevo: nuevo.clone(),
                aplicable_desde,
            },
        );
        renovar_instancia(&env);
        AdminPropuesto {
            nuevo,
            aplicable_desde,
        }
        .publish(&env);
        Ok(aplicable_desde)
    }

    /// Applies the proposed admin. The current one and the new one sign. It deletes a pending
    /// code proposal: the new admin starts with no leftovers.
    pub fn aplicar_admin(env: Env) -> Result<(), Error> {
        admin(&env).require_auth();
        let p: PropuestaAdmin = env
            .storage()
            .instance()
            .get(&Clave::PropAdmin)
            .ok_or(Error::NoHayPropuesta)?;
        exigir_plazo(&env, p.aplicable_desde)?;
        p.nuevo.require_auth();
        env.storage().instance().set(&Clave::Admin, &p.nuevo);
        env.storage().instance().remove(&Clave::PropAdmin);
        env.storage().instance().remove(&Clave::PropCodigo);
        renovar_instancia(&env);
        AdminCambiado { nuevo: p.nuevo }.publish(&env);
        Ok(())
    }

    /// Proposes replacing the code with one already uploaded to the network.
    pub fn proponer_actualizacion(env: Env, wasm_hash: BytesN<32>) -> Result<u64, Error> {
        admin(&env).require_auth();
        let aplicable_desde = env
            .ledger()
            .timestamp()
            .saturating_add(umbral(&env).plazo_aviso());
        env.storage().instance().set(
            &Clave::PropCodigo,
            &PropuestaCodigo {
                wasm_hash: wasm_hash.clone(),
                aplicable_desde,
            },
        );
        renovar_instancia(&env);
        CodigoPropuesto {
            wasm_hash,
            aplicable_desde,
        }
        .publish(&env);
        Ok(aplicable_desde)
    }

    /// Applies the proposed code, once the notice period has passed.
    pub fn aplicar_actualizacion(env: Env) -> Result<(), Error> {
        admin(&env).require_auth();
        let p: PropuestaCodigo = env
            .storage()
            .instance()
            .get(&Clave::PropCodigo)
            .ok_or(Error::NoHayPropuesta)?;
        exigir_plazo(&env, p.aplicable_desde)?;
        env.storage().instance().remove(&Clave::PropCodigo);
        renovar_instancia(&env);
        CodigoActualizado {
            wasm_hash: p.wasm_hash.clone(),
        }
        .publish(&env);
        env.deployer()
            .update_current_contract(soroban_sdk::ContractExecutable::Wasm(p.wasm_hash));
        Ok(())
    }

    /// Discards the pending proposals (admin and code).
    pub fn cancelar_propuestas(env: Env) -> Result<(), Error> {
        admin(&env).require_auth();
        env.storage().instance().remove(&Clave::PropAdmin);
        env.storage().instance().remove(&Clave::PropCodigo);
        renovar_instancia(&env);
        PropuestasCanceladas {}.publish(&env);
        Ok(())
    }

    /// Changes the base address of the links (for example, when moving to its own domain).
    /// It moves nothing of value: it does not wait for a period.
    pub fn fijar_uri_base(env: Env, uri_base: Bytes) -> Result<(), Error> {
        admin(&env).require_auth();
        validar_uri(&uri_base)?;
        env.storage().instance().set(&Clave::UriBase, &uri_base);
        renovar_instancia(&env);
        UriBaseCambiada { uri_base }.publish(&env);
        // SEP-50: every link changed at once, so whoever keeps a copy reads them again.
        let total = Self::total(env.clone());
        if total > 0 {
            BatchMetadata {
                from_token_id: 1,
                to_token_id: total,
            }
            .publish(&env);
        }
        Ok(())
    }

    // ---------- Reading ----------

    pub fn sello(env: Env, id: u32) -> Result<Sello, Error> {
        env.storage()
            .persistent()
            .get(&Clave::Sello(id))
            .ok_or(Error::NoExiste)
    }

    /// The event, if UMBRAL enabled it.
    pub fn encuentro(env: Env, sala: BytesN<32>) -> Option<Encuentro> {
        env.storage().persistent().get(&Clave::Encuentro(sala))
    }

    /// How many people received the coin of that event.
    pub fn asistentes(env: Env, sala: BytesN<32>) -> u32 {
        env.storage()
            .persistent()
            .get(&Clave::Asistentes(sala))
            .unwrap_or(0)
    }

    /// How many events are enabled.
    pub fn cantidad_encuentros(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&Clave::CantEncuentros)
            .unwrap_or(0)
    }

    /// The enabled events, in order, from position `desde` (starts at 0).
    /// Returns up to `cuantos` (at most 100 per page).
    pub fn encuentros(env: Env, desde: u32, cuantos: u32) -> Vec<BytesN<32>> {
        let total = Self::cantidad_encuentros(env.clone());
        let fin = desde.saturating_add(cuantos.min(PAGINA_MAX)).min(total);
        let salas =
            (desde..fin).filter_map(|i| env.storage().persistent().get(&Clave::EncuentroN(i)));
        Vec::from_iter(&env, salas)
    }

    /// An account's coins, in the order they received them.
    pub fn sellos_de(env: Env, cuenta: Address) -> Vec<u32> {
        env.storage()
            .persistent()
            .get(&Clave::DeCuenta(cuenta))
            .unwrap_or(Vec::new(&env))
    }

    /// A page of an account's coins, from position `desde`
    /// (starts at 0). Returns up to `cuantos` (at most 100).
    pub fn sellos_de_pagina(env: Env, cuenta: Address, desde: u32, cuantos: u32) -> Vec<u32> {
        let todos = Self::sellos_de(env, cuenta);
        let inicio = desde.min(todos.len());
        let fin = inicio
            .saturating_add(cuantos.min(PAGINA_MAX))
            .min(todos.len());
        todos.slice(inicio..fin)
    }

    /// An account's coin at an event, if they have one.
    pub fn sello_en(env: Env, sala: BytesN<32>, cuenta: Address) -> Option<u32> {
        env.storage().persistent().get(&Clave::DeSala(sala, cuenta))
    }

    pub fn total(env: Env) -> u32 {
        env.storage().instance().get(&Clave::Total).unwrap_or(0)
    }

    pub fn umbral(env: Env) -> Address {
        dato(&env, &Clave::Umbral)
    }

    pub fn admin(env: Env) -> Address {
        admin(&env)
    }

    pub fn uri_base(env: Env) -> Bytes {
        dato(&env, &Clave::UriBase)
    }

    /// The pending admin proposal, if there is one.
    pub fn propuesta_admin(env: Env) -> Option<PropuestaAdmin> {
        env.storage().instance().get(&Clave::PropAdmin)
    }

    /// The pending code proposal, if there is one.
    pub fn propuesta_codigo(env: Env) -> Option<PropuestaCodigo> {
        env.storage().instance().get(&Clave::PropCodigo)
    }

    // ---------- NFT standard (SEP-50), for wallets and explorers ----------

    pub fn name(env: Env) -> String {
        String::from_str(&env, "UMBRAL Estuve ahí")
    }

    pub fn symbol(env: Env) -> String {
        String::from_str(&env, "ESTUVE")
    }

    pub fn balance(env: Env, owner: Address) -> u32 {
        Self::sellos_de(env, owner).len()
    }

    pub fn owner_of(env: Env, token_id: u32) -> Result<Address, Error> {
        Ok(Self::sello(env, token_id)?.cuenta)
    }

    /// Link to the coin's data (name, description and image, in JSON).
    pub fn token_uri(env: Env, token_id: u32) -> Result<String, Error> {
        Self::sello(env.clone(), token_id)?;
        let mut uri = Self::uri_base(env.clone());
        let mut cifras = [0u8; 10];
        let mut n = token_id;
        let mut inicio = 0;
        // From the last digit to the first one: ten places hold any u32.
        for (i, cifra) in cifras.iter_mut().enumerate().rev() {
            *cifra = b"0123456789"[(n % 10) as usize];
            inicio = i;
            n /= 10;
            if n == 0 {
                break;
            }
        }
        uri.extend_from_slice(&cifras[inicio..]);
        let mut buf = [0u8; (URI_MAX + 10) as usize];
        let largo = uri.len() as usize;
        uri.copy_into_slice(&mut buf[..largo]);
        Ok(String::from_bytes(&env, &buf[..largo]))
    }

    /// The coins are not transferred: they prove that person was there.
    pub fn transfer(_env: Env, _from: Address, _to: Address, _token_id: u32) -> Result<(), Error> {
        Err(Error::NoSeTransfiere)
    }

    pub fn transfer_from(
        _env: Env,
        _spender: Address,
        _from: Address,
        _to: Address,
        _token_id: u32,
    ) -> Result<(), Error> {
        Err(Error::NoSeTransfiere)
    }

    /// Nobody can authorize someone else to move a coin.
    pub fn approve(
        _env: Env,
        _approver: Address,
        _approved: Address,
        _token_id: u32,
        _live_until_ledger: u32,
    ) -> Result<(), Error> {
        Err(Error::NoSeTransfiere)
    }

    pub fn approve_for_all(
        _env: Env,
        _owner: Address,
        _operator: Address,
        _live_until_ledger: u32,
    ) -> Result<(), Error> {
        Err(Error::NoSeTransfiere)
    }

    /// Always none, because coins do not move. It fails if the coin does not exist, as SEP-50 asks.
    pub fn get_approved(env: Env, token_id: u32) -> Result<Option<Address>, Error> {
        Self::sello(env, token_id)?;
        Ok(None)
    }

    pub fn is_approved_for_all(_env: Env, _owner: Address, _operator: Address) -> bool {
        false
    }
}

#[cfg(test)]
mod test;
