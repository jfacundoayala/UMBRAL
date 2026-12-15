//! Sellos de UMBRAL: un NFT único por persona y por encuentro presencial.
//!
//! Cada encuentro es una sala del contrato de UMBRAL. Para que dé sellos,
//! UMBRAL la habilita con su nombre, el tema de su moneda y las fechas en que
//! ocurre (por ejemplo, "Noche de museos en el MUBA", del 8 al 9 de noviembre).
//! Así una cuenta cualquiera que abre una sala no puede repartir sellos.
//!
//! Cuando alguien llega, la sala lo registra en el contrato de UMBRAL
//! (`registrar_llegada`) y con otra firma le emite su sello acá. El sello se emite solo
//! si la sala es la del encuentro, si firmó su museo, si esa persona fue
//! registrada en la sala (aunque ya haya usado el registro) y si el
//! encuentro está en fecha. Cada cuenta tiene como máximo un sello por
//! encuentro. El museo da fe de que la persona estuvo: el contrato comprueba
//! la firma, la fecha y el registro, no la presencia física.
//!
//! Los sellos no se transfieren. Prueban que esa persona estuvo ahí, y si se
//! pudieran vender dejarían de probarlo.
//!
//! El administrador se cambia y el código se actualiza en dos pasos, con el
//! mismo plazo de aviso que el contrato de UMBRAL.
#![no_std]
use soroban_sdk::{
    contract, contractclient, contracterror, contractevent, contractimpl, contractmeta,
    contracttype, Address, Bytes, BytesN, Env, String, Symbol, Vec,
};

// Declara la norma que cumple (SEP-47): es un NFT según SEP-50.
contractmeta!(key = "sep", val = "50");

/// Un día en ledgers (uno cada 5 segundos, aprox.).
const DIA: u32 = 17_280;
/// Cuánto se extiende la vida de cada dato al tocarlo.
const VIDA: u32 = 120 * DIA;
/// Por debajo de este resto de vida, se renueva.
const UMBRAL_VIDA: u32 = VIDA - DIA;
/// Largo máximo del nombre de un encuentro.
const NOMBRE_MAX: u32 = 80;
/// Largo máximo de la dirección base de los enlaces de cada sello.
const URI_MAX: u32 = 100;
/// Un encuentro dura como máximo un año.
const DURACION_MAX: u64 = 366 * 86_400;
/// Máximo de encuentros por página al listarlos.
const PAGINA_MAX: u32 = 100;
/// Una propuesta de cambio vence 14 días después de poder aplicarse.
const VIGENCIA_PROPUESTA: u64 = 14 * 86_400;

/// Lo que este contrato lee del contrato de UMBRAL.
#[contractclient(name = "UmbralClient")]
pub trait Umbral {
    fn museo_de(env: Env, sala: BytesN<32>) -> Address;
    fn registrada(env: Env, sala: BytesN<32>, cuenta: Address) -> bool;
    fn plazo_aviso(env: Env) -> u64;
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    /// Esa cuenta ya tiene el sello de ese encuentro.
    YaTieneSello = 1,
    /// Ese sello no existe.
    NoExiste = 2,
    /// Los sellos no se transfieren.
    NoSeTransfiere = 3,
    /// UMBRAL no habilitó esa sala como encuentro.
    EncuentroNoHabilitado = 4,
    /// La sala no existe en el contrato de UMBRAL.
    SalaNoExiste = 5,
    /// La sala no registró a esa persona.
    NoRegistrada = 6,
    /// El nombre del encuentro está vacío o es muy largo.
    NombreInvalido = 7,
    /// El encuentro ya entregó sellos: no se le puede cambiar el nombre ni el tema.
    YaEntregoSellos = 8,
    /// El encuentro no está en fecha (todavía no empezó o ya terminó).
    FueraDeFecha = 9,
    /// Las fechas no sirven: termina antes de empezar o dura más de un año.
    FechasInvalidas = 10,
    /// No hay ninguna propuesta de ese tipo pendiente.
    NoHayPropuesta = 11,
    /// Todavía no pasó el plazo de aviso de esa propuesta.
    PlazoNoCumplido = 12,
    /// La propuesta venció sin aplicarse: hay que volver a proponerla.
    PropuestaVencida = 13,
    /// La dirección base de los enlaces está vacía o es muy larga.
    UriInvalida = 14,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Sello {
    pub cuenta: Address,
    pub sala: BytesN<32>,
    pub museo: Address,
    pub momento: u64,
}

/// Un encuentro habilitado: su nombre, el tema de la moneda (por ejemplo
/// "escultura", "camara", "radio") y entre qué fechas da sellos (segundos desde 1970).
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Encuentro {
    pub nombre: String,
    pub tema: Symbol,
    pub desde: u64,
    pub hasta: u64,
}

/// Un cambio propuesto y desde cuándo se puede aplicar.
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
    /// Cuántos encuentros hay habilitados.
    CantEncuentros,
    /// El encuentro número n (desde 0), en orden de habilitación.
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

/// El aviso estándar de SEP-50 cuando se emite un sello: `["mint", to]`, con el número.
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

/// Se descartaron las propuestas pendientes (de administrador y de código).
#[contractevent]
pub struct PropuestasCanceladas {}

/// Cambió la dirección base de los enlaces de los sellos.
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

fn admin(env: &Env) -> Address {
    env.storage().instance().get(&Clave::Admin).unwrap()
}

fn umbral(env: &Env) -> UmbralClient<'_> {
    UmbralClient::new(env, &env.storage().instance().get(&Clave::Umbral).unwrap())
}

