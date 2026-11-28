//! Sellos de UMBRAL: un NFT único por persona y por encuentro presencial.
//!
//! Cada encuentro es una sala del contrato de UMBRAL. Para que dé sellos,
//! UMBRAL la habilita con su nombre (por ejemplo, "Noche de museos en el
//! MUBA"). Así una cuenta cualquiera que abre una sala no puede repartir sellos.
//!
//! Cuando alguien llega, la sala lo registra en el contrato de UMBRAL
//! (`invitar`) y con otra firma le emite su sello acá. El sello se emite solo
//! si la sala es la del encuentro, si firmó su museo y si esa persona está
//! registrada en la sala. Cada cuenta tiene como máximo un sello por encuentro.
//!
//! Los sellos no se transfieren. Prueban que esa persona estuvo ahí, y si se
//! pudieran vender dejarían de probarlo.
#![no_std]
use soroban_sdk::{
    contract, contractclient, contracterror, contractevent, contractimpl, contracttype, Address,
    Bytes, BytesN, Env, String, Symbol, Vec,
};

/// Un día en ledgers (uno cada 5 segundos, aprox.).
const DIA: u32 = 17_280;
/// Cuánto se extiende la vida de cada dato al tocarlo.
const VIDA: u32 = 120 * DIA;
/// Por debajo de este resto de vida, se renueva.
const UMBRAL_VIDA: u32 = VIDA - DIA;
/// Dónde se ve cada sello.
const URI_BASE: &[u8] = b"https://umbralmuseo.vercel.app/#/sello/";
/// Largo máximo del nombre de un encuentro.
const NOMBRE_MAX: u32 = 80;

/// Lo que este contrato lee del contrato de UMBRAL.
#[contractclient(name = "UmbralClient")]
pub trait Umbral {
    fn museo_de(env: Env, sala: BytesN<32>) -> Address;
    fn invitada(env: Env, sala: BytesN<32>, cuenta: Address) -> bool;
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
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Sello {
    pub cuenta: Address,
    pub sala: BytesN<32>,
    pub museo: Address,
    pub momento: u64,
}

/// Un encuentro habilitado: su nombre y el tema de la moneda (por ejemplo "escultura", "camara", "radio").
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Encuentro {
    pub nombre: String,
    pub tema: Symbol,
}

#[contracttype]
enum Clave {
    Umbral,
    Admin,
    Total,
    Sello(u32),
    Encuentro(BytesN<32>),
    DeSala(BytesN<32>, Address),
    DeCuenta(Address),
    Asistentes(BytesN<32>),
    Encuentros,
}

#[contractevent]
pub struct SelloEmitido {
    #[topic]
    pub cuenta: Address,
    #[topic]
    pub sala: BytesN<32>,
    pub id: u32,
}

#[contractevent]
pub struct EncuentroHabilitado {
    #[topic]
    pub sala: BytesN<32>,
    pub nombre: String,
    pub tema: Symbol,
}

#[contract]
pub struct Sellos;

fn renovar(env: &Env, clave: &Clave) {
    env.storage().persistent().extend_ttl(clave, UMBRAL_VIDA, VIDA);
}

fn renovar_instancia(env: &Env) {
    env.storage().instance().extend_ttl(UMBRAL_VIDA, VIDA);
}

#[contractimpl]
impl Sellos {
    pub fn __constructor(env: Env, umbral: Address, admin: Address) {
        env.storage().instance().set(&Clave::Umbral, &umbral);
        env.storage().instance().set(&Clave::Admin, &admin);
    }

    /// UMBRAL habilita una sala como encuentro, con su nombre y el tema de su moneda. Solo con la firma del administrador.
    pub fn habilitar(env: Env, sala: BytesN<32>, nombre: String, tema: Symbol) -> Result<(), Error> {
        let admin: Address = env.storage().instance().get(&Clave::Admin).unwrap();
        admin.require_auth();
        if nombre.len() == 0 || nombre.len() > NOMBRE_MAX {
            return Err(Error::NombreInvalido);
        }
        let umbral: Address = env.storage().instance().get(&Clave::Umbral).unwrap();
        if UmbralClient::new(&env, &umbral).try_museo_de(&sala).is_err() {
            return Err(Error::SalaNoExiste);
        }
        let clave = Clave::Encuentro(sala.clone());
        let nuevo = !env.storage().persistent().has(&clave);
        env.storage().persistent().set(&clave, &Encuentro { nombre: nombre.clone(), tema: tema.clone() });
        renovar(&env, &clave);
        if nuevo {
            let mut lista: Vec<BytesN<32>> = env.storage().persistent().get(&Clave::Encuentros).unwrap_or(Vec::new(&env));
            lista.push_back(sala.clone());
            env.storage().persistent().set(&Clave::Encuentros, &lista);
        }
        if env.storage().persistent().has(&Clave::Encuentros) {
            renovar(&env, &Clave::Encuentros);
        }
        renovar_instancia(&env);
        EncuentroHabilitado { sala, nombre, tema }.publish(&env);
        Ok(())
    }

