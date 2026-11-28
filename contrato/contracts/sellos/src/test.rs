//! Pruebas contra el contrato de UMBRAL real, no contra una copia.
extern crate std;
use super::*;
use soroban_sdk::{symbol_short, testutils::Address as _, vec, Address, BytesN, Env, String};
use umbral::{Umbral as ContratoUmbral, UmbralClient as ClienteUmbral};

struct Mundo {
    env: Env,
    u: ClienteUmbral<'static>,
    c: SellosClient<'static>,
    admin: Address,
    museo: Address,
    sala: BytesN<32>,
    ana: Address,
}

fn mundo() -> Mundo {
    let env = Env::default();
    env.mock_all_auths();
    let admin = Address::generate(&env);
    let tesoro = Address::generate(&env);
    let museo = Address::generate(&env);
    let ana = Address::generate(&env);
    let uid = env.register(ContratoUmbral, (admin.clone(), tesoro, 8_000u32, 3_600u64));
    let u = ClienteUmbral::new(&env, &uid);
    let sala = u.abrir_sala(&museo, &BytesN::from_array(&env, &[7; 32]));
    let id = env.register(Sellos, (uid, admin.clone()));
    let c = SellosClient::new(&env, &id);
    c.habilitar(&sala, &String::from_str(&env, "Noche de museos"), &symbol_short!("escultura"));
    Mundo { env, u, c, admin, museo, sala, ana }
}

/// La sala registra a la persona en UMBRAL y le emite su sello.
fn registrar_y_emitir(m: &Mundo, cuenta: &Address) -> u32 {
    m.u.invitar(&m.sala, cuenta);
    m.c.emitir(&m.sala, cuenta)
}

#[test]
fn el_museo_emite_el_sello_de_quien_registro() {
    let m = mundo();
    assert_eq!(registrar_y_emitir(&m, &m.ana), 1);
    let auths = m.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, m.museo);
    assert_eq!(m.c.owner_of(&1), m.ana);
    assert_eq!(m.c.balance(&m.ana), 1);
    assert_eq!(m.c.sello_en(&m.sala, &m.ana), Some(1));
    let s = m.c.sello(&1);
    assert_eq!(s.museo, m.museo);
    assert_eq!(s.sala, m.sala);
    let e = m.c.encuentro(&m.sala).unwrap();
    assert_eq!(e.nombre, String::from_str(&m.env, "Noche de museos"));
    assert_eq!(e.tema, symbol_short!("escultura"));
    assert_eq!(m.c.asistentes(&m.sala), 1);
    assert_eq!(m.c.encuentros(), vec![&m.env, m.sala.clone()]);
}

#[test]
fn sin_registro_en_la_sala_no_hay_sello() {
    let m = mundo();
    assert_eq!(m.c.try_emitir(&m.sala, &m.ana), Err(Ok(Error::NoRegistrada)));
    assert_eq!(m.c.total(), 0);
}

#[test]
fn sin_la_firma_del_museo_no_se_emite() {
    let m = mundo();
    m.u.invitar(&m.sala, &m.ana);
    m.env.set_auths(&[]);
    assert!(m.c.try_emitir(&m.sala, &m.ana).is_err());
    assert_eq!(m.c.total(), 0);
}

#[test]
fn una_sala_que_umbral_no_habilito_no_da_sellos() {
    let m = mundo();
    // Cualquier cuenta puede abrir una sala en UMBRAL, pero sin habilitarla no reparte sellos.
    let trucho = Address::generate(&m.env);
    let otra = m.u.abrir_sala(&trucho, &BytesN::from_array(&m.env, &[9; 32]));
    m.u.invitar(&otra, &m.ana);
    assert_eq!(m.c.try_emitir(&otra, &m.ana), Err(Ok(Error::EncuentroNoHabilitado)));
}

#[test]
fn solo_umbral_habilita_y_solo_salas_que_existen() {
    let m = mundo();
    let nada = BytesN::from_array(&m.env, &[1; 32]);
    assert_eq!(
        m.c.try_habilitar(&nada, &String::from_str(&m.env, "x"), &symbol_short!("radio")),
        Err(Ok(Error::SalaNoExiste))
    );
    assert_eq!(
        m.c.try_habilitar(&m.sala, &String::from_str(&m.env, ""), &symbol_short!("radio")),
        Err(Ok(Error::NombreInvalido))
    );
    let otra = m.u.abrir_sala(&m.museo, &BytesN::from_array(&m.env, &[3; 32]));
    m.env.set_auths(&[]);
    assert!(m.c.try_habilitar(&otra, &String::from_str(&m.env, "Bienal"), &symbol_short!("radio")).is_err());
    assert_eq!(m.c.admin(), m.admin);
}

#[test]
fn un_solo_sello_por_persona_y_por_encuentro() {
    let m = mundo();
    registrar_y_emitir(&m, &m.ana);
    assert_eq!(m.c.try_emitir(&m.sala, &m.ana), Err(Ok(Error::YaTieneSello)));
    let beto = Address::generate(&m.env);
    assert_eq!(registrar_y_emitir(&m, &beto), 2);
    assert_eq!(m.c.asistentes(&m.sala), 2);
}

#[test]
fn otro_encuentro_es_otra_sala_y_da_otro_sello() {
    let m = mundo();
    let otra = m.u.abrir_sala(&m.museo, &BytesN::from_array(&m.env, &[9; 32]));
    m.c.habilitar(&otra, &String::from_str(&m.env, "Bienal, día 2"), &symbol_short!("camara"));
    assert_eq!(registrar_y_emitir(&m, &m.ana), 1);
    m.u.invitar(&otra, &m.ana);
    assert_eq!(m.c.emitir(&otra, &m.ana), 2);
    assert_eq!(m.c.sellos_de(&m.ana), vec![&m.env, 1u32, 2u32]);
    assert_eq!(m.c.encuentros().len(), 2);
    assert_eq!(m.c.asistentes(&otra), 1);
}

#[test]
fn los_sellos_no_se_transfieren() {
    let m = mundo();
    registrar_y_emitir(&m, &m.ana);
    let beto = Address::generate(&m.env);
    assert_eq!(m.c.try_transfer(&m.ana, &beto, &1), Err(Ok(Error::NoSeTransfiere)));
    assert_eq!(m.c.owner_of(&1), m.ana);
}

#[test]
fn cualquiera_renueva_la_vida_de_un_sello() {
    let m = mundo();
    registrar_y_emitir(&m, &m.ana);
    m.c.renovar(&1);
    assert_eq!(m.c.try_renovar(&9), Err(Ok(Error::NoExiste)));
}

#[test]
fn nombre_simbolo_y_enlace_de_cada_sello() {
    let m = mundo();
    for _ in 0..12 {
        let otra = Address::generate(&m.env);
        registrar_y_emitir(&m, &otra);
    }
    assert_eq!(m.c.name(), String::from_str(&m.env, "UMBRAL Estuve ahí"));
    assert_eq!(m.c.symbol(), String::from_str(&m.env, "ESTUVE"));
    assert_eq!(
        m.c.token_uri(&12),
        String::from_str(&m.env, "https://umbralmuseo.vercel.app/#/sello/12")
    );
    assert_eq!(m.c.try_token_uri(&99), Err(Ok(Error::NoExiste)));
}
