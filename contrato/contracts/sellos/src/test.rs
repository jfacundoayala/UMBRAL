//! Tests against the real UMBRAL contract, not against a copy.
extern crate std;
use super::*;
use soroban_sdk::{
    symbol_short,
    testutils::{storage::Persistent as _, Address as _, Ledger as _, MockAuth, MockAuthInvoke},
    vec, Address, Bytes, BytesN, Env, IntoVal, String,
};
use umbral::{Umbral as ContratoUmbral, UmbralClient as ClienteUmbral};

const PLAZO: u64 = 3_600;
const AHORA: u64 = 1_000_000;
const SEMANA: u64 = 7 * 86_400;

struct Mundo {
    env: Env,
    u: ClienteUmbral<'static>,
    c: SellosClient<'static>,
    admin: Address,
    museo: Address,
    sala: BytesN<32>,
    ana: Address,
}

fn uri(env: &Env, s: &str) -> Bytes {
    Bytes::from_slice(env, s.as_bytes())
}

fn mundo() -> Mundo {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().with_mut(|l| l.timestamp = AHORA);
    let admin = Address::generate(&env);
    let tesoro = Address::generate(&env);
    let museo = Address::generate(&env);
    let ana = Address::generate(&env);
    let uid = env.register(ContratoUmbral, (admin.clone(), tesoro, 8_000u32, PLAZO));
    let u = ClienteUmbral::new(&env, &uid);
    let sala = u.abrir_sala(&museo, &BytesN::from_array(&env, &[7; 32]));
    let id = env.register(
        Sellos,
        (
            uid,
            admin.clone(),
            uri(&env, "https://umbralmuseo.vercel.app/api/sello/"),
        ),
    );
    let c = SellosClient::new(&env, &id);
    c.habilitar(
        &sala,
        &String::from_str(&env, "Noche de museos"),
        &symbol_short!("escultura"),
        &AHORA,
        &(AHORA + SEMANA),
    );
    Mundo {
        env,
        u,
        c,
        admin,
        museo,
        sala,
        ana,
    }
}

/// The room registers the person in UMBRAL and issues their coin.
fn registrar_y_emitir(m: &Mundo, cuenta: &Address) -> u32 {
    m.u.registrar_llegada(&m.sala, cuenta);
    m.c.emitir(&m.sala, cuenta)
}

fn ir_a(m: &Mundo, t: u64) {
    m.env.ledger().with_mut(|l| l.timestamp = t);
}

#[test]
fn museum_issues_the_seal_of_whoever_it_registered() {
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
    assert_eq!(s.momento, AHORA);
    let e = m.c.encuentro(&m.sala).unwrap();
    assert_eq!(e.nombre, String::from_str(&m.env, "Noche de museos"));
    assert_eq!(e.tema, symbol_short!("escultura"));
    assert_eq!((e.desde, e.hasta), (AHORA, AHORA + SEMANA));
    assert_eq!(m.c.asistentes(&m.sala), 1);
    assert_eq!(m.c.cantidad_encuentros(), 1);
    assert_eq!(m.c.encuentros(&0, &10), vec![&m.env, m.sala.clone()]);
}

#[test]
fn no_registration_in_the_room_means_no_seal() {
    let m = mundo();
    assert_eq!(
        m.c.try_emitir(&m.sala, &m.ana),
        Err(Ok(Error::NoRegistrada))
    );
    assert_eq!(m.c.total(), 0);
}

#[test]
fn used_invitation_still_gets_its_seal() {
    // Before: they left their mark with the room's fund, the invitation was left used
    // and the coin failed, so the museum registered their arrival again (and gave them another mark).
    let m = mundo();
    m.u.registrar_llegada(&m.sala, &m.ana);
    let tk = {
        let emisor = Address::generate(&m.env);
        m.env.register_stellar_asset_contract_v2(emisor).address()
    };
    soroban_sdk::token::StellarAssetClient::new(&m.env, &tk).mint(&m.museo, &1_000_000_000);
    m.u.fijar_precios(
        &tk,
        &umbral::Precios {
            huella: 10_000_000,
            comentario: 10_000_000,
        },
    );
    m.u.patrocinar(&m.museo, &m.sala, &tk, &100_000_000);
    m.u.fijar_tope_fondo(&m.sala, &tk, &10_000_000);
    // The museum hangs a work in its room and Ana leaves her mark on it.
    let digest = BytesN::from_array(&m.env, &[5; 32]);
    m.u.dejar_huella(
        &m.museo,
        &digest,
        &true,
        &tk,
        &i128::MAX,
        &Some(m.sala.clone()),
    );
    m.u.comentar(
        &m.ana,
        &BytesN::from_array(&m.env, &[6; 32]),
        &m.u.id_de(&m.museo, &digest),
        &true,
        &tk,
        &i128::MAX,
    );
    assert!(!m.u.invitada(&m.sala, &m.ana));
    assert_eq!(m.c.emitir(&m.sala, &m.ana), 1);
}