fn validar_uri(uri: &Bytes) -> Result<(), Error> {
    if uri.len() == 0 || uri.len() > URI_MAX {
        return Err(Error::UriInvalida);
    }
    Ok(())
}

/// Revisa que la propuesta se pueda aplicar ahora.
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

#[contractimpl]
impl Sellos {
    /// `uri_base`: dirección a la que se le suma el número de cada sello para
    /// formar su enlace (por ejemplo "https://umbralmuseo.vercel.app/api/sello/").
    pub fn __constructor(env: Env, umbral: Address, admin: Address, uri_base: Bytes) {
        if validar_uri(&uri_base).is_err() {
            soroban_sdk::panic_with_error!(&env, Error::UriInvalida);
        }
        env.storage().instance().set(&Clave::Umbral, &umbral);
        env.storage().instance().set(&Clave::Admin, &admin);
        env.storage().instance().set(&Clave::UriBase, &uri_base);
        renovar_instancia(&env);
    }

    /// UMBRAL habilita una sala como encuentro, con su nombre, el tema de su
    /// moneda y las fechas en que da sellos. Solo con la firma del
    /// administrador. Mientras no entregó ningún sello se puede corregir;
    /// después solo se pueden cambiar las fechas.
    pub fn habilitar(
        env: Env,
        sala: BytesN<32>,
        nombre: String,
        tema: Symbol,
        desde: u64,
        hasta: u64,
    ) -> Result<(), Error> {
        admin(&env).require_auth();
        if nombre.len() == 0 || nombre.len() > NOMBRE_MAX {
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
            let clave_n = Clave::EncuentroN(n);
            env.storage().persistent().set(&clave_n, &sala);
            renovar(&env, &clave_n);
            env.storage()
                .instance()
                .set(&Clave::CantEncuentros, &(n + 1));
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

    /// El museo de la sala emite el sello de quien llegó y la sala registró,
    /// mientras el encuentro está en fecha. Uno por cuenta y por encuentro.
    pub fn emitir(env: Env, sala: BytesN<32>, cuenta: Address) -> Result<u32, Error> {
        let clave_enc = Clave::Encuentro(sala.clone());
        let enc: Encuentro = env
            .storage()
            .persistent()
            .get(&clave_enc)
            .ok_or(Error::EncuentroNoHabilitado)?;
        let u = umbral(&env);
        let museo = match u.try_museo_de(&sala) {
            Ok(Ok(m)) => m,
            _ => return Err(Error::SalaNoExiste),
        };
        museo.require_auth();
        let ahora = env.ledger().timestamp();
        if ahora < enc.desde || ahora > enc.hasta {
            return Err(Error::FueraDeFecha);
        }
        let clave_sala = Clave::DeSala(sala.clone(), cuenta.clone());
        if env.storage().persistent().has(&clave_sala) {
            return Err(Error::YaTieneSello);
        }
        // Basta con que la sala la haya registrado: si ya usó la invitación para
        // dejar su huella antes de que llegue el sello, igual estuvo.
        if !u.registrada(&sala, &cuenta) {
            return Err(Error::NoRegistrada);
        }

        let id: u32 = env.storage().instance().get(&Clave::Total).unwrap_or(0) + 1;
        env.storage().instance().set(&Clave::Total, &id);
        renovar_instancia(&env);

        let sello = Sello {
            cuenta: cuenta.clone(),
            sala: sala.clone(),
            museo,
            momento: ahora,
        };
        let clave_sello = Clave::Sello(id);
        env.storage().persistent().set(&clave_sello, &sello);
        renovar(&env, &clave_sello);
        env.storage().persistent().set(&clave_sala, &id);
        renovar(&env, &clave_sala);
        renovar(&env, &clave_enc);
        let clave_asis = Clave::Asistentes(sala.clone());
        let asistentes: u32 = env.storage().persistent().get(&clave_asis).unwrap_or(0) + 1;
        env.storage().persistent().set(&clave_asis, &asistentes);
        renovar(&env, &clave_asis);

        let clave_cuenta = Clave::DeCuenta(cuenta.clone());
        let mut lista: Vec<u32> = env
            .storage()
            .persistent()
            .get(&clave_cuenta)
            .unwrap_or(Vec::new(&env));
        lista.push_back(id);
        env.storage().persistent().set(&clave_cuenta, &lista);
        renovar(&env, &clave_cuenta);

        Mint {
            to: cuenta.clone(),
            token_id: id,
        }
        .publish(&env);
        SelloEmitido { cuenta, sala, id }.publish(&env);
        Ok(id)
    }

    /// Cualquiera puede extender la vida de un sello y de los datos que lo acompañan, para que no se archive.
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

    // ---------- Administración en dos pasos ----------

    /// Propone un administrador nuevo. Se aplica pasado el plazo de aviso del contrato de UMBRAL.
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

    /// Aplica el administrador propuesto. Firman el actual y el nuevo.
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
        renovar_instancia(&env);
        AdminCambiado { nuevo: p.nuevo }.publish(&env);
        Ok(())
    }

    /// Propone reemplazar el código por uno ya subido a la red.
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

    /// Aplica el código propuesto, pasado el plazo de aviso.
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
        env.deployer().update_current_contract_wasm(p.wasm_hash);
        Ok(())
    }