    /// El museo de la sala emite el sello de quien llegó y la sala registró. Uno por cuenta y por encuentro.
    pub fn emitir(env: Env, sala: BytesN<32>, cuenta: Address) -> Result<u32, Error> {
        if !env.storage().persistent().has(&Clave::Encuentro(sala.clone())) {
            return Err(Error::EncuentroNoHabilitado);
        }
        let umbral = UmbralClient::new(&env, &env.storage().instance().get(&Clave::Umbral).unwrap());
        let museo = match umbral.try_museo_de(&sala) {
            Ok(Ok(m)) => m,
            _ => return Err(Error::SalaNoExiste),
        };
        museo.require_auth();
        let clave_sala = Clave::DeSala(sala.clone(), cuenta.clone());
        if env.storage().persistent().has(&clave_sala) {
            return Err(Error::YaTieneSello);
        }
        if !umbral.invitada(&sala, &cuenta) {
            return Err(Error::NoRegistrada);
        }

        let id: u32 = env.storage().instance().get(&Clave::Total).unwrap_or(0) + 1;
        env.storage().instance().set(&Clave::Total, &id);
        renovar_instancia(&env);

        let sello = Sello {
            cuenta: cuenta.clone(),
            sala: sala.clone(),
            museo,
            momento: env.ledger().timestamp(),
        };
        let clave_sello = Clave::Sello(id);
        env.storage().persistent().set(&clave_sello, &sello);
        renovar(&env, &clave_sello);
        env.storage().persistent().set(&clave_sala, &id);
        renovar(&env, &clave_sala);
        renovar(&env, &Clave::Encuentro(sala.clone()));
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

        SelloEmitido { cuenta, sala, id }.publish(&env);
        Ok(id)
    }

    /// Cualquiera puede extender la vida de un sello y de los datos que lo acompañan, para que no se archive.
    pub fn renovar(env: Env, id: u32) -> Result<(), Error> {
        let sello = Self::sello(env.clone(), id)?;
        renovar(&env, &Clave::Sello(id));
        renovar(&env, &Clave::DeSala(sello.sala.clone(), sello.cuenta.clone()));
        renovar(&env, &Clave::DeCuenta(sello.cuenta));
        let enc = Clave::Encuentro(sello.sala.clone());
        if env.storage().persistent().has(&enc) {
            renovar(&env, &enc);
            renovar(&env, &Clave::Asistentes(sello.sala));
        }
        if env.storage().persistent().has(&Clave::Encuentros) {
            renovar(&env, &Clave::Encuentros);
        }
        renovar_instancia(&env);
        Ok(())
    }

    pub fn sello(env: Env, id: u32) -> Result<Sello, Error> {
        env.storage()
            .persistent()
            .get(&Clave::Sello(id))
            .ok_or(Error::NoExiste)
    }

    /// El nombre y el tema del encuentro, si UMBRAL lo habilitó.
    pub fn encuentro(env: Env, sala: BytesN<32>) -> Option<Encuentro> {
        env.storage().persistent().get(&Clave::Encuentro(sala))
    }

    /// Cuántas personas recibieron el sello de ese encuentro.
    pub fn asistentes(env: Env, sala: BytesN<32>) -> u32 {
        env.storage().persistent().get(&Clave::Asistentes(sala)).unwrap_or(0)
    }

    /// Los encuentros habilitados, del primero al último.
    pub fn encuentros(env: Env) -> Vec<BytesN<32>> {
        env.storage().persistent().get(&Clave::Encuentros).unwrap_or(Vec::new(&env))
    }

    /// Los sellos de una cuenta, en el orden en que los recibió.
    pub fn sellos_de(env: Env, cuenta: Address) -> Vec<u32> {
        env.storage()
            .persistent()
            .get(&Clave::DeCuenta(cuenta))
            .unwrap_or(Vec::new(&env))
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
        env.storage().instance().get(&Clave::Admin).unwrap()
    }

    // Lectura con los nombres habituales de los NFT, para billeteras y exploradores.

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

    pub fn token_uri(env: Env, token_id: u32) -> Result<String, Error> {
        Self::sello(env.clone(), token_id)?;
        let mut uri = Bytes::from_slice(&env, URI_BASE);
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
        let mut buf = [0u8; 64];
        let largo = uri.len() as usize;
        uri.copy_into_slice(&mut buf[..largo]);
        Ok(String::from_bytes(&env, &buf[..largo]))
    }

    /// Los sellos no se transfieren: prueban que esa persona estuvo ahí.
    pub fn transfer(_env: Env, _from: Address, _to: Address, _token_id: u32) -> Result<(), Error> {
        Err(Error::NoSeTransfiere)
    }
}

#[cfg(test)]
mod test;