#[test]
fn nothing_is_issued_without_the_museum_signature() {
    let m = mundo();
    m.u.registrar_llegada(&m.sala, &m.ana);
    m.env.set_auths(&[]);
    assert!(m.c.try_emitir(&m.sala, &m.ana).is_err());
    assert_eq!(m.c.total(), 0);
}

#[test]
fn room_not_enabled_by_umbral_gives_no_seals() {
    let m = mundo();
    // Any account can open a room in UMBRAL, but without enabling it, it does not hand out coins.
    let trucho = Address::generate(&m.env);
    let otra =
        m.u.abrir_sala(&trucho, &BytesN::from_array(&m.env, &[9; 32]));
    m.u.registrar_llegada(&otra, &m.ana);
    assert_eq!(
        m.c.try_emitir(&otra, &m.ana),
        Err(Ok(Error::EncuentroNoHabilitado))
    );
}

#[test]
fn only_umbral_enables_and_only_existing_rooms() {
    let m = mundo();
    let nada = BytesN::from_array(&m.env, &[1; 32]);
    let x = String::from_str(&m.env, "x");
    assert_eq!(
        m.c.try_habilitar(&nada, &x, &symbol_short!("radio"), &AHORA, &(AHORA + 1)),
        Err(Ok(Error::SalaNoExiste))
    );
    assert_eq!(
        m.c.try_habilitar(
            &m.sala,
            &String::from_str(&m.env, ""),
            &symbol_short!("radio"),
            &AHORA,
            &(AHORA + 1)
        ),
        Err(Ok(Error::NombreInvalido))
    );
    let otra =
        m.u.abrir_sala(&m.museo, &BytesN::from_array(&m.env, &[3; 32]));
    m.env.set_auths(&[]);
    assert!(m
        .c
        .try_habilitar(
            &otra,
            &String::from_str(&m.env, "Bienal"),
            &symbol_short!("radio"),
            &AHORA,
            &(AHORA + 1)
        )
        .is_err());
    assert_eq!(m.c.admin(), m.admin);
}

#[test]
fn dates_have_to_make_sense() {
    let m = mundo();
    let n = String::from_str(&m.env, "Bienal");
    let otra =
        m.u.abrir_sala(&m.museo, &BytesN::from_array(&m.env, &[3; 32]));
    assert_eq!(
        m.c.try_habilitar(&otra, &n, &symbol_short!("radio"), &AHORA, &AHORA),
        Err(Ok(Error::FechasInvalidas))
    );
    assert_eq!(
        m.c.try_habilitar(
            &otra,
            &n,
            &symbol_short!("radio"),
            &AHORA,
            &(AHORA + 367 * 86_400)
        ),
        Err(Ok(Error::FechasInvalidas))
    );
}

#[test]
fn nothing_is_issued_outside_the_dates() {
    let m = mundo();
    m.u.registrar_llegada(&m.sala, &m.ana);
    ir_a(&m, AHORA + SEMANA + 1);
    assert_eq!(
        m.c.try_emitir(&m.sala, &m.ana),
        Err(Ok(Error::FueraDeFecha))
    );
    let otra =
        m.u.abrir_sala(&m.museo, &BytesN::from_array(&m.env, &[4; 32]));
    let t = AHORA + SEMANA + 1;
    m.c.habilitar(
        &otra,
        &String::from_str(&m.env, "Mañana"),
        &symbol_short!("radio"),
        &(t + 86_400),
        &(t + 2 * 86_400),
    );
    m.u.registrar_llegada(&otra, &m.ana);
    assert_eq!(m.c.try_emitir(&otra, &m.ana), Err(Ok(Error::FueraDeFecha)));
    ir_a(&m, t + 86_400);
    assert_eq!(m.c.emitir(&otra, &m.ana), 1);
}