    /// Descarta las propuestas pendientes (de administrador y de código).
    pub fn cancelar_propuestas(env: Env) -> Result<(), Error> {
        admin(&env).require_auth();
        env.storage().instance().remove(&Clave::PropAdmin);
        env.storage().instance().remove(&Clave::PropCodigo);
        renovar_instancia(&env);
        PropuestasCanceladas {}.publish(&env);
        Ok(())
    }

    /// Cambia la dirección base de los enlaces (por ejemplo, al pasar a un dominio propio).
    /// No mueve nada de valor: no espera plazo.
    pub fn fijar_uri_base(env: Env, uri_base: Bytes) -> Result<(), Error> {
        admin(&env).require_auth();
        validar_uri(&uri_base)?;
        env.storage().instance().set(&Clave::UriBase, &uri_base);
        renovar_instancia(&env);
        UriBaseCambiada { uri_base }.publish(&env);
        Ok(())
    }

    // ---------- Lectura ----------

    pub fn sello(env: Env, id: u32) -> Result<Sello, Error> {
        env.storage()
            .persistent()
            .get(&Clave::Sello(id))
            .ok_or(Error::NoExiste)
    }

    /// El encuentro, si UMBRAL lo habilitó.
    pub fn encuentro(env: Env, sala: BytesN<32>) -> Option<Encuentro> {
        env.storage().persistent().get(&Clave::Encuentro(sala))
    }

    /// Cuántas personas recibieron el sello de ese encuentro.
    pub fn asistentes(env: Env, sala: BytesN<32>) -> u32 {
        env.storage()
            .persistent()
            .get(&Clave::Asistentes(sala))
            .unwrap_or(0)
    }