#[test]
fn event_that_already_gave_seals_keeps_its_name() {
    let m = mundo();
    let otro = String::from_str(&m.env, "Otro nombre");
    // Before handing out coins it can be corrected.
    m.c.habilitar(
        &m.sala,
        &otro,
        &symbol_short!("radio"),
        &AHORA,
        &(AHORA + SEMANA),
    );
    registrar_y_emitir(&m, &m.ana);
    assert_eq!(
        m.c.try_habilitar(
            &m.sala,
            &String::from_str(&m.env, "Trucho"),
            &symbol_short!("radio"),
            &AHORA,
            &(AHORA + SEMANA)
        ),
        Err(Ok(Error::YaEntregoSellos))
    );
    assert_eq!(
        m.c.try_habilitar(
            &m.sala,
            &otro,
            &symbol_short!("camara"),
            &AHORA,
            &(AHORA + SEMANA)
        ),
        Err(Ok(Error::YaEntregoSellos))
    );
    // The dates can be extended.
    m.c.habilitar(
        &m.sala,
        &otro,
        &symbol_short!("radio"),
        &AHORA,
        &(AHORA + 2 * SEMANA),
    );
    assert_eq!(m.c.encuentro(&m.sala).unwrap().hasta, AHORA + 2 * SEMANA);
    assert_eq!(m.c.cantidad_encuentros(), 1);
}

#[test]
fn one_seal_per_person_and_event() {
    let m = mundo();
    registrar_y_emitir(&m, &m.ana);
    assert_eq!(
        m.c.try_emitir(&m.sala, &m.ana),
        Err(Ok(Error::YaTieneSello))
    );
    let beto = Address::generate(&m.env);
    assert_eq!(registrar_y_emitir(&m, &beto), 2);
    assert_eq!(m.c.asistentes(&m.sala), 2);
}

#[test]
fn another_event_is_another_room_and_gives_another_seal() {
    let m = mundo();
    let otra =
        m.u.abrir_sala(&m.museo, &BytesN::from_array(&m.env, &[9; 32]));
    m.c.habilitar(
        &otra,
        &String::from_str(&m.env, "Bienal, día 2"),
        &symbol_short!("camara"),
        &AHORA,
        &(AHORA + SEMANA),
    );
    assert_eq!(registrar_y_emitir(&m, &m.ana), 1);
    m.u.registrar_llegada(&otra, &m.ana);
    assert_eq!(m.c.emitir(&otra, &m.ana), 2);
    assert_eq!(m.c.sellos_de(&m.ana), vec![&m.env, 1u32, 2u32]);
    assert_eq!(m.c.cantidad_encuentros(), 2);
    assert_eq!(m.c.asistentes(&otra), 1);
}

#[test]
fn events_are_read_in_pages() {
    let m = mundo();
    for i in 0..5u8 {
        let s =
            m.u.abrir_sala(&m.museo, &BytesN::from_array(&m.env, &[20 + i; 32]));
        m.c.habilitar(
            &s,
            &String::from_str(&m.env, "E"),
            &symbol_short!("radio"),
            &AHORA,
            &(AHORA + 1),
        );
    }
    assert_eq!(m.c.cantidad_encuentros(), 6);
    assert_eq!(m.c.encuentros(&0, &4).len(), 4);
    assert_eq!(m.c.encuentros(&4, &4).len(), 2);
    assert_eq!(m.c.encuentros(&10, &4).len(), 0);
    assert_eq!(m.c.encuentros(&0, &1).get(0), Some(m.sala.clone()));
    assert_eq!(m.c.encuentros(&0, &1000).len(), 6);
}

#[test]
fn seals_cannot_be_transferred_or_approved() {
    let m = mundo();
    registrar_y_emitir(&m, &m.ana);
    let beto = Address::generate(&m.env);
    assert_eq!(
        m.c.try_transfer(&m.ana, &beto, &1),
        Err(Ok(Error::NoSeTransfiere))
    );
    assert_eq!(
        m.c.try_transfer_from(&beto, &m.ana, &beto, &1),
        Err(Ok(Error::NoSeTransfiere))
    );
    assert_eq!(
        m.c.try_approve(&m.ana, &beto, &1, &100),
        Err(Ok(Error::NoSeTransfiere))
    );
    assert_eq!(
        m.c.try_approve_for_all(&m.ana, &beto, &100),
        Err(Ok(Error::NoSeTransfiere))
    );
    assert_eq!(m.c.get_approved(&1), None);
    assert!(!m.c.is_approved_for_all(&m.ana, &beto));
    assert_eq!(m.c.owner_of(&1), m.ana);
}

#[test]
fn anyone_can_extend_the_life_of_a_seal() {
    let m = mundo();
    registrar_y_emitir(&m, &m.ana);
    let ttl = || {
        m.env.as_contract(&m.c.address, || {
            m.env.storage().persistent().get_ttl(&Clave::Sello(1))
        })
    };
    m.env.ledger().with_mut(|l| l.sequence_number += 60 * DIA);
    assert!(ttl() < VIDA);
    m.env.mock_auths(&[]);
    m.c.renovar(&1);
    assert_eq!(ttl(), VIDA);
    assert_eq!(m.c.try_renovar(&9), Err(Ok(Error::NoExiste)));
}

#[test]
fn name_symbol_and_link_of_each_seal() {
    let m = mundo();
    for _ in 0..12 {
        let otra = Address::generate(&m.env);
        registrar_y_emitir(&m, &otra);
    }
    assert_eq!(m.c.name(), String::from_str(&m.env, "UMBRAL Estuve ahí"));
    assert_eq!(m.c.symbol(), String::from_str(&m.env, "ESTUVE"));
    assert_eq!(
        m.c.token_uri(&12),
        String::from_str(&m.env, "https://umbralmuseo.vercel.app/api/sello/12")
    );
    assert_eq!(m.c.try_token_uri(&99), Err(Ok(Error::NoExiste)));
    // With its own domain, the links of every coin change together.
    m.c.fijar_uri_base(&uri(&m.env, "https://umbral.art/sello/"));
    assert_eq!(
        m.c.token_uri(&1),
        String::from_str(&m.env, "https://umbral.art/sello/1")
    );
    assert_eq!(
        m.c.try_fijar_uri_base(&uri(&m.env, "")),
        Err(Ok(Error::UriInvalida))
    );
}

#[test]
fn admin_changes_in_two_steps_with_notice() {
    let m = mundo();
    let nuevo = Address::generate(&m.env);
    assert_eq!(m.c.try_aplicar_admin(), Err(Ok(Error::NoHayPropuesta)));
    let desde = m.c.proponer_admin(&nuevo);
    assert_eq!(desde, AHORA + PLAZO);
    assert_eq!(m.c.try_aplicar_admin(), Err(Ok(Error::PlazoNoCumplido)));
    ir_a(&m, AHORA + PLAZO);
    m.c.aplicar_admin();
    assert_eq!(m.c.admin(), nuevo);
    assert_eq!(m.c.propuesta_admin(), None);
}

#[test]
fn old_proposal_expires_and_can_be_cancelled() {
    let m = mundo();
    let nuevo = Address::generate(&m.env);
    m.c.proponer_admin(&nuevo);
    ir_a(&m, AHORA + PLAZO + 15 * 86_400);
    assert_eq!(m.c.try_aplicar_admin(), Err(Ok(Error::PropuestaVencida)));
    m.c.proponer_actualizacion(&BytesN::from_array(&m.env, &[1; 32]));
    m.c.cancelar_propuestas();
    assert_eq!(m.c.propuesta_admin(), None);
    assert_eq!(m.c.propuesta_codigo(), None);
    assert_eq!(
        m.c.try_aplicar_actualizacion(),
        Err(Ok(Error::NoHayPropuesta))
    );
}

#[test]
fn nothing_is_proposed_without_the_admin_signature() {
    let m = mundo();
    m.env.set_auths(&[]);
    assert!(m.c.try_proponer_admin(&m.ana).is_err());
    assert!(m
        .c
        .try_proponer_actualizacion(&BytesN::from_array(&m.env, &[1; 32]))
        .is_err());
    assert!(m.c.try_fijar_uri_base(&uri(&m.env, "https://x/")).is_err());
}

#[test]
fn issuing_emits_the_sep_50_mint_event() {
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo();
    registrar_y_emitir(&m, &m.ana);
    let avisos = m.env.events().all().filter_by_contract(&m.c.address);
    assert_eq!(
        avisos,
        std::vec![
            Mint {
                to: m.ana.clone(),
                token_id: 1
            }
            .to_xdr(&m.env, &m.c.address),
            SelloEmitido {
                cuenta: m.ana.clone(),
                sala: m.sala.clone(),
                id: 1
            }
            .to_xdr(&m.env, &m.c.address),
        ]
    );
}