    /// Cuántos encuentros hay habilitados.
    pub fn cantidad_encuentros(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&Clave::CantEncuentros)
            .unwrap_or(0)
    }

    /// Los encuentros habilitados, en orden, desde la posición `desde` (empieza en 0).
    /// Devuelve hasta `cuantos` (como máximo 100 por página).
    pub fn encuentros(env: Env, desde: u32, cuantos: u32) -> Vec<BytesN<32>> {
        let total = Self::cantidad_encuentros(env.clone());
        let fin = desde.saturating_add(cuantos.min(PAGINA_MAX)).min(total);
        let mut lista = Vec::new(&env);
        let mut i = desde;
        while i < fin {
            if let Some(s) = env.storage().persistent().get(&Clave::EncuentroN(i)) {
                lista.push_back(s);
            }
            i += 1;
        }
        lista
    }

    /// Los sellos de una cuenta, en el orden en que los recibió.
    pub fn sellos_de(env: Env, cuenta: Address) -> Vec<u32> {
        env.storage()
            .persistent()
            .get(&Clave::DeCuenta(cuenta))
            .unwrap_or(Vec::new(&env))
    }

    /// Una página de los sellos de una cuenta, desde la posición `desde`
    /// (empieza en 0). Devuelve hasta `cuantos` (como máximo 100).
    pub fn sellos_de_pagina(env: Env, cuenta: Address, desde: u32, cuantos: u32) -> Vec<u32> {
        let todos = Self::sellos_de(env, cuenta);
        let inicio = desde.min(todos.len());
        let fin = inicio
            .saturating_add(cuantos.min(PAGINA_MAX))
            .min(todos.len());
        todos.slice(inicio..fin)
    }

    /// El sello de una cuenta en un encuentro, si lo tiene.
    pub fn sello_en(env: Env, sala: BytesN<32>, cuenta: Address) -> Option<u32> {
        env.storage().persistent().get(&Clave::DeSala(sala, cuenta))
    }

    pub fn total(env: Env) -> u32 {
        env.storage().instance().get(&Clave::Total).unwrap_or(0)
    }

    pub fn umbral(env: Env) -> Address {
        env.storage().instance().get(&Clave::Umbral).unwrap()
    }

    pub fn admin(env: Env) -> Address {
        admin(&env)
    }

    pub fn uri_base(env: Env) -> Bytes {
        env.storage().instance().get(&Clave::UriBase).unwrap()
    }

    /// La propuesta de administrador pendiente, si hay.
    pub fn propuesta_admin(env: Env) -> Option<PropuestaAdmin> {
        env.storage().instance().get(&Clave::PropAdmin)
    }

    /// La propuesta de código pendiente, si hay.
    pub fn propuesta_codigo(env: Env) -> Option<PropuestaCodigo> {
        env.storage().instance().get(&Clave::PropCodigo)
    }

    // ---------- Estándar de NFT (SEP-50), para billeteras y exploradores ----------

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

    /// Enlace a los datos del sello (nombre, descripción e imagen, en JSON).
    pub fn token_uri(env: Env, token_id: u32) -> Result<String, Error> {
        Self::sello(env.clone(), token_id)?;
        let mut uri = Self::uri_base(env.clone());
        let mut cifras = [0u8; 10];
        let mut n = token_id;
        let mut i = cifras.len();
        loop {
            i -= 1;
            cifras[i] = b'0' + (n % 10) as u8;
            n /= 10;
            if n == 0 {
                break;
            }
        }
        uri.extend_from_slice(&cifras[i..]);
        let mut buf = [0u8; (URI_MAX + 10) as usize];
        let largo = uri.len() as usize;
        uri.copy_into_slice(&mut buf[..largo]);
        Ok(String::from_bytes(&env, &buf[..largo]))
    }

    /// Los sellos no se transfieren: prueban que esa persona estuvo ahí.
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

    /// Nadie puede autorizar a otro a mover un sello.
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

    pub fn get_approved(_env: Env, _token_id: u32) -> Option<Address> {
        None
    }

    pub fn is_approved_for_all(_env: Env, _owner: Address, _operator: Address) -> bool {
        false
    }
}

#[cfg(test)]
mod test;