#[test]
fn seals_of_an_account_are_read_in_pages() {
    let m = mundo();
    registrar_y_emitir(&m, &m.ana);
    let otra =
        m.u.abrir_sala(&m.museo, &BytesN::from_array(&m.env, &[8; 32]));
    m.c.habilitar(
        &otra,
        &String::from_str(&m.env, "Bienal"),
        &symbol_short!("radio"),
        &AHORA,
        &(AHORA + SEMANA),
    );
    m.u.registrar_llegada(&otra, &m.ana);
    m.c.emitir(&otra, &m.ana);

    assert_eq!(m.c.sellos_de_pagina(&m.ana, &0, &1), vec![&m.env, 1]);
    assert_eq!(m.c.sellos_de_pagina(&m.ana, &1, &10), vec![&m.env, 2]);
    assert_eq!(m.c.sellos_de_pagina(&m.ana, &5, &10), vec![&m.env]);
}

#[test]
fn cancelling_proposals_and_changing_the_link_emit_events() {
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo();
    m.c.proponer_admin(&Address::generate(&m.env));
    m.c.cancelar_propuestas();
    assert_eq!(
        m.env.events().all().filter_by_contract(&m.c.address),
        std::vec![PropuestasCanceladas {}.to_xdr(&m.env, &m.c.address)]
    );
    let nueva = uri(&m.env, "https://ejemplo.org/sello/");
    m.c.fijar_uri_base(&nueva);
    assert_eq!(
        m.env.events().all().filter_by_contract(&m.c.address),
        std::vec![UriBaseCambiada { uri_base: nueva }.to_xdr(&m.env, &m.c.address)]
    );
}

/// H-9: the coins of an account live in a single list. Each event gives at most one per
/// person and UMBRAL enables every event, so it grows very slowly. With 1,000 coins,
/// issuing another one still fits comfortably in what the network allows.
#[test]
fn account_with_a_thousand_seals_can_receive_another() {
    let m = mundo();
    let clave = Clave::DeCuenta(m.ana.clone());
    m.env.as_contract(&m.c.address, || {
        let mut lista: Vec<u32> = Vec::new(&m.env);
        for n in 1..=1_000 {
            lista.push_back(n);
        }
        m.env.storage().persistent().set(&clave, &lista);
        m.env.storage().instance().set(&Clave::Total, &1_000u32);
    });
    m.u.registrar_llegada(&m.sala, &m.ana);
    assert_eq!(m.c.emitir(&m.sala, &m.ana), 1_001);
    // The network allows 132,096 bytes written per transaction.
    let gasto = m.env.cost_estimate().resources();
    assert!(gasto.write_bytes < 20_000, "{}", gasto.write_bytes);
    assert_eq!(m.c.balance(&m.ana), 1_001);
    assert_eq!(m.c.sellos_de_pagina(&m.ana, &1_000, &100).len(), 1);
}

/// The only valid signature from here on is `firma`'s, for that call to the coin contract.
fn solo_firma(m: &Mundo, firma: &Address, funcion: &str, args: soroban_sdk::Vec<soroban_sdk::Val>) {
    m.env.mock_auths(&[MockAuth {
        address: firma,
        invoke: &MockAuthInvoke {
            contract: &m.c.address,
            fn_name: funcion,
            args,
            sub_invokes: &[],
        },
    }]);
}

#[test]
fn visitor_receives_their_seal_with_their_own_signature() {
    let m = mundo();
    m.u.registrar_llegada(&m.sala, &m.ana);
    // Only Ana signs: the museum already signed her arrival.
    let args = (m.ana.clone(), m.sala.clone()).into_val(&m.env);
    solo_firma(&m, &m.ana, "recibir", args);
    assert_eq!(m.c.recibir(&m.ana, &m.sala), 1);
    let s = m.c.sello(&1);
    assert_eq!((s.cuenta, s.museo), (m.ana.clone(), m.museo.clone()));
    assert_eq!(m.c.asistentes(&m.sala), 1);
    assert_eq!(m.c.sellos_de(&m.ana), vec![&m.env, 1]);
}

#[test]
fn nobody_receives_the_seal_of_someone_else() {
    let m = mundo();
    m.u.registrar_llegada(&m.sala, &m.ana);
    let otro = Address::generate(&m.env);
    // Someone else signs, and not even the museum can use `recibir` in Ana's name.
    for firma in [&otro, &m.museo] {
        let args = (m.ana.clone(), m.sala.clone()).into_val(&m.env);
        solo_firma(&m, firma, "recibir", args);
        assert!(m.c.try_recibir(&m.ana, &m.sala).is_err());
    }
    // And whoever was not registered receives nothing, even with their own signature.
    m.env.mock_all_auths();
    assert_eq!(
        m.c.try_recibir(&otro, &m.sala),
        Err(Ok(Error::NoRegistrada))
    );
    assert_eq!(m.c.total(), 0);
}

#[test]
fn receiving_and_issuing_give_a_single_seal_between_them() {
    let m = mundo();
    m.u.registrar_llegada(&m.sala, &m.ana);
    assert_eq!(m.c.recibir(&m.ana, &m.sala), 1);
    assert_eq!(
        m.c.try_emitir(&m.sala, &m.ana),
        Err(Ok(Error::YaTieneSello))
    );
    let beto = Address::generate(&m.env);
    assert_eq!(registrar_y_emitir(&m, &beto), 2);
    assert_eq!(
        m.c.try_recibir(&beto, &m.sala),
        Err(Ok(Error::YaTieneSello))
    );
    assert_eq!(m.c.total(), 2);
}

#[test]
fn receiving_respects_the_dates_and_the_enabled_events() {
    let m = mundo();
    let otra =
        m.u.abrir_sala(&m.museo, &BytesN::from_array(&m.env, &[9; 32]));
    m.u.registrar_llegada(&otra, &m.ana);
    assert_eq!(
        m.c.try_recibir(&m.ana, &otra),
        Err(Ok(Error::EncuentroNoHabilitado))
    );
    m.u.registrar_llegada(&m.sala, &m.ana);
    for t in [AHORA - 1, AHORA + SEMANA + 1] {
        ir_a(&m, t);
        assert_eq!(
            m.c.try_recibir(&m.ana, &m.sala),
            Err(Ok(Error::FueraDeFecha))
        );
    }
    ir_a(&m, AHORA + SEMANA);
    assert_eq!(m.c.recibir(&m.ana, &m.sala), 1);
}

#[test]
fn receiving_also_emits_the_sep_50_mint_event() {
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo();
    m.u.registrar_llegada(&m.sala, &m.ana);
    let id = m.c.recibir(&m.ana, &m.sala);
    let esperado = Mint {
        to: m.ana.clone(),
        token_id: id,
    };
    let eventos = m.env.events().all().filter_by_contract(&m.c.address);
    assert!(eventos
        .events()
        .contains(&esperado.to_xdr(&m.env, &m.c.address)));
}

/// The coin proves that the person was at this event: an arrival from before, in the same
/// room, is not enough. At the door the museum registers them again and it works.
#[test]
fn old_arrival_is_not_enough_for_the_seal() {
    let m = mundo();
    let sala =
        m.u.abrir_sala(&m.museo, &BytesN::from_array(&m.env, &[9; 32]));
    m.u.registrar_llegada(&sala, &m.ana);
    let abre = AHORA + 90 * 86_400;
    m.c.habilitar(
        &sala,
        &String::from_str(&m.env, "Otra noche"),
        &symbol_short!("radio"),
        &abre,
        &(abre + SEMANA),
    );
    ir_a(&m, abre);
    // Neither with her signature nor with the museum's.
    assert_eq!(m.c.try_recibir(&m.ana, &sala), Err(Ok(Error::NoRegistrada)));
    assert_eq!(m.c.try_emitir(&sala, &m.ana), Err(Ok(Error::NoRegistrada)));
    assert_eq!(m.c.total(), 0);
    m.u.registrar_llegada(&sala, &m.ana);
    assert_eq!(m.c.recibir(&m.ana, &sala), 1);
    // Whoever was registered while the doors were still closed receives it too.
    let beto = Address::generate(&m.env);
    ir_a(&m, abre - 3_600);
    m.u.registrar_llegada(&sala, &beto);
    ir_a(&m, abre);
    assert_eq!(m.c.recibir(&beto, &sala), 2);
    // The exact limit is one day before: a second earlier no longer counts.
    for (llego, vale) in [(abre - 86_401, false), (abre - 86_400, true)] {
        let visita = Address::generate(&m.env);
        ir_a(&m, llego);
        m.u.registrar_llegada(&sala, &visita);
        ir_a(&m, abre);
        assert_eq!(m.c.try_emitir(&sala, &visita).is_ok(), vale);
    }
    assert_eq!(m.c.total(), 3);
}

/// The whole visit, as in the closed test: one exhibition, three works by two artists and
/// eight guests who arrive, receive their coin and leave a mark on every work with their own USDC.
/// Everyone gets paid and not a single unit is left over.
#[test]
fn full_visit_with_several_guests_and_works() {
    const USDC: i128 = 10_000_000;
    const INVITADOS: usize = 8;
    let m = mundo();
    let emisor = Address::generate(&m.env);
    let usdc = m.env.register_stellar_asset_contract_v2(emisor).address();
    let tk = soroban_sdk::token::TokenClient::new(&m.env, &usdc);
    m.u.fijar_precios(
        &usdc,
        &umbral::Precios {
            huella: 5 * USDC,
            comentario: 5 * USDC,
        },
    );
    // Same split as a UMBRAL ABIERTO: 35% artist, 35% venue, 30% UMBRAL.
    let hasta = AHORA + SEMANA;
    m.u.abrir_muestra(&m.sala, &AHORA, &hasta, &3_500);
    let beto = Address::generate(&m.env);
    let mut obras = std::vec::Vec::new();
    for (n, artista) in [(1u8, &m.ana), (2, &beto), (3, &m.ana)] {
        m.u.aprobar_artista(&m.sala, artista);
        m.u.aceptar_muestra(artista, &m.sala, &1, &AHORA, &hasta, &3_500);
        let digest = BytesN::from_array(&m.env, &[n; 32]);
        // Exhibiting is free: the artists have no USDC at all.
        m.u.dejar_huella(artista, &digest, &true, &usdc, &0, &Some(m.sala.clone()));
        obras.push(m.u.id_de(artista, &digest));
    }

    let mut pagado = 0;
    for i in 0..INVITADOS {
        let visita = Address::generate(&m.env);
        soroban_sdk::token::StellarAssetClient::new(&m.env, &usdc).mint(&visita, &(100 * USDC));
        m.u.registrar_llegada(&m.sala, &visita);
        assert_eq!(m.c.recibir(&visita, &m.sala), i as u32 + 1);
        for (j, obra) in obras.iter().enumerate() {
            // 5 USDC, 6 USDC… each guest chooses how much to leave.
            let monto = (5 + i as i128) * USDC;
            let digest = BytesN::from_array(&m.env, &[(10 + i * 3 + j) as u8; 32]);
            m.u.comentar_con_monto(&visita, &digest, obra, &true, &usdc, &monto);
            assert_eq!(
                m.u.obtener(&m.u.id_de(&visita, &digest)).sala,
                Some(m.sala.clone())
            );
            pagado += monto;
        }
        let dejado = 3 * (5 + i as i128) * USDC;
        assert_eq!(tk.balance(&visita), 100 * USDC - dejado);
    }
    assert_eq!(m.c.asistentes(&m.sala), INVITADOS as u32);
    for obra in &obras {
        assert_eq!(m.u.obtener(obra).respuestas, INVITADOS as u32);
    }

    let ana = m.u.saldo(&m.ana, &usdc);
    let de_beto = m.u.saldo(&beto, &usdc);
    let museo = m.u.saldo(&m.museo, &usdc);
    assert_eq!(ana + de_beto, pagado * 35 / 100);
    assert_eq!(ana, 2 * de_beto);
    assert_eq!(museo, pagado * 35 / 100);
    assert_eq!(tk.balance(&m.u.tesoro()), pagado * 30 / 100);
    // Everyone withdraws and the contract ends at zero.
    for (cuenta, saldo) in [(&m.ana, ana), (&beto, de_beto), (&m.museo, museo)] {
        assert_eq!(m.u.cobrar(cuenta, &usdc), saldo);
        assert_eq!(tk.balance(cuenta), saldo);
    }
    assert_eq!(tk.balance(&m.u.address), 0);
}

// ---------- Fixes of the second review (contrato-11) ----------

/// H-22: when every link changes at once, the `batch_metadata` notice of SEP-50 0.2.0 comes
/// out for all the coins, with the shape the standard asks for. With no coins there is no range.
#[test]
fn changing_the_link_tells_wallets_with_batch_metadata() {
    use soroban_sdk::{map, testutils::Events as _, Symbol};
    let m = mundo();
    let beto = Address::generate(&m.env);
    let nueva = uri(&m.env, "https://ejemplo.org/sello/");
    m.c.fijar_uri_base(&nueva);
    let avisos = m.env.events().all().filter_by_contract(&m.c.address);
    assert_eq!(avisos.events().len(), 1);

    registrar_y_emitir(&m, &m.ana);
    registrar_y_emitir(&m, &beto);
    m.c.fijar_uri_base(&nueva);
    let datos: Val = map![
        &m.env,
        (Symbol::new(&m.env, "from_token_id"), 1u32),
        (Symbol::new(&m.env, "to_token_id"), 2u32)
    ]
    .into_val(&m.env);
    assert_eq!(
        m.env.events().all().filter_by_contract(&m.c.address),
        vec![
            &m.env,
            (
                m.c.address.clone(),
                (Symbol::new(&m.env, "uri_base_cambiada"),).into_val(&m.env),
                map![&m.env, (Symbol::new(&m.env, "uri_base"), nueva)].into_val(&m.env),
            ),
            (
                m.c.address.clone(),
                (Symbol::new(&m.env, "batch_metadata"),).into_val(&m.env),
                datos,
            ),
        ]
    );
}

/// H-22: SEP-50 expects `get_approved` to fail if the coin does not exist.
#[test]
fn get_approved_of_a_missing_seal_fails() {
    let m = mundo();
    assert_eq!(m.c.try_get_approved(&1), Err(Ok(Error::NoExiste)));
    registrar_y_emitir(&m, &m.ana);
    assert_eq!(m.c.get_approved(&1), None);
}

/// H-23: the new admin does not inherit a code proposal from the previous one.
#[test]
fn new_admin_does_not_inherit_a_code_proposal() {
    let m = mundo();
    m.c.proponer_actualizacion(&BytesN::from_array(&m.env, &[1; 32]));
    m.c.proponer_admin(&m.ana);
    ir_a(&m, AHORA + PLAZO);
    m.c.aplicar_admin();
    assert_eq!(m.c.admin(), m.ana);
    assert_eq!(m.c.propuesta_codigo(), None);
    assert_eq!(
        m.c.try_aplicar_actualizacion(),
        Err(Ok(Error::NoHayPropuesta))
    );
}

/// H-21: every function that asks for a signature, on a state where everything else is right,
/// fails if one of its signatures is missing and works with the right ones.
#[test]
fn every_function_requires_the_right_signature() {
    let m = mundo();
    let e = &m.env;
    let si = |funcion: &str, args: Vec<Val>, buenas: &[&Address]| {
        let llamar = |firmas: &[&Address]| {
            let invoke = MockAuthInvoke {
                contract: &m.c.address,
                fn_name: funcion,
                args: args.clone(),
                sub_invokes: &[],
            };
            let auths: std::vec::Vec<MockAuth> = firmas
                .iter()
                .map(|address| MockAuth {
                    address,
                    invoke: &invoke,
                })
                .collect();
            e.mock_auths(&auths);
            let r = e.try_invoke_contract::<Val, soroban_sdk::Error>(
                &m.c.address,
                &Symbol::new(e, funcion),
                args.clone(),
            );
            e.mock_all_auths();
            r.is_ok()
        };
        let otra = Address::generate(e);
        for falta in 0..buenas.len() {
            let mut firmas = buenas.to_vec();
            firmas[falta] = &otra;
            assert!(!llamar(&firmas), "{funcion} without signature {falta}");
        }
        assert!(llamar(buenas), "{funcion} with its signatures");
    };
    let nada = || Vec::new(e);
    let nombre = String::from_str(e, "Noche de museos");
    let tema = symbol_short!("escultura");
    let habilita = (m.sala.clone(), nombre, tema, AHORA, AHORA + SEMANA);
    si("habilitar", habilita.into_val(e), &[&m.admin]);
    let beto = Address::generate(e);
    m.u.registrar_llegada(&m.sala, &m.ana);
    m.u.registrar_llegada(&m.sala, &beto);
    si(
        "emitir",
        (m.sala.clone(), m.ana.clone()).into_val(e),
        &[&m.museo],
    );
    si(
        "recibir",
        (beto.clone(), m.sala.clone()).into_val(e),
        &[&beto],
    );
    si(
        "fijar_uri_base",
        (uri(e, "https://ejemplo.org/"),).into_val(e),
        &[&m.admin],
    );
    si("proponer_admin", (m.ana.clone(),).into_val(e), &[&m.admin]);
    si("cancelar_propuestas", nada(), &[&m.admin]);
    m.c.proponer_admin(&m.ana);
    ir_a(&m, AHORA + PLAZO);
    si("aplicar_admin", nada(), &[&m.admin, &m.ana]);
    let wasm: &[u8] = include_bytes!("../../umbral/testdata/umbral.wasm");
    let hash = e.deployer().upload_contract_wasm(wasm);
    si("proponer_actualizacion", (hash,).into_val(e), &[&m.ana]);
    ir_a(&m, AHORA + 2 * PLAZO);
    si("aplicar_actualizacion", nada(), &[&m.ana]);
}
