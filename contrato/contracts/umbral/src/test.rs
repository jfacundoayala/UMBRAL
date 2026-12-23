#![cfg(test)]

use super::*;
use soroban_sdk::{testutils::Address as _, token, Address, BytesN, Env};

const XLM: i128 = 10_000_000; // 1 unit with 7 decimals
const P_HUELLA: i128 = 5 * XLM;
const P_COMENTARIO: i128 = 2 * XLM;
const APOYO: i128 = 3 * XLM;
const PARTE_AUTOR: u32 = 3_000; // 30%
/// Whoever pays accepts any price (for the tests that do not look at that).
const MAX: i128 = i128::MAX;
/// Notice period of the tests: the minimum, 1 hour.
const PLAZO: u64 = 3_600;

struct Mundo {
    env: Env,
    c: UmbralClient<'static>,
    admin: Address,
    tesoro: Address,
    moneda: Address,
    tk: token::TokenClient<'static>,
    ana: Address,
    beto: Address,
    caro: Address,
}

fn nueva_moneda(env: &Env, cuentas: &[&Address]) -> Address {
    let emisor = Address::generate(env);
    let sac = env.register_stellar_asset_contract_v2(emisor);
    let admin = token::StellarAssetClient::new(env, &sac.address());
    for cuenta in cuentas {
        admin.mint(cuenta, &(1_000 * XLM));
    }
    sac.address()
}

fn mundo() -> Mundo {
    mundo_con(PARTE_AUTOR)
}

fn mundo_con(parte_autor: u32) -> Mundo {
    let env = Env::default();
    env.mock_all_auths();

    let admin = Address::generate(&env);
    let tesoro = Address::generate(&env);
    let ana = Address::generate(&env);
    let beto = Address::generate(&env);
    let caro = Address::generate(&env);

    let moneda = nueva_moneda(&env, &[&ana, &beto, &caro]);
    let id = env.register(Umbral, (admin.clone(), tesoro.clone(), parte_autor, PLAZO));
    let c = UmbralClient::new(&env, &id);
    c.fijar_precios(
        &moneda,
        &Precios {
            huella: P_HUELLA,
            comentario: P_COMENTARIO,
        },
    );
    let tk = token::TokenClient::new(&env, &moneda);
    Mundo {
        env,
        c,
        admin,
        tesoro,
        moneda,
        tk,
        ana,
        beto,
        caro,
    }
}

/// Advances the time (in seconds).
fn esperar(m: &Mundo, segundos: u64) {
    use soroban_sdk::testutils::Ledger as _;
    m.env.ledger().with_mut(|l| l.timestamp += segundos);
}

/// Changes the artist's share in two steps: proposes, waits for the period and applies.
fn cambiar_parte(m: &Mundo, bps: u32) {
    m.c.proponer_parte_autor(&bps);
    esperar(m, PLAZO);
    m.c.aplicar_parte_autor();
}

fn h(env: &Env, n: u8) -> BytesN<32> {
    BytesN::from_array(env, &[n; 32])
}

#[test]
fn dejar_huella_records_and_charges_for_the_museum() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);

    let huella = m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101)));
    assert_eq!(huella.autor, m.ana);
    assert_eq!(huella.digest, h(&m.env, 101));
    assert_eq!(huella.padre, None);
    assert!(huella.activa);

    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM - P_HUELLA);
    assert_eq!(m.tk.balance(&m.tesoro), P_HUELLA);
}

#[test]
fn comentar_splits_between_original_author_and_museum() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );

    let parte = P_COMENTARIO * 30 / 100;
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), parte);
    assert_eq!(m.tk.balance(&m.c.address), parte);
    assert_eq!(m.tk.balance(&m.tesoro), P_HUELLA + P_COMENTARIO - parte);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - P_COMENTARIO);

    let comentario = m.c.obtener(&m.c.id_de(&m.beto, &h(&m.env, 102)));
    assert_eq!(comentario.padre, Some(m.c.id_de(&m.ana, &h(&m.env, 101))));
    assert_eq!(
        m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))).respuestas,
        1
    );
}

#[test]
fn commenting_a_missing_stamp_fails() {
    let m = mundo();
    let r = m.c.try_comentar(
        &m.beto,
        &h(&m.env, 102),
        &h(&m.env, 9),
        &true,
        &m.moneda,
        &MAX,
    );
    assert_eq!(r, Err(Ok(Error::NoExiste)));
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM);
}

#[test]
fn commenting_a_withdrawn_stamp_fails() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.retirar(&m.ana, &m.c.id_de(&m.ana, &h(&m.env, 101)));
    let r = m.c.try_comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    assert_eq!(r, Err(Ok(Error::Retirada)));
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM);
}

#[test]
fn commenting_a_stamp_that_takes_no_replies_fails() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &false, &m.moneda, &MAX, &None);
    let r = m.c.try_comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    assert_eq!(r, Err(Ok(Error::NoAdmiteRespuestas)));
}

#[test]
fn repeating_an_id_fails_and_does_not_charge_twice() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    let r =
        m.c.try_dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    assert_eq!(r, Err(Ok(Error::YaExiste)));
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM - P_HUELLA);
}

#[test]
fn gift_is_voluntary_and_splits_like_a_stamp_outside_an_exhibition() {
    let m = mundo();
    let parte = m.c.parte_autor() as i128;
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.apoyar(
        &m.caro,
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &m.moneda,
        &APOYO,
    );

    assert_eq!(m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))).apoyos, 1);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), APOYO * parte / 10_000);
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM - APOYO);
    // Umbral keeps the rest of the support.
    assert_eq!(
        m.tk.balance(&m.tesoro),
        P_HUELLA + APOYO - APOYO * parte / 10_000
    );

    // It can be supported more than once.
    m.c.apoyar(
        &m.caro,
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &m.moneda,
        &XLM,
    );
    assert_eq!(m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))).apoyos, 2);
    assert_eq!(
        m.c.saldo(&m.ana, &m.moneda),
        APOYO * parte / 10_000 + XLM * parte / 10_000
    );
}

#[test]
fn zero_or_negative_gift_is_rejected() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    assert_eq!(
        m.c.try_apoyar(&m.caro, &m.c.id_de(&m.ana, &h(&m.env, 101)), &m.moneda, &0),
        Err(Ok(Error::MontoInvalido))
    );
    assert_eq!(
        m.c.try_apoyar(&m.caro, &m.c.id_de(&m.ana, &h(&m.env, 101)), &m.moneda, &-5),
        Err(Ok(Error::MontoInvalido))
    );
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM);
}

#[test]
fn no_gift_to_a_missing_stamp_or_in_a_token_not_accepted() {
    let m = mundo();
    assert_eq!(
        m.c.try_apoyar(&m.caro, &h(&m.env, 9), &m.moneda, &APOYO),
        Err(Ok(Error::NoExiste))
    );
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    let otra = nueva_moneda(&m.env, &[&m.caro]);
    assert_eq!(
        m.c.try_apoyar(&m.caro, &m.c.id_de(&m.ana, &h(&m.env, 101)), &otra, &APOYO),
        Err(Ok(Error::MonedaNoAceptada))
    );
}

#[test]
fn author_collects_what_they_earned() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    m.c.apoyar(
        &m.caro,
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &m.moneda,
        &APOYO,
    );

    let parte = m.c.parte_autor() as i128;
    let juntado = P_COMENTARIO * parte / 10_000 + APOYO * parte / 10_000;
    let antes = m.tk.balance(&m.ana);
    assert_eq!(m.c.cobrar(&m.ana, &m.moneda), juntado);
    assert_eq!(m.tk.balance(&m.ana), antes + juntado);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 0);
    assert_eq!(m.tk.balance(&m.c.address), 0);

    assert_eq!(
        m.c.try_cobrar(&m.ana, &m.moneda),
        Err(Ok(Error::NadaParaCobrar))
    );
}

#[test]
fn only_the_author_can_withdraw_their_stamp() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    assert_eq!(
        m.c.try_retirar(&m.beto, &m.c.id_de(&m.ana, &h(&m.env, 101))),
        Err(Ok(Error::NoEsElAutor))
    );
    assert!(m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))).activa);

    m.c.retirar(&m.ana, &m.c.id_de(&m.ana, &h(&m.env, 101)));
    assert!(!m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))).activa);
    // The record still exists and keeps its code.
    assert_eq!(
        m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))).digest,
        h(&m.env, 101)
    );
    // And it no longer accepts supports.
    assert_eq!(
        m.c.try_apoyar(
            &m.caro,
            &m.c.id_de(&m.ana, &h(&m.env, 101)),
            &m.moneda,
            &APOYO
        ),
        Err(Ok(Error::Retirada))
    );
}

#[test]
fn token_with_no_prices_is_not_accepted() {
    let m = mundo();
    let otra = nueva_moneda(&m.env, &[&m.ana]);
    let r =
        m.c.try_dejar_huella(&m.ana, &h(&m.env, 101), &true, &otra, &MAX, &None);
    assert_eq!(r, Err(Ok(Error::MonedaNoAceptada)));
}

#[test]
fn second_token_can_be_used_to_pay() {
    let m = mundo();
    let usdc = nueva_moneda(&m.env, &[&m.ana, &m.beto]);
    m.c.fijar_precios(
        &usdc,
        &Precios {
            huella: XLM,
            comentario: XLM / 2,
        },
    );
    let tk_usdc = token::TokenClient::new(&m.env, &usdc);

    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &usdc,
        &MAX,
    );

    // Ana's balance stays separate per currency.
    assert_eq!(m.c.saldo(&m.ana, &usdc), (XLM / 2) * 30 / 100);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 0);
    assert_eq!(tk_usdc.balance(&m.beto), 1_000 * XLM - XLM / 2);
}

#[test]
fn no_publishing_or_managing_without_a_signature() {
    let m = mundo();
    m.env.set_auths(&[]);
    assert!(m
        .c
        .try_dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None)
        .is_err());
    assert!(m
        .c
        .try_fijar_precios(
            &m.moneda,
            &Precios {
                huella: 0,
                comentario: 0
            }
        )
        .is_err());
    assert!(m
        .c
        .try_moderar(&m.c.id_de(&m.ana, &h(&m.env, 101)))
        .is_err());
}

#[test]
fn museum_can_moderate_a_stamp() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.moderar(&m.c.id_de(&m.ana, &h(&m.env, 101)));
    assert!(!m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))).activa);
}

#[test]
fn negative_price_is_rejected() {
    let m = mundo();
    let r = m.c.try_fijar_precios(
        &m.moneda,
        &Precios {
            huella: -1,
            comentario: 0,
        },
    );
    assert_eq!(r, Err(Ok(Error::PrecioInvalido)));
}

#[test]
fn signature_asked_for_is_the_payers() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    assert_eq!(m.env.auths()[0].0, m.ana);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    assert_eq!(m.env.auths()[0].0, m.beto);
    m.c.apoyar(
        &m.caro,
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &m.moneda,
        &APOYO,
    );
    assert_eq!(m.env.auths()[0].0, m.caro);
}

/// The museum loads its room's fund and signs the cap: the price of a mark today.
fn cargar_fondo(m: &Mundo, museo: &Address, sala: &BytesN<32>, monto: i128) {
    m.c.patrocinar(museo, sala, &m.moneda, &monto);
    let precio = m.c.precios(&m.moneda).comentario;
    m.c.fijar_tope_fondo(sala, &m.moneda, &precio);
}

fn sala_con_fondo(m: &Mundo, monto: i128) -> (Address, BytesN<32>) {
    let museo = Address::generate(&m.env);
    token::StellarAssetClient::new(&m.env, &m.moneda).mint(&museo, &(1_000 * XLM));
    let sala = m.c.abrir_sala(&museo, &h(&m.env, 200));
    if monto > 0 {
        cargar_fondo(m, &museo, &sala, monto);
    }
    (museo, sala)
}

/// A work by `artista` already hanging in the room, with no money moved. It is
/// written the way the contract stores it, like the works from before contrato-10
/// that a registered visitor opened without being an artist of a show.
fn obra_en_sala(m: &Mundo, artista: &Address, n: u8, sala: &BytesN<32>) -> BytesN<32> {
    let id = m.c.id_de(artista, &h(&m.env, n));
    m.env.as_contract(&m.c.address, || {
        Umbral::fijar_parte_obra(&m.env, &id);
        Umbral::guardar_nueva(
            &m.env,
            id.clone(),
            Nueva {
                autor: artista.clone(),
                artista: artista.clone(),
                digest: h(&m.env, n),
                padre: None,
                raiz: id.clone(),
                sala: Some(sala.clone()),
                presencial: false,
                admite_respuestas: true,
            },
        );
    });
    id
}

#[test]
fn room_sponsors_the_first_stamp_of_each_visitor() {
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 2 * P_COMENTARIO);
    assert_eq!(m.c.museo_de(&sala), museo);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 2 * P_COMENTARIO);
    let obra = obra_en_sala(&m, &museo, 100, &sala);

    // The museum invites the three visitors.
    m.c.registrar_llegada(&sala, &m.ana);
    assert_eq!(m.env.auths()[0].0, museo);
    m.c.registrar_llegada(&sala, &m.beto);
    m.c.registrar_llegada(&sala, &m.caro);
    assert!(m.c.invitada(&sala, &m.ana));
    assert_eq!(
        m.c.try_registrar_llegada(&sala, &m.ana),
        Err(Ok(Error::YaInvitada))
    );

    // Ana does not pay: the room's fund pays, with the usual split.
    m.c.comentar(&m.ana, &h(&m.env, 101), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM);
    assert_eq!(m.tk.balance(&m.tesoro), P_COMENTARIO * 70 / 100);
    assert_eq!(m.c.fondo(&sala, &m.moneda), P_COMENTARIO);
    assert!(!m.c.invitada(&sala, &m.ana));

    // Ana already used her invitation: she pays for the second mark.
    m.c.comentar(&m.ana, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM - P_COMENTARIO);
    assert_eq!(m.c.fondo(&sala, &m.moneda), P_COMENTARIO);

    // Beto uses what is left of the fund; Caro pays and keeps her invitation.
    m.c.comentar(&m.beto, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 0);
    m.c.comentar(&m.caro, &h(&m.env, 104), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM - P_COMENTARIO);
    assert!(m.c.invitada(&sala, &m.caro));
    custodia_cierra(&m, &[&museo], &[&sala]);
}

#[test]
fn reply_stays_in_the_room_of_the_original_stamp() {
    let m = mundo();
    let (_museo, sala) = sala_con_fondo(&m, P_HUELLA);
    obra_en_sala(&m, &m.ana, 101, &sala);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    assert_eq!(
        m.c.obtener(&m.c.id_de(&m.beto, &h(&m.env, 102))).sala,
        Some(sala)
    );
}

#[test]
fn missing_or_repeated_rooms_are_rejected() {
    let m = mundo();
    let fantasma = h(&m.env, 250);
    let r = m.c.try_dejar_huella(
        &m.ana,
        &h(&m.env, 101),
        &true,
        &m.moneda,
        &MAX,
        &Some(fantasma.clone()),
    );
    assert_eq!(r, Err(Ok(Error::SalaNoExiste)));
    assert_eq!(
        m.c.try_patrocinar(&m.ana, &fantasma, &m.moneda, &XLM),
        Err(Ok(Error::SalaNoExiste))
    );

    let (museo, sala) = sala_con_fondo(&m, 0);
    assert_eq!(
        m.c.try_abrir_sala(&museo, &h(&m.env, 200)),
        Err(Ok(Error::YaExiste))
    );
    assert_eq!(
        m.c.try_patrocinar(&museo, &sala, &m.moneda, &0),
        Err(Ok(Error::MontoInvalido))
    );
}

#[test]
fn original_artist_earns_along_the_whole_chain() {
    let m = mundo();
    // Ana opens the work, Beto continues it, Caro continues Beto.
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    m.c.comentar(
        &m.caro,
        &h(&m.env, 103),
        &m.c.id_de(&m.beto, &h(&m.env, 102)),
        &true,
        &m.moneda,
        &MAX,
    );

    let parte = P_COMENTARIO * 30 / 100;
    // Ana is paid the same on both continuations. Beto, who only replied, is not paid.
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 2 * parte);
    assert_eq!(m.c.saldo(&m.beto, &m.moneda), 0);
    assert_eq!(m.tk.balance(&m.c.address), 2 * parte);
    assert_eq!(
        m.c.obtener(&m.c.id_de(&m.caro, &h(&m.env, 103))).artista,
        m.ana
    );
    assert_eq!(
        m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))).artista,
        m.ana
    );
}

#[test]
fn moderating_a_stamp_does_not_block_collecting() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    m.c.moderar(&m.c.id_de(&m.ana, &h(&m.env, 101)));
    let parte = P_COMENTARIO * 30 / 100;
    assert_eq!(m.c.cobrar(&m.ana, &m.moneda), parte);
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM - P_HUELLA + parte);
}

#[test]
fn anyone_can_extend_the_life_of_a_stamp() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    let antes = m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101)));
    m.env.mock_auths(&[]);
    m.c.renovar(&m.c.id_de(&m.ana, &h(&m.env, 101)));
    assert_eq!(m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))), antes);
    assert_eq!(m.c.try_renovar(&h(&m.env, 9)), Err(Ok(Error::NoExiste)));
}

#[test]
fn changing_the_author_share_and_renewing_a_missing_stamp() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    cambiar_parte(&m, 5_000);
    assert_eq!(m.c.parte_autor(), 5_000);
    m.c.renovar(&m.c.id_de(&m.ana, &h(&m.env, 101)));
    assert_eq!(m.c.try_renovar(&h(&m.env, 99)), Err(Ok(Error::NoExiste)));
}

#[test]
fn changing_the_general_share_leaves_exhibited_works_alone() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    cambiar_parte(&m, 5_000);

    // The work already exhibited stays at 30%: on a continuation and on a support.
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    m.c.apoyar(&m.caro, &obra, &m.moneda, &APOYO);
    assert_eq!(m.c.parte_obra(&obra), 3_000);
    assert_eq!(
        m.c.saldo(&m.ana, &m.moneda),
        (P_COMENTARIO + APOYO) * 30 / 100
    );

    // A new work takes the new share.
    m.c.dejar_huella(&m.caro, &h(&m.env, 103), &true, &m.moneda, &MAX, &None);
    let nueva = m.c.id_de(&m.caro, &h(&m.env, 103));
    m.c.comentar(&m.beto, &h(&m.env, 104), &nueva, &true, &m.moneda, &MAX);
    assert_eq!(m.c.parte_obra(&nueva), 5_000);
    assert_eq!(m.c.saldo(&m.caro, &m.moneda), P_COMENTARIO / 2);
}

#[test]
fn work_with_no_saved_share_keeps_the_one_before_the_first_change() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    // Like a work exhibited with the previous version of the contract.
    m.env.as_contract(&m.c.address, || {
        m.env
            .storage()
            .persistent()
            .remove(&Clave::ParteObra(obra.clone()));
    });
    cambiar_parte(&m, 5_000);
    cambiar_parte(&m, 7_000);
    assert_eq!(m.c.parte_obra(&obra), 3_000);
}

#[test]
fn stamp_of_a_larger_amount_is_split_in_full() {
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    let monto = 10 * XLM;
    m.c.comentar_con_monto(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &monto);

    assert_eq!(m.c.saldo(&m.ana, &m.moneda), monto * 30 / 100);
    assert_eq!(m.tk.balance(&m.tesoro), P_HUELLA + monto * 70 / 100);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - monto);
    assert_eq!(
        m.c.try_comentar_con_monto(
            &m.caro,
            &h(&m.env, 103),
            &obra,
            &true,
            &m.moneda,
            &(P_COMENTARIO - 1)
        ),
        Err(Ok(Error::MontoInvalido))
    );
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM);
}

#[test]
fn on_a_larger_stamp_the_fund_covers_the_price_and_the_person_the_rest() {
    let m = mundo();
    let (_museo, sala) = sala_con_fondo(&m, 3 * P_HUELLA);
    let obra = obra_en_sala(&m, &m.ana, 101, &sala);
    m.c.registrar_llegada(&sala, &m.beto);
    let fondo = m.c.fondo(&sala, &m.moneda);
    let monto = P_COMENTARIO + 4 * XLM;
    m.c.comentar_con_monto(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &monto);

    assert_eq!(m.c.fondo(&sala, &m.moneda), fondo - P_COMENTARIO);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - 4 * XLM);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), monto * 30 / 100);
    assert!(m.c.obtener(&m.c.id_de(&m.beto, &h(&m.env, 102))).presencial);
}

#[test]
fn contract_events_have_the_expected_shape() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo();
    let yo = m.c.address.clone();

    m.c.proponer_parte_autor(&5_000);
    assert_eq!(
        m.env.events().all(),
        std::vec![CambioPropuesto {
            cambio: Cambio::ParteAutor(5_000),
            aplicable_desde: PLAZO,
            aplicable_hasta: PLAZO + VIGENCIA
        }
        .to_xdr(&m.env, &yo)]
    );
    esperar(&m, PLAZO);
    m.c.aplicar_parte_autor();
    assert_eq!(
        m.env.events().all(),
        std::vec![CambioAplicado {
            cambio: Cambio::ParteAutor(5_000)
        }
        .to_xdr(&m.env, &yo)]
    );

    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    // Only Umbral's events (the token's go separately): Ana's balance and the new mark.
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![
            SaldoAcreditado {
                beneficiario: m.ana.clone(),
                moneda: m.moneda.clone(),
                monto: P_COMENTARIO / 2
            }
            .to_xdr(&m.env, &yo),
            HuellaDejada {
                id: m.c.id_de(&m.beto, &h(&m.env, 102)),
                autor: m.beto.clone(),
                artista: m.ana.clone(),
                digest: h(&m.env, 102),
                padre: Some(m.c.id_de(&m.ana, &h(&m.env, 101))),
                sala: None
            }
            .to_xdr(&m.env, &yo),
        ]
    );
}

#[test]
fn renewing_extends_the_life_without_touching_the_data() {
    use soroban_sdk::testutils::{storage::Persistent as _, Ledger as _};
    let m = mundo();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    let antes = m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101)));
    let clave = Clave::Huella(m.c.id_de(&m.ana, &h(&m.env, 101)));
    let ttl = |m: &Mundo| {
        m.env.as_contract(&m.c.address, || {
            m.env.storage().persistent().get_ttl(&clave)
        })
    };
    let inicial = ttl(&m);
    // 60 days pass with no activity.
    m.env.ledger().with_mut(|l| l.sequence_number += 60 * DIA);
    assert!(ttl(&m) < inicial);
    m.c.renovar(&m.c.id_de(&m.ana, &h(&m.env, 101)));
    assert_eq!(ttl(&m), VIDA);
    assert_eq!(m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))), antes);
}

#[test]
fn fund_does_not_pay_without_the_museum_invitation() {
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 5 * P_COMENTARIO);
    let obra = obra_en_sala(&m, &museo, 100, &sala);
    // Caro was not invited: even if there is a fund, she pays for her mark.
    m.c.comentar(&m.caro, &h(&m.env, 101), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM - P_COMENTARIO);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 5 * P_COMENTARIO);
    // An arrival cannot be registered in a room that does not exist.
    assert_eq!(
        m.c.try_registrar_llegada(&h(&m.env, 250), &m.caro),
        Err(Ok(Error::SalaNoExiste))
    );
    // The invitation is spent when it is used.
    m.c.registrar_llegada(&sala, &m.beto);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    assert!(!m.c.invitada(&sala, &m.beto));
    m.c.comentar(&m.beto, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - P_COMENTARIO);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 4 * P_COMENTARIO);
}

#[test]
fn author_share_has_a_floor() {
    let m = mundo();
    assert_eq!(
        m.c.try_proponer_parte_autor(&2_999),
        Err(Ok(Error::PorcentajeInvalido))
    );
    assert_eq!(
        m.c.try_proponer_parte_autor(&10_001),
        Err(Ok(Error::PorcentajeInvalido))
    );
    assert_eq!(m.c.propuesta(&TipoCambio::ParteAutor), None);
    cambiar_parte(&m, 3_000);
    assert_eq!(m.c.parte_autor(), 3_000);
}

#[test]
fn id_depends_on_the_author_and_the_content() {
    let m = mundo();
    let d = h(&m.env, 101);
    assert_ne!(m.c.id_de(&m.ana, &d), m.c.id_de(&m.beto, &d));
    assert_ne!(m.c.id_de(&m.ana, &d), m.c.id_de(&m.ana, &h(&m.env, 102)));
    // Beto copies Ana's content: it is another mark, and it does not take hers.
    m.c.dejar_huella(&m.ana, &d, &true, &m.moneda, &MAX, &None);
    m.c.dejar_huella(&m.beto, &d, &true, &m.moneda, &MAX, &None);
    assert_eq!(m.c.obtener(&m.c.id_de(&m.ana, &d)).autor, m.ana);
    assert_eq!(m.c.obtener(&m.c.id_de(&m.beto, &d)).autor, m.beto);
}

// ---------- Tests added after the audits ----------

const USDC: i128 = 10_000_000; // 1 USDC with 7 decimals

/// A world with the SPEC numbers: 2 USDC for the mark, 1 USDC to continue, 80% for the artist.
fn mundo_spec() -> Mundo {
    let m = mundo_con(8_000);
    m.c.fijar_precios(
        &m.moneda,
        &Precios {
            huella: 2 * USDC,
            comentario: USDC,
        },
    );
    m
}

#[test]
fn spec_numbers_add_up() {
    let m = mundo_spec();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    let respuesta = m.c.id_de(&m.beto, &h(&m.env, 102));

    // Leave a mark: 2 USDC, all of it for Umbral.
    m.c.dejar_huella(
        &m.ana,
        &h(&m.env, 101),
        &true,
        &m.moneda,
        &(2 * USDC),
        &None,
    );
    assert_eq!(m.tk.balance(&m.tesoro), 2 * USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 0);

    // Continue the work: 1 USDC, 0.80 for the artist and 0.20 for Umbral.
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.tk.balance(&m.tesoro), 2 * USDC + USDC * 2 / 10);

    // Continue a reply: the same. 0.80 for the artist, nothing for whoever replied.
    m.c.comentar(
        &m.caro,
        &h(&m.env, 103),
        &respuesta,
        &true,
        &m.moneda,
        &USDC,
    );
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 2 * (USDC * 8 / 10));
    assert_eq!(m.c.saldo(&m.beto, &m.moneda), 0);
    assert_eq!(m.tk.balance(&m.tesoro), 2 * USDC + 2 * (USDC * 2 / 10));

    // Support Beto's reply with 1 USDC: 0.80 for the artist, 0.20 for Umbral.
    m.c.apoyar(&m.caro, &respuesta, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 3 * (USDC * 8 / 10));
    assert_eq!(m.c.saldo(&m.beto, &m.moneda), 0);

    // What the contract holds is exactly what it owes the artist.
    assert_eq!(m.tk.balance(&m.c.address), m.c.saldo(&m.ana, &m.moneda));
    // Ana withdraws everything and the contract is left at zero.
    let antes = m.tk.balance(&m.ana);
    let cobrado = m.c.cobrar(&m.ana, &m.moneda);
    assert_eq!(m.tk.balance(&m.ana), antes + cobrado);
    assert_eq!(m.tk.balance(&m.c.address), 0);
}

#[test]
fn action_fails_and_charges_nothing_if_the_price_went_up() {
    let m = mundo_spec();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    // Ana saw 2 USDC, but the price went to 3 before she signed.
    m.c.fijar_precios(
        &m.moneda,
        &Precios {
            huella: 3 * USDC,
            comentario: 2 * USDC,
        },
    );
    let r = m.c.try_dejar_huella(
        &m.ana,
        &h(&m.env, 101),
        &true,
        &m.moneda,
        &(2 * USDC),
        &None,
    );
    assert_eq!(r, Err(Ok(Error::PrecioSuperado)));
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM);
    assert_eq!(m.c.try_obtener(&obra), Err(Ok(Error::NoExiste)));

    m.c.dejar_huella(
        &m.ana,
        &h(&m.env, 101),
        &true,
        &m.moneda,
        &(3 * USDC),
        &None,
    );
    let r =
        m.c.try_comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(r, Err(Ok(Error::PrecioSuperado)));
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM);
}

#[test]
fn zero_price_is_rejected() {
    let m = mundo();
    for p in [
        Precios {
            huella: 0,
            comentario: XLM,
        },
        Precios {
            huella: XLM,
            comentario: 0,
        },
    ] {
        assert_eq!(
            m.c.try_fijar_precios(&m.moneda, &p),
            Err(Ok(Error::PrecioInvalido))
        );
    }
}

#[test]
fn stamp_is_not_saved_without_enough_money() {
    let m = mundo_spec();
    let pobre = Address::generate(&m.env);
    assert!(m
        .c
        .try_dejar_huella(&pobre, &h(&m.env, 101), &true, &m.moneda, &MAX, &None)
        .is_err());
    assert_eq!(
        m.c.try_obtener(&m.c.id_de(&pobre, &h(&m.env, 101))),
        Err(Ok(Error::NoExiste))
    );
    assert_eq!(m.tk.balance(&m.tesoro), 0);
}

#[test]
fn absurd_amount_gives_a_clear_error() {
    let m = mundo_spec();
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    let r = m.c.try_apoyar(
        &m.caro,
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &m.moneda,
        &i128::MAX,
    );
    assert_eq!(r, Err(Ok(Error::Desborde)));
}

#[test]
fn odd_amounts_neither_lose_nor_create_a_unit() {
    let m = mundo();
    cambiar_parte(&m, 5_000);
    m.c.fijar_precios(
        &m.moneda,
        &Precios {
            huella: 1,
            comentario: 3,
        },
    );
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    m.c.apoyar(&m.caro, &obra, &m.moneda, &1);
    // Of 3 units: 1 for the artist and 2 for Umbral. Of the support of 1: all of it for Umbral
    // (the rounding always stays on its side).
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 1);
    assert_eq!(m.tk.balance(&m.c.address), 1);
    assert_eq!(m.tk.balance(&m.tesoro), 1 + 2 + 1);
    let pagado = (1_000 * XLM - m.tk.balance(&m.ana))
        + (1_000 * XLM - m.tk.balance(&m.beto))
        + (1_000 * XLM - m.tk.balance(&m.caro));
    assert_eq!(pagado, m.tk.balance(&m.c.address) + m.tk.balance(&m.tesoro));
}

#[test]
fn recorded_balance_does_not_change_with_the_percentage() {
    let m = mundo_spec();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    cambiar_parte(&m, 3_000);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    m.c.comentar(&m.caro, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    // The work was already exhibited: it keeps its 80%.
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 16 / 10);
}

#[test]
fn nobody_collects_or_invites_with_the_signature_of_another() {
    use soroban_sdk::{
        testutils::{MockAuth, MockAuthInvoke},
        IntoVal,
    };
    let m = mundo_spec();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    let (_museo, sala) = sala_con_fondo(&m, 2 * USDC);

    // Beto signs a request to withdraw Ana's balance: it is not valid.
    let r =
        m.c.mock_auths(&[MockAuth {
            address: &m.beto,
            invoke: &MockAuthInvoke {
                contract: &m.c.address,
                fn_name: "cobrar",
                args: (m.ana.clone(), m.moneda.clone()).into_val(&m.env),
                sub_invokes: &[],
            },
        }])
        .try_cobrar(&m.ana, &m.moneda);
    assert!(r.is_err());
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);

    // Beto signs an invitation in the museum's room: it is not valid.
    let r =
        m.c.mock_auths(&[MockAuth {
            address: &m.beto,
            invoke: &MockAuthInvoke {
                contract: &m.c.address,
                fn_name: "registrar_llegada",
                args: (sala.clone(), m.beto.clone()).into_val(&m.env),
                sub_invokes: &[],
            },
        }])
        .try_registrar_llegada(&sala, &m.beto);
    assert!(r.is_err());
    assert!(!m.c.invitada(&sala, &m.beto));
}

#[test]
fn events_tell_moderation_from_withdrawal_and_show_fund_use() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo_spec();
    let yo = m.c.address.clone();
    let a = m.c.id_de(&m.ana, &h(&m.env, 101));
    let b = m.c.id_de(&m.beto, &h(&m.env, 102));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.dejar_huella(&m.beto, &h(&m.env, 102), &true, &m.moneda, &MAX, &None);

    m.c.retirar(&m.ana, &a);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![HuellaRetirada {
            id: a,
            por_moderacion: false
        }
        .to_xdr(&m.env, &yo)]
    );
    m.c.moderar(&b);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![HuellaRetirada {
            id: b,
            por_moderacion: true
        }
        .to_xdr(&m.env, &yo)]
    );

    let (_museo, sala) = sala_con_fondo(&m, 4 * USDC);
    let obra = obra_en_sala(&m, &m.ana, 104, &sala);
    m.c.registrar_llegada(&sala, &m.caro);
    m.c.comentar(&m.caro, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![
            FondoUsado {
                sala: sala.clone(),
                cuenta: m.caro.clone(),
                moneda: m.moneda.clone(),
                monto: USDC
            }
            .to_xdr(&m.env, &yo),
            SaldoAcreditado {
                beneficiario: m.ana.clone(),
                moneda: m.moneda.clone(),
                monto: USDC * 8 / 10
            }
            .to_xdr(&m.env, &yo),
            HuellaDejada {
                id: m.c.id_de(&m.caro, &h(&m.env, 103)),
                autor: m.caro.clone(),
                artista: m.ana.clone(),
                digest: h(&m.env, 103),
                padre: Some(obra.clone()),
                sala: Some(sala.clone()),
            }
            .to_xdr(&m.env, &yo),
        ]
    );
}

#[test]
fn collecting_and_gifting_also_extend_the_contract_life() {
    use soroban_sdk::testutils::{storage::Instance as _, Ledger as _};
    let m = mundo_spec();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    let ttl = |m: &Mundo| {
        m.env
            .as_contract(&m.c.address, || m.env.storage().instance().get_ttl())
    };
    m.env.ledger().with_mut(|l| l.sequence_number += 30 * DIA);
    assert!(ttl(&m) < VIDA);
    m.c.apoyar(&m.caro, &obra, &m.moneda, &USDC);
    assert_eq!(ttl(&m), VIDA);
    m.env.ledger().with_mut(|l| l.sequence_number += 30 * DIA);
    m.c.cobrar(&m.ana, &m.moneda);
    assert_eq!(ttl(&m), VIDA);
}

/// The app calculates the identifier in the browser before paying. This value
/// comes from that same account built with the JavaScript SDK: they have to match.
#[test]
fn id_matches_the_one_the_app_computes() {
    let m = mundo();
    let cuenta = Address::from_str(
        &m.env,
        "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
    );
    let esperado: [u8; 32] = [
        0x56, 0xbf, 0xc9, 0xf0, 0x59, 0x5c, 0x71, 0xa8, 0xd5, 0xf1, 0x3a, 0xef, 0x5f, 0x55, 0x4c,
        0x12, 0x5e, 0x30, 0xde, 0x0a, 0x9b, 0xe1, 0xe1, 0x06, 0x98, 0xbf, 0xe7, 0x30, 0xd6, 0xdb,
        0x6d, 0xfd,
    ];
    assert_eq!(
        m.c.id_de(&cuenta, &h(&m.env, 7)),
        BytesN::from_array(&m.env, &esperado)
    );
}

// ---------- A room's show with dates ----------

const DIA_S: u64 = 86_400;

/// A room with one of Ana's works in it, with the SPEC numbers.
fn sala_con_obra() -> (Mundo, Address, BytesN<32>, BytesN<32>) {
    let m = mundo_spec();
    let (museo, sala) = sala_con_fondo(&m, 0);
    let obra = obra_en_sala(&m, &m.ana, 101, &sala);
    (m, museo, sala, obra)
}

#[test]
fn during_the_exhibition_a_reply_splits_50_20_30() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    assert_eq!(
        m.c.muestra(&sala),
        Some(Muestra {
            numero: 1,
            desde: 1_000,
            hasta: 1_000 + 7 * DIA_S,
            parte_sala_bps: 2_000
        })
    );

    let tesoro_antes = m.tk.balance(&m.tesoro);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 5 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), USDC * 2 / 10);
    assert_eq!(m.tk.balance(&m.tesoro) - tesoro_antes, USDC * 3 / 10);
    // What the contract holds is exactly what the artist and the room are owed.
    assert_eq!(m.tk.balance(&m.c.address), USDC * 7 / 10);

    // The room withdraws its share the same way any artist does.
    let antes = m.tk.balance(&museo);
    assert_eq!(m.c.cobrar(&museo, &m.moneda), USDC * 2 / 10);
    assert_eq!(m.tk.balance(&museo) - antes, USDC * 2 / 10);
}

#[test]
fn before_and_after_the_exhibition_the_split_is_the_usual_one() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &(1_000 + DIA_S), &(1_000 + 2 * DIA_S), &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(
        &m.ana,
        &sala,
        &1,
        &(1_000 + DIA_S),
        &(1_000 + 2 * DIA_S),
        &2_000,
    );

    // It has not started yet.
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);

    // It has already ended.
    m.env.ledger().with_mut(|l| l.timestamp = 1_000 + 3 * DIA_S);
    m.c.comentar(&m.caro, &h(&m.env, 103), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 2 * (USDC * 8 / 10));
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);
}

#[test]
fn exhibition_does_not_change_outside_works_or_gifts() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &2_000);

    // A work that does not belong to the room: 80 and 20, as usual.
    m.c.dejar_huella(&m.caro, &h(&m.env, 110), &true, &m.moneda, &MAX, &None);
    let afuera = m.c.id_de(&m.caro, &h(&m.env, 110));
    m.c.comentar(&m.beto, &h(&m.env, 111), &afuera, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.caro, &m.moneda), USDC * 8 / 10);

    // A support for a work from the room is still 80 for the artist.
    m.c.apoyar(&m.beto, &obra, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);
}

#[test]
fn in_an_exhibition_umbral_keeps_30_whatever_the_author_share() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &4_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &4_000);
    let tesoro_antes = m.tk.balance(&m.tesoro);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    // With the room at its cap (40%), the artist lands exactly on the floor (30%).
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 3 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), USDC * 4 / 10);
    assert_eq!(m.tk.balance(&m.tesoro) - tesoro_antes, USDC * 3 / 10);
}

#[test]
fn with_no_exhibition_the_artist_keeps_80_and_umbral_20() {
    let m = mundo_con(8_000);
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    let tesoro_antes = m.tk.balance(&m.tesoro);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), P_COMENTARIO * 80 / 100);
    assert_eq!(
        m.tk.balance(&m.tesoro) - tesoro_antes,
        P_COMENTARIO * 20 / 100
    );
}

#[test]
fn exhibition_with_bad_or_overlapping_dates_is_rejected() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, _museo, sala, _obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 10 * DIA_S);
    let ahora = 10 * DIA_S;
    let mal = Err(Ok(Error::MuestraInvalida));
    // It ends before it starts, it has already passed, or it lasts more than 180 days.
    assert_eq!(
        m.c.try_abrir_muestra(&sala, &(ahora + 5), &(ahora + 5), &2_000),
        mal
    );
    assert_eq!(
        m.c.try_abrir_muestra(&sala, &DIA_S, &(2 * DIA_S), &2_000),
        mal
    );
    assert_eq!(
        m.c.try_abrir_muestra(&sala, &ahora, &(ahora + 181 * DIA_S), &2_000),
        mal
    );
    // It starts more than one day before today, or more than a year later.
    assert_eq!(
        m.c.try_abrir_muestra(&sala, &(ahora - 2 * DIA_S), &(ahora + DIA_S), &2_000),
        mal
    );
    assert_eq!(
        m.c.try_abrir_muestra(
            &sala,
            &(ahora + 366 * DIA_S),
            &(ahora + 367 * DIA_S),
            &2_000
        ),
        mal
    );
    // A room that does not exist.
    assert_eq!(
        m.c.try_abrir_muestra(&h(&m.env, 250), &ahora, &(ahora + DIA_S), &2_000),
        Err(Ok(Error::SalaNoExiste))
    );

    m.c.abrir_muestra(&sala, &ahora, &(ahora + DIA_S), &2_000);
    // While it lasts, another one cannot be opened.
    assert_eq!(
        m.c.try_abrir_muestra(&sala, &(ahora + 10), &(ahora + 2 * DIA_S), &2_000),
        mal
    );
    // Once it has ended, it can.
    m.env.ledger().with_mut(|l| l.timestamp = ahora + 2 * DIA_S);
    m.c.abrir_muestra(&sala, &(ahora + 2 * DIA_S), &(ahora + 3 * DIA_S), &2_000);
}

#[test]
fn only_umbral_opens_an_exhibition() {
    use soroban_sdk::{
        testutils::{Ledger as _, MockAuth, MockAuthInvoke},
        IntoVal,
    };
    let (m, museo, sala, _obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    let args = (sala.clone(), 1_000u64, 1_000 + DIA_S, 2_000u32);
    // The room's museum or a third party signs the request: that is not enough.
    for quien in [&museo, &m.beto] {
        let r =
            m.c.mock_auths(&[MockAuth {
                address: quien,
                invoke: &MockAuthInvoke {
                    contract: &m.c.address,
                    fn_name: "abrir_muestra",
                    args: args.clone().into_val(&m.env),
                    sub_invokes: &[],
                },
            }])
            .try_abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000);
        assert!(r.is_err());
    }
    // With no signature at all, it is not enough either.
    m.env.set_auths(&[]);
    assert!(m
        .c
        .try_abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000)
        .is_err());
    assert_eq!(m.c.muestra(&sala), None);
    // With the admin's signature, it is.
    let r =
        m.c.mock_auths(&[MockAuth {
            address: &m.admin,
            invoke: &MockAuthInvoke {
                contract: &m.c.address,
                fn_name: "abrir_muestra",
                args: args.into_val(&m.env),
                sub_invokes: &[],
            },
        }])
        .try_abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000);
    assert!(r.is_ok());
}

#[test]
fn room_share_is_chosen_per_exhibition_with_a_cap_of_40() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    // More than 40% is rejected.
    assert_eq!(
        m.c.try_abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &4_001),
        Err(Ok(Error::PorcentajeInvalido))
    );
    // A museum with a large share: 40% room, 30% artist, 30% Umbral.
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &4_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &4_000);
    let tesoro_antes = m.tk.balance(&m.tesoro);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 3 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), USDC * 4 / 10);
    assert_eq!(m.tk.balance(&m.tesoro) - tesoro_antes, USDC * 3 / 10);
}

#[test]
fn exhibition_with_the_room_at_0_is_like_having_none() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &0);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &0);
    let tesoro_antes = m.tk.balance(&m.tesoro);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    // The artist receives their usual share (80%) and Umbral 20%, not 30%.
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);
    assert_eq!(m.tk.balance(&m.tesoro) - tesoro_antes, USDC * 2 / 10);
}

#[test]
fn without_the_artist_signature_the_exhibition_does_not_change_their_split() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &4_000);
    assert!(!m.c.acepto_muestra(&sala, &m.ana));

    // Ana did not accept: she receives her 80% and the room receives nothing.
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);

    // Another artist accepting changes nothing for Ana.
    m.c.aprobar_artista(&sala, &m.caro);
    m.c.aceptar_muestra(&m.caro, &sala, &1, &1_000, &(1_000 + DIA_S), &4_000);
    m.c.comentar(&m.beto, &h(&m.env, 103), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 2 * (USDC * 8 / 10));
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);

    // When Ana accepts, it applies from then on.
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &4_000);
    assert!(m.c.acepto_muestra(&sala, &m.ana));
    m.c.comentar(&m.beto, &h(&m.env, 104), &obra, &true, &m.moneda, &USDC);
    assert_eq!(
        m.c.saldo(&m.ana, &m.moneda),
        2 * (USDC * 8 / 10) + USDC * 3 / 10
    );
    assert_eq!(m.c.saldo(&museo, &m.moneda), USDC * 4 / 10);
}

#[test]
fn artist_accepts_only_the_percentage_they_saw_and_only_that_exhibition() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    // There is no show yet.
    assert_eq!(
        m.c.try_aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &2_000),
        Err(Ok(Error::MuestraInvalida))
    );
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000);
    // She saw 10% and the show says 20%: it is not valid.
    assert_eq!(
        m.c.try_aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &1_000),
        Err(Ok(Error::PorcentajeInvalido))
    );
    // She saw other dates: that is not valid either.
    assert_eq!(
        m.c.try_aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + 7 * DIA_S), &2_000),
        Err(Ok(Error::MuestraInvalida))
    );
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &2_000);

    // That show ends and the room opens another one at 40%: the old agreement does not apply.
    m.env.ledger().with_mut(|l| l.timestamp = 1_000 + 2 * DIA_S);
    assert_eq!(
        m.c.try_aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &2_000),
        Err(Ok(Error::MuestraInvalida))
    );
    m.c.abrir_muestra(&sala, &(1_000 + 2 * DIA_S), &(1_000 + 3 * DIA_S), &4_000);
    assert!(!m.c.acepto_muestra(&sala, &m.ana));
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);
}

#[test]
fn nobody_accepts_an_exhibition_for_the_artist() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, _museo, sala, _obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &4_000);
    m.env.set_auths(&[]);
    assert!(m
        .c
        .try_aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &4_000)
        .is_err());
    assert!(!m.c.acepto_muestra(&sala, &m.ana));
}

#[test]
fn new_exhibition_with_the_same_start_date_needs_another_signature() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + 100), &0);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + 100), &0);
    m.env.ledger().with_mut(|l| l.timestamp = 1_000 + 200);
    // Same start date, a different percentage: the old agreement does not apply.
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &4_000);
    assert!(!m.c.acepto_muestra(&sala, &m.ana));
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);
}

#[test]
fn museum_withdraws_what_was_not_used_from_the_fund() {
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 3 * P_HUELLA);
    let antes = m.tk.balance(&museo);
    m.c.retirar_fondo(&sala, &m.moneda, &P_HUELLA);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 2 * P_HUELLA);
    assert_eq!(m.tk.balance(&museo) - antes, P_HUELLA);
    assert_eq!(
        m.c.try_retirar_fondo(&sala, &m.moneda, &(3 * P_HUELLA)),
        Err(Ok(Error::FondoInsuficiente))
    );
    assert_eq!(
        m.c.try_retirar_fondo(&sala, &m.moneda, &0),
        Err(Ok(Error::MontoInvalido))
    );
    m.c.retirar_fondo(&sala, &m.moneda, &(2 * P_HUELLA));
    assert_eq!(m.c.fondo(&sala, &m.moneda), 0);
    assert_eq!(m.tk.balance(&m.c.address), 0);
}

#[test]
fn only_the_museum_withdraws_its_room_fund() {
    let m = mundo();
    let (_museo, sala) = sala_con_fondo(&m, P_HUELLA);
    m.env.set_auths(&[]);
    assert!(m.c.try_retirar_fondo(&sala, &m.moneda, &P_HUELLA).is_err());
    assert_eq!(m.c.fondo(&sala, &m.moneda), P_HUELLA);
}

#[test]
fn only_the_admin_upgrades_the_contract() {
    use soroban_sdk::{
        testutils::{MockAuth, MockAuthInvoke},
        IntoVal,
    };
    let m = mundo();
    let (museo, _sala) = sala_con_fondo(&m, 0);
    m.c.proponer_actualizacion(&h(&m.env, 7));
    esperar(&m, PLAZO);
    // A museum or a third party who signs cannot propose, apply or cancel.
    for quien in [&museo, &m.beto] {
        let r =
            m.c.mock_auths(&[MockAuth {
                address: quien,
                invoke: &MockAuthInvoke {
                    contract: &m.c.address,
                    fn_name: "proponer_actualizacion",
                    args: (h(&m.env, 8),).into_val(&m.env),
                    sub_invokes: &[],
                },
            }])
            .try_proponer_actualizacion(&h(&m.env, 8));
        assert!(r.is_err());
        let r =
            m.c.mock_auths(&[MockAuth {
                address: quien,
                invoke: &MockAuthInvoke {
                    contract: &m.c.address,
                    fn_name: "aplicar_actualizacion",
                    args: ().into_val(&m.env),
                    sub_invokes: &[],
                },
            }])
            .try_aplicar_actualizacion();
        assert!(r.is_err());
        let r =
            m.c.mock_auths(&[MockAuth {
                address: quien,
                invoke: &MockAuthInvoke {
                    contract: &m.c.address,
                    fn_name: "cancelar_propuesta",
                    args: (TipoCambio::Codigo,).into_val(&m.env),
                    sub_invokes: &[],
                },
            }])
            .try_cancelar_propuesta(&TipoCambio::Codigo);
        assert!(r.is_err());
    }
    m.env.set_auths(&[]);
    assert!(m.c.try_proponer_actualizacion(&h(&m.env, 8)).is_err());
    assert!(m.c.try_aplicar_actualizacion().is_err());
    assert!(m.c.try_cancelar_propuesta(&TipoCambio::Codigo).is_err());
    assert_eq!(
        m.c.propuesta(&TipoCambio::Codigo),
        Some(Propuesta {
            cambio: Cambio::Codigo(h(&m.env, 7)),
            aplicable_desde: PLAZO,
            aplicable_hasta: PLAZO + VIGENCIA
        })
    );
}

// ---------- Version 3: sensitive changes in two steps ----------

#[test]
fn constructor_emits_its_event_and_saves_the_notice_period() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let env = Env::default();
    let admin = Address::generate(&env);
    let tesoro = Address::generate(&env);
    let id = env.register(
        Umbral,
        (admin.clone(), tesoro.clone(), 8_000u32, 72 * 3_600u64),
    );
    assert_eq!(
        env.events().all().filter_by_contract(&id),
        std::vec![Creado {
            admin: admin.clone(),
            tesoro: tesoro.clone(),
            parte_autor_bps: 8_000,
            plazo_aviso: 72 * 3_600
        }
        .to_xdr(&env, &id)]
    );
    let c = UmbralClient::new(&env, &id);
    assert_eq!(c.plazo_aviso(), 72 * 3_600);
    assert_eq!(c.administrador(), admin);
    assert_eq!(c.tesoro(), tesoro);
    assert_eq!(c.parte_autor(), 8_000);
}

#[test]
#[should_panic(expected = "Error(Contract, #17)")]
fn notice_period_under_one_hour_is_rejected() {
    let env = Env::default();
    let admin = Address::generate(&env);
    env.register(Umbral, (admin.clone(), admin, 8_000u32, 3_599u64));
}

#[test]
fn on_testnet_the_notice_period_can_be_zero() {
    use soroban_sdk::testutils::Ledger as _;
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().with_mut(|l| {
        l.network_id = [
            0xce, 0xe0, 0x30, 0x2d, 0x59, 0x84, 0x4d, 0x32, 0xbd, 0xca, 0x91, 0x5c, 0x82, 0x03,
            0xdd, 0x44, 0xb3, 0x3f, 0xbb, 0x7e, 0xdc, 0x19, 0x05, 0x1e, 0xa3, 0x7a, 0xbe, 0xdf,
            0x28, 0xec, 0xd4, 0x72,
        ];
    });
    let admin = Address::generate(&env);
    let id = env.register(Umbral, (admin.clone(), admin, 8_000u32, 0u64));
    let c = UmbralClient::new(&env, &id);
    c.proponer_parte_autor(&5_000);
    c.aplicar_parte_autor();
}

#[test]
#[should_panic(expected = "Error(Contract, #17)")]
fn notice_period_over_90_days_is_rejected() {
    let env = Env::default();
    let admin = Address::generate(&env);
    env.register(Umbral, (admin.clone(), admin, 8_000u32, 91 * 86_400u64));
}

#[test]
fn author_share_does_not_change_before_the_notice_period() {
    let m = mundo_spec();
    assert_eq!(
        m.c.try_aplicar_parte_autor(),
        Err(Ok(Error::NoHayPropuesta))
    );
    assert_eq!(m.c.proponer_parte_autor(&5_000), PLAZO);
    assert_eq!(
        m.c.try_aplicar_parte_autor(),
        Err(Ok(Error::PlazoNoCumplido))
    );
    esperar(&m, PLAZO - 1);
    assert_eq!(
        m.c.try_aplicar_parte_autor(),
        Err(Ok(Error::PlazoNoCumplido))
    );
    assert_eq!(m.c.parte_autor(), 8_000);

    // Meanwhile payments continue with the old share.
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);

    esperar(&m, 1);
    m.c.aplicar_parte_autor();
    assert_eq!(m.c.parte_autor(), 5_000);
    assert_eq!(m.c.propuesta(&TipoCambio::ParteAutor), None);
    // It was already used: it cannot be applied twice.
    assert_eq!(
        m.c.try_aplicar_parte_autor(),
        Err(Ok(Error::NoHayPropuesta))
    );
}

#[test]
fn proposing_again_restarts_the_notice_period() {
    let m = mundo_spec();
    m.c.proponer_parte_autor(&5_000);
    esperar(&m, PLAZO - 10);
    m.c.proponer_parte_autor(&6_000);
    esperar(&m, 10);
    assert_eq!(
        m.c.try_aplicar_parte_autor(),
        Err(Ok(Error::PlazoNoCumplido))
    );
    esperar(&m, PLAZO);
    m.c.aplicar_parte_autor();
    assert_eq!(m.c.parte_autor(), 6_000);
}

#[test]
fn cancelled_proposal_cannot_be_applied() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo_spec();
    let yo = m.c.address.clone();
    let nuevo = Address::generate(&m.env);
    m.c.proponer_tesoro(&nuevo);
    m.c.cancelar_propuesta(&TipoCambio::Tesoro);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![PropuestaCancelada {
            cambio: Cambio::Tesoro(nuevo.clone())
        }
        .to_xdr(&m.env, &yo)]
    );
    assert_eq!(m.c.propuesta(&TipoCambio::Tesoro), None);
    esperar(&m, PLAZO);
    assert_eq!(m.c.try_aplicar_tesoro(), Err(Ok(Error::NoHayPropuesta)));
    assert_eq!(m.c.tesoro(), m.tesoro);
    assert_eq!(
        m.c.try_cancelar_propuesta(&TipoCambio::Tesoro),
        Err(Ok(Error::NoHayPropuesta))
    );

    // Cancelling one does not touch those of another type.
    m.c.proponer_parte_autor(&5_000);
    m.c.proponer_actualizacion(&h(&m.env, 7));
    m.c.cancelar_propuesta(&TipoCambio::Codigo);
    assert!(m.c.propuesta(&TipoCambio::ParteAutor).is_some());
    esperar(&m, PLAZO);
    assert_eq!(
        m.c.try_aplicar_actualizacion(),
        Err(Ok(Error::NoHayPropuesta))
    );
    m.c.aplicar_parte_autor();
    assert_eq!(m.c.parte_autor(), 5_000);
}

#[test]
fn new_treasury_gets_the_payments_only_after_the_notice_period() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo_spec();
    let yo = m.c.address.clone();
    let nuevo = Address::generate(&m.env);
    m.c.proponer_tesoro(&nuevo);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![CambioPropuesto {
            cambio: Cambio::Tesoro(nuevo.clone()),
            aplicable_desde: PLAZO,
            aplicable_hasta: PLAZO + VIGENCIA
        }
        .to_xdr(&m.env, &yo)]
    );
    assert_eq!(m.c.try_aplicar_tesoro(), Err(Ok(Error::PlazoNoCumplido)));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    assert_eq!(m.tk.balance(&m.tesoro), 2 * USDC);

    esperar(&m, PLAZO);
    m.c.aplicar_tesoro();
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![CambioAplicado {
            cambio: Cambio::Tesoro(nuevo.clone())
        }
        .to_xdr(&m.env, &yo)]
    );
    assert_eq!(m.c.tesoro(), nuevo);
    m.c.dejar_huella(&m.ana, &h(&m.env, 102), &true, &m.moneda, &MAX, &None);
    assert_eq!(m.tk.balance(&nuevo), 2 * USDC);
    assert_eq!(m.tk.balance(&m.tesoro), 2 * USDC);
}

#[test]
fn new_admin_signs_when_applying_and_the_old_one_loses_control() {
    use soroban_sdk::{
        testutils::{MockAuth, MockAuthInvoke},
        IntoVal,
    };
    let m = mundo_spec();
    let nuevo = Address::generate(&m.env);
    m.c.proponer_admin(&nuevo);
    assert_eq!(m.env.auths()[0].0, m.admin);
    assert_eq!(m.c.try_aplicar_admin(), Err(Ok(Error::PlazoNoCumplido)));
    esperar(&m, PLAZO);

    // The old admin alone cannot apply it: the new one has to sign.
    let r =
        m.c.mock_auths(&[MockAuth {
            address: &m.admin,
            invoke: &MockAuthInvoke {
                contract: &m.c.address,
                fn_name: "aplicar_admin",
                args: ().into_val(&m.env),
                sub_invokes: &[],
            },
        }])
        .try_aplicar_admin();
    assert!(r.is_err());
    assert_eq!(m.c.administrador(), m.admin);

    m.c.aplicar_admin();
    assert_eq!(m.env.auths()[0].0, nuevo);
    assert_eq!(m.c.administrador(), nuevo);

    // The new one administers it now.
    m.c.quitar_moneda(&m.moneda);
    assert_eq!(m.env.auths()[0].0, nuevo);
    let precios = Precios {
        huella: USDC,
        comentario: USDC,
    };
    let r =
        m.c.mock_auths(&[MockAuth {
            address: &m.admin,
            invoke: &MockAuthInvoke {
                contract: &m.c.address,
                fn_name: "fijar_precios",
                args: (m.moneda.clone(), precios.clone()).into_val(&m.env),
                sub_invokes: &[],
            },
        }])
        .try_fijar_precios(&m.moneda, &precios);
    assert!(r.is_err());
}

#[test]
fn upgrade_is_not_applied_before_the_notice_period() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo();
    let yo = m.c.address.clone();
    assert_eq!(
        m.c.try_aplicar_actualizacion(),
        Err(Ok(Error::NoHayPropuesta))
    );
    m.c.proponer_actualizacion(&h(&m.env, 7));
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![CambioPropuesto {
            cambio: Cambio::Codigo(h(&m.env, 7)),
            aplicable_desde: PLAZO,
            aplicable_hasta: PLAZO + VIGENCIA
        }
        .to_xdr(&m.env, &yo)]
    );
    assert_eq!(
        m.c.try_aplicar_actualizacion(),
        Err(Ok(Error::PlazoNoCumplido))
    );
    esperar(&m, PLAZO);
    // Once the period has passed, the contract no longer stops it: it fails only because that
    // code is not uploaded to the testnet.
    let r = m.c.try_aplicar_actualizacion();
    assert!(r.is_err());
    assert_ne!(r, Err(Ok(Error::PlazoNoCumplido)));
    assert_ne!(r, Err(Ok(Error::NoHayPropuesta)));
}

#[test]
fn nothing_is_proposed_or_cancelled_without_the_admin_signature() {
    let m = mundo();
    m.c.proponer_parte_autor(&5_000);
    m.env.set_auths(&[]);
    assert!(m.c.try_proponer_parte_autor(&6_000).is_err());
    assert!(m.c.try_proponer_admin(&m.ana).is_err());
    assert!(m.c.try_proponer_tesoro(&m.ana).is_err());
    assert!(m.c.try_cancelar_propuesta(&TipoCambio::ParteAutor).is_err());
    assert!(m.c.try_quitar_moneda(&m.moneda).is_err());
    assert!(m.c.propuesta(&TipoCambio::ParteAutor).is_some());
}

// ---------- Version 3: root work ----------

#[test]
fn every_stamp_keeps_its_root_work() {
    let m = mundo_spec();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    let r1 = m.c.id_de(&m.beto, &h(&m.env, 102));
    let r2 = m.c.id_de(&m.caro, &h(&m.env, 103));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    m.c.comentar(&m.caro, &h(&m.env, 103), &r1, &true, &m.moneda, &MAX);
    assert_eq!(m.c.obtener(&obra).raiz, obra);
    assert_eq!(m.c.obtener(&r1).raiz, obra);
    assert_eq!(m.c.obtener(&r2).raiz, obra);
}

#[test]
fn moderating_the_root_work_stops_replies_and_gifts_along_the_chain() {
    let m = mundo_spec();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    let r1 = m.c.id_de(&m.beto, &h(&m.env, 102));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    let saldo = m.c.saldo(&m.ana, &m.moneda);

    m.c.moderar(&obra);
    // Beto's reply is still active, but its root work is not.
    assert!(m.c.obtener(&r1).activa);
    let beto_antes = m.tk.balance(&m.beto);
    let caro_antes = m.tk.balance(&m.caro);
    assert_eq!(
        m.c.try_comentar(&m.caro, &h(&m.env, 103), &r1, &true, &m.moneda, &MAX),
        Err(Ok(Error::Retirada))
    );
    assert_eq!(
        m.c.try_apoyar(&m.caro, &r1, &m.moneda, &USDC),
        Err(Ok(Error::Retirada))
    );
    assert_eq!(
        m.c.try_apoyar(&m.beto, &obra, &m.moneda, &USDC),
        Err(Ok(Error::Retirada))
    );
    assert_eq!(m.tk.balance(&m.beto), beto_antes);
    assert_eq!(m.tk.balance(&m.caro), caro_antes);
    // What the artist already had recorded does not change.
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), saldo);
}

#[test]
fn withdrawing_the_root_work_also_stops_the_chain() {
    let m = mundo_spec();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    let r1 = m.c.id_de(&m.beto, &h(&m.env, 102));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    m.c.retirar(&m.ana, &obra);
    assert_eq!(
        m.c.try_comentar(&m.caro, &h(&m.env, 103), &r1, &true, &m.moneda, &MAX),
        Err(Ok(Error::Retirada))
    );
    assert_eq!(
        m.c.try_apoyar(&m.caro, &r1, &m.moneda, &USDC),
        Err(Ok(Error::Retirada))
    );
}

#[test]
fn moderating_a_reply_does_not_stop_the_rest_of_the_work() {
    let m = mundo_spec();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    let r1 = m.c.id_de(&m.beto, &h(&m.env, 102));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    m.c.moderar(&r1);
    assert_eq!(
        m.c.try_comentar(&m.caro, &h(&m.env, 103), &r1, &true, &m.moneda, &MAX),
        Err(Ok(Error::Retirada))
    );
    m.c.comentar(&m.caro, &h(&m.env, 104), &obra, &true, &m.moneda, &MAX);
    m.c.apoyar(&m.caro, &obra, &m.moneda, &USDC);
}

// ---------- Version 3: shows ----------

#[test]
fn exhibition_of_180_days_starting_within_a_year_is_accepted() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, _museo, sala, _obra) = sala_con_obra();
    let ahora = 10 * DIA_S;
    m.env.ledger().with_mut(|l| l.timestamp = ahora);
    m.c.abrir_muestra(
        &sala,
        &(ahora + 365 * DIA_S),
        &(ahora + 545 * DIA_S),
        &2_000,
    );
}

#[test]
fn museum_closes_its_exhibition_and_the_usual_split_returns() {
    extern crate std;
    use soroban_sdk::{
        testutils::{Events as _, Ledger as _},
        Event as _,
    };
    let (m, museo, sala, obra) = sala_con_obra();
    let yo = m.c.address.clone();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    m.env.ledger().with_mut(|l| l.timestamp = 1_000 + DIA_S);

    m.c.cerrar_muestra(&museo, &sala);
    assert_eq!(m.env.auths()[0].0, museo);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![MuestraCerrada {
            sala: sala.clone(),
            quien: museo.clone(),
            hasta: 1_000 + DIA_S - 1
        }
        .to_xdr(&m.env, &yo)]
    );
    assert_eq!(m.c.muestra(&sala).unwrap().hasta, 1_000 + DIA_S - 1);
    assert!(!m.c.acepto_muestra(&sala, &m.ana));

    // At that same moment the usual split is already in force.
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);
    // There is no longer a show in progress to close, and another one can be opened right away.
    assert_eq!(
        m.c.try_cerrar_muestra(&museo, &sala),
        Err(Ok(Error::MuestraInvalida))
    );
    m.c.abrir_muestra(&sala, &(1_000 + DIA_S), &(1_000 + 2 * DIA_S), &1_000);
}

#[test]
fn admin_closes_an_upcoming_exhibition_and_others_cannot() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, _museo, sala, _obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    // A show that starts within a year locks the room until it is closed.
    m.c.abrir_muestra(
        &sala,
        &(1_000 + 300 * DIA_S),
        &(1_000 + 310 * DIA_S),
        &2_000,
    );
    assert_eq!(
        m.c.try_abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000),
        Err(Ok(Error::MuestraInvalida))
    );

    // Beto is neither the museum nor the admin.
    assert_eq!(
        m.c.try_cerrar_muestra(&m.beto, &sala),
        Err(Ok(Error::NoAutorizado))
    );
    m.c.cerrar_muestra(&m.admin, &sala);
    let cerrada = m.c.muestra(&sala).unwrap();
    assert_eq!(cerrada.hasta, 999);
    assert!(cerrada.desde <= cerrada.hasta);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000);

    // With no show, or in a room that does not exist, there is nothing to close.
    let otra = m.c.abrir_sala(&m.caro, &h(&m.env, 201));
    assert_eq!(
        m.c.try_cerrar_muestra(&m.caro, &otra),
        Err(Ok(Error::MuestraInvalida))
    );
    assert_eq!(
        m.c.try_cerrar_muestra(&m.admin, &h(&m.env, 250)),
        Err(Ok(Error::SalaNoExiste))
    );
}

#[test]
fn nobody_closes_an_exhibition_without_signing() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, _obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000);
    m.env.set_auths(&[]);
    assert!(m.c.try_cerrar_muestra(&museo, &sala).is_err());
    assert_eq!(m.c.muestra(&sala).unwrap().hasta, 1_000 + DIA_S);
}

// ---------- Version 3: rooms ----------

#[test]
fn contract_computes_the_room_id() {
    let m = mundo();
    let museo = Address::generate(&m.env);
    let semilla = h(&m.env, 200);
    let sala = m.c.abrir_sala(&museo, &semilla);
    assert_eq!(sala, m.c.id_sala(&museo, &semilla));
    assert_eq!(m.c.museo_de(&sala), museo);
    // Another account with the same seed opens another room: it does not take the museum's.
    let otra = m.c.abrir_sala(&m.beto, &semilla);
    assert_ne!(otra, sala);
    assert_eq!(m.c.museo_de(&sala), museo);
    assert_eq!(m.c.museo_de(&otra), m.beto);
    // It carries the "sala" prefix: it does not match a mark identifier.
    assert_ne!(m.c.id_sala(&museo, &semilla), m.c.id_de(&museo, &semilla));
    // And it is exactly sha256("sala" ++ account in XDR ++ seed).
    let mut datos = soroban_sdk::Bytes::from_slice(&m.env, b"sala");
    datos.append(&soroban_sdk::xdr::ToXdr::to_xdr(museo.clone(), &m.env));
    datos.append(&soroban_sdk::Bytes::from(semilla.clone()));
    assert_eq!(sala, m.env.crypto().sha256(&datos).to_bytes());
}

// ---------- Version 3: smaller cases ----------

#[test]
fn stamp_paid_by_the_fund_is_marked_as_in_person() {
    let (m, museo, sala, obra) = sala_con_obra();
    cargar_fondo(&m, &museo, &sala, 4 * USDC);
    m.c.registrar_llegada(&sala, &m.beto);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    m.c.comentar(&m.caro, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    assert!(m.c.obtener(&m.c.id_de(&m.beto, &h(&m.env, 102))).presencial);
    assert!(!m.c.obtener(&m.c.id_de(&m.caro, &h(&m.env, 103))).presencial);
    // The museum leaves a work in its room and pays for it: that does not prove presence.
    m.c.dejar_huella(
        &museo,
        &h(&m.env, 104),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert!(!m.c.obtener(&m.c.id_de(&museo, &h(&m.env, 104))).presencial);
}

#[test]
fn used_invitation_can_be_renewed_for_another_event() {
    let (m, museo, sala, obra) = sala_con_obra();
    cargar_fondo(&m, &museo, &sala, 2 * USDC);
    m.c.registrar_llegada(&sala, &m.beto);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    assert!(!m.c.invitada(&sala, &m.beto));
    // Another event: the museum registers their arrival again.
    m.c.registrar_llegada(&sala, &m.beto);
    assert!(m.c.invitada(&sala, &m.beto));
    // But it cannot be registered twice without using it.
    assert_eq!(
        m.c.try_registrar_llegada(&sala, &m.beto),
        Err(Ok(Error::YaInvitada))
    );
    m.c.comentar(&m.beto, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 0);
}

#[test]
fn balances_funds_and_rooms_are_renewed_without_touching_the_data() {
    use soroban_sdk::testutils::{storage::Persistent as _, Ledger as _};
    let m = mundo_spec();
    let (museo, sala) = sala_con_fondo(&m, 4 * USDC);
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000);
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &MAX,
    );

    let ttl = |m: &Mundo, clave: &Clave| {
        m.env
            .as_contract(&m.c.address, || m.env.storage().persistent().get_ttl(clave))
    };
    let saldo = Clave::Saldo(m.ana.clone(), m.moneda.clone());
    let fondo = Clave::Fondo(sala.clone(), m.moneda.clone());
    let clave_sala = Clave::Sala(sala.clone());
    let muestra = Clave::Muestra(sala.clone());
    m.env.ledger().with_mut(|l| l.sequence_number += 60 * DIA);
    for c in [&saldo, &fondo, &clave_sala, &muestra] {
        assert!(ttl(&m, c) < VIDA);
    }

    m.c.renovar_saldo(&m.ana, &m.moneda);
    m.c.renovar_fondo(&sala, &m.moneda);
    m.c.renovar_sala(&sala);
    for c in [&saldo, &fondo, &clave_sala, &muestra] {
        assert_eq!(ttl(&m, c), VIDA);
    }
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 4 * USDC);
    assert_eq!(m.c.museo_de(&sala), museo);

    // What does not exist cannot be renewed.
    assert_eq!(
        m.c.try_renovar_saldo(&m.caro, &m.moneda),
        Err(Ok(Error::NadaParaCobrar))
    );
    assert_eq!(
        m.c.try_renovar_fondo(&h(&m.env, 250), &m.moneda),
        Err(Ok(Error::NoExiste))
    );
    assert_eq!(
        m.c.try_renovar_sala(&h(&m.env, 250)),
        Err(Ok(Error::SalaNoExiste))
    );
}

#[test]
fn removing_a_token_stops_new_payments_but_not_collections() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo_spec();
    let yo = m.c.address.clone();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    let (museo, sala) = sala_con_fondo(&m, 4 * USDC);
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);

    m.c.quitar_moneda(&m.moneda);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![MonedaQuitada {
            moneda: m.moneda.clone()
        }
        .to_xdr(&m.env, &yo)]
    );
    let no = Some(Ok(Error::MonedaNoAceptada));
    assert_eq!(m.c.try_precios(&m.moneda).err(), no);
    assert_eq!(
        m.c.try_dejar_huella(&m.caro, &h(&m.env, 103), &true, &m.moneda, &MAX, &None)
            .err(),
        no
    );
    assert_eq!(
        m.c.try_comentar(&m.caro, &h(&m.env, 104), &obra, &true, &m.moneda, &MAX)
            .err(),
        no
    );
    assert_eq!(m.c.try_apoyar(&m.caro, &obra, &m.moneda, &USDC).err(), no);
    assert_eq!(
        m.c.try_patrocinar(&museo, &sala, &m.moneda, &USDC).err(),
        no
    );
    assert_eq!(m.c.try_quitar_moneda(&m.moneda).err(), no);

    // What is already stored can still be withdrawn.
    assert_eq!(m.c.cobrar(&m.ana, &m.moneda), USDC * 8 / 10);
    m.c.retirar_fondo(&sala, &m.moneda, &(4 * USDC));
    assert_eq!(m.tk.balance(&m.c.address), 0);

    // It can be accepted again by loading prices for it.
    m.c.fijar_precios(
        &m.moneda,
        &Precios {
            huella: 2 * USDC,
            comentario: USDC,
        },
    );
    m.c.apoyar(&m.caro, &obra, &m.moneda, &USDC);
}

// ---------- Review of version 3 ----------

/// How long an applicable proposal lasts in the contract (14 days).
const VIGENCIA: u64 = 14 * DIA_S;

#[test]
fn proposal_expires_after_14_days_and_can_be_proposed_again() {
    let m = mundo_spec();
    m.c.proponer_parte_autor(&5_000);
    assert_eq!(
        m.c.propuesta(&TipoCambio::ParteAutor)
            .unwrap()
            .aplicable_hasta,
        PLAZO + VIGENCIA
    );
    // On the very last second it still counts (we check that with another proposal).
    m.c.proponer_tesoro(&m.beto);
    esperar(&m, PLAZO + VIGENCIA);
    m.c.aplicar_tesoro();
    assert_eq!(m.c.tesoro(), m.beto);
    // One second later, it has expired.
    esperar(&m, 1);
    assert_eq!(
        m.c.try_aplicar_parte_autor(),
        Err(Ok(Error::PropuestaVencida))
    );
    assert_eq!(m.c.parte_autor(), 8_000);
    // It is proposed again and, with a new period, it is applied.
    m.c.proponer_parte_autor(&5_000);
    assert_eq!(
        m.c.try_aplicar_parte_autor(),
        Err(Ok(Error::PlazoNoCumplido))
    );
    esperar(&m, PLAZO);
    m.c.aplicar_parte_autor();
    assert_eq!(m.c.parte_autor(), 5_000);
    // An expired one can be cancelled too.
    m.c.proponer_actualizacion(&h(&m.env, 7));
    esperar(&m, PLAZO + VIGENCIA + 1);
    assert_eq!(
        m.c.try_aplicar_actualizacion(),
        Err(Ok(Error::PropuestaVencida))
    );
    m.c.cancelar_propuesta(&TipoCambio::Codigo);
    assert_eq!(m.c.propuesta(&TipoCambio::Codigo), None);
}

#[test]
fn applying_a_new_admin_clears_the_other_proposals() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo_spec();
    let yo = m.c.address.clone();
    let nuevo = Address::generate(&m.env);
    m.c.proponer_actualizacion(&h(&m.env, 7));
    m.c.proponer_tesoro(&m.beto);
    m.c.proponer_parte_autor(&5_000);
    m.c.proponer_admin(&nuevo);
    esperar(&m, PLAZO);
    m.c.aplicar_admin();
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![
            PropuestaCancelada {
                cambio: Cambio::Codigo(h(&m.env, 7))
            }
            .to_xdr(&m.env, &yo),
            PropuestaCancelada {
                cambio: Cambio::Tesoro(m.beto.clone())
            }
            .to_xdr(&m.env, &yo),
            PropuestaCancelada {
                cambio: Cambio::ParteAutor(5_000)
            }
            .to_xdr(&m.env, &yo),
            CambioAplicado {
                cambio: Cambio::Admin(nuevo.clone())
            }
            .to_xdr(&m.env, &yo),
        ]
    );
    for tipo in [
        TipoCambio::Codigo,
        TipoCambio::Tesoro,
        TipoCambio::ParteAutor,
        TipoCambio::Admin,
    ] {
        assert_eq!(m.c.propuesta(&tipo), None);
    }
    assert_eq!(m.c.try_aplicar_tesoro(), Err(Ok(Error::NoHayPropuesta)));
    assert_eq!(
        m.c.try_aplicar_parte_autor(),
        Err(Ok(Error::NoHayPropuesta))
    );
    assert_eq!(
        m.c.try_aplicar_actualizacion(),
        Err(Ok(Error::NoHayPropuesta))
    );
    assert_eq!(m.c.tesoro(), m.tesoro);
    assert_eq!(m.c.parte_autor(), 8_000);
}

#[test]
fn exhibition_and_agreement_live_at_least_until_it_ends() {
    use soroban_sdk::testutils::{storage::Persistent as _, Ledger as _};
    let (m, _museo, sala, _obra) = sala_con_obra();
    let ahora = 1_000;
    let hasta = ahora + 170 * DIA_S;
    m.env.ledger().with_mut(|l| l.timestamp = ahora);
    m.c.abrir_muestra(&sala, &ahora, &hasta, &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &ahora, &hasta, &2_000);
    let ttl = |m: &Mundo, clave: &Clave| {
        m.env
            .as_contract(&m.c.address, || m.env.storage().persistent().get_ttl(clave))
    };
    let muestra = Clave::Muestra(sala.clone());
    let acuerdo = Clave::Acuerdo(sala.clone(), m.ana.clone());
    // 170 days in 5-second ledgers, plus one day of margin: longer than the usual lifetime.
    let esperado = (170 * DIA_S / 5) as u32 + DIA;
    assert!(esperado > VIDA);
    assert!(ttl(&m, &muestra) >= esperado - 1);
    assert!(ttl(&m, &acuerdo) >= esperado - 1);
    // 150 days pass without touching the show or the agreement: with the usual
    // lifetime (120) they would already have been archived. At day 100 someone renews something
    // else (a mark), so the contract instance stays alive.
    m.env.ledger().with_mut(|l| l.sequence_number += 100 * DIA);
    m.c.renovar(&_obra);
    m.env.ledger().with_mut(|l| {
        l.sequence_number += 50 * DIA;
        l.timestamp = ahora + 150 * DIA_S;
    });
    assert!(ttl(&m, &muestra) > 0);
    assert!(m.c.acepto_muestra(&sala, &m.ana));
    // `renovar_acuerdo` carries it again up to the end of the show (or the usual lifetime).
    m.c.renovar_acuerdo(&sala, &m.ana);
    assert_eq!(ttl(&m, &acuerdo), VIDA);
    assert_eq!(
        m.c.try_renovar_acuerdo(&sala, &m.beto),
        Err(Ok(Error::NoExiste))
    );
}

#[test]
fn commenting_during_the_exhibition_renews_exhibition_agreement_and_room() {
    use soroban_sdk::testutils::{storage::Persistent as _, Ledger as _};
    let (m, _museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &2_000);
    let ttl = |m: &Mundo, clave: &Clave| {
        m.env
            .as_contract(&m.c.address, || m.env.storage().persistent().get_ttl(clave))
    };
    let claves = [
        Clave::Muestra(sala.clone()),
        Clave::Acuerdo(sala.clone(), m.ana.clone()),
        Clave::Sala(sala.clone()),
    ];
    m.env.ledger().with_mut(|l| l.sequence_number += 30 * DIA);
    for c in &claves {
        assert!(ttl(&m, c) < VIDA - DIA);
    }
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    for c in &claves {
        assert_eq!(ttl(&m, c), VIDA);
    }
}

#[test]
fn reopening_an_identical_exhibition_needs_a_new_signature() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    let hasta = 1_000 + 7 * DIA_S;
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &hasta, &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &hasta, &2_000);
    m.env.ledger().with_mut(|l| l.timestamp = 2_000);
    m.c.cerrar_muestra(&museo, &sala);
    // The room reopens a show with the same values: it is number 2.
    m.c.abrir_muestra(&sala, &1_000, &hasta, &2_000);
    assert_eq!(m.c.muestra(&sala).unwrap().numero, 2);
    assert!(!m.c.acepto_muestra(&sala, &m.ana));
    // The old agreement does not come back: Ana receives her 80% and the room receives nothing.
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);
    // Accepting with the old number is not valid; with the new one, it is.
    assert_eq!(
        m.c.try_aceptar_muestra(&m.ana, &sala, &1, &1_000, &hasta, &2_000),
        Err(Ok(Error::MuestraInvalida))
    );
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &2, &1_000, &hasta, &2_000);
    m.c.comentar(&m.caro, &h(&m.env, 103), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10 + USDC * 5 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), USDC * 2 / 10);
}

/// Umbral wasm compiled with `stellar contract build` and copied here.
const WASM_UMBRAL: &[u8] = include_bytes!("../testdata/umbral.wasm");

#[test]
fn real_upgrade_is_applied_after_the_notice_period_and_keeps_the_data() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo_spec();
    let yo = m.c.address.clone();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    let (museo, sala) = sala_con_fondo(&m, 4 * USDC);
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    let huella = m.c.obtener(&obra);

    let hash = m.env.deployer().upload_contract_wasm(WASM_UMBRAL);
    m.c.proponer_actualizacion(&hash);
    assert_eq!(
        m.c.try_aplicar_actualizacion(),
        Err(Ok(Error::PlazoNoCumplido))
    );
    esperar(&m, PLAZO);
    m.c.aplicar_actualizacion();
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![CambioAplicado {
            cambio: Cambio::Codigo(hash.clone())
        }
        .to_xdr(&m.env, &yo)]
    );
    assert_eq!(m.c.propuesta(&TipoCambio::Codigo), None);

    // It now runs the uploaded code, with the same data.
    assert_eq!(m.c.obtener(&obra), huella);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 4 * USDC);
    assert_eq!(m.c.museo_de(&sala), museo);
    assert_eq!(m.c.administrador(), m.admin);
    assert_eq!(m.c.parte_autor(), 8_000);
    assert_eq!(m.c.plazo_aviso(), PLAZO);
    // And it still works: Ana withdraws what is hers.
    assert_eq!(m.c.cobrar(&m.ana, &m.moneda), USDC * 8 / 10);
    m.c.comentar(&m.caro, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
}

// ---------- Fixes for rooms, invitations and rounding ----------

/// What the contract holds in custody has to be exactly what it owes:
/// the balances to withdraw plus what is left in the funds.
fn custodia_cierra(m: &Mundo, saldos: &[&Address], salas: &[&BytesN<32>]) {
    let mut debe: i128 = 0;
    for cuenta in saldos {
        debe += m.c.saldo(cuenta, &m.moneda);
    }
    for sala in salas {
        debe += m.c.fondo(sala, &m.moneda);
    }
    assert_eq!(m.tk.balance(&m.c.address), debe);
}

// B. A visitor's registration is for leaving marks, not for exhibiting.

#[test]
fn guest_does_not_exhibit_in_the_room_or_spend_its_fund() {
    let m = mundo();
    let (_museo, sala) = sala_con_fondo(&m, 10 * P_HUELLA);
    m.c.registrar_llegada(&sala, &m.ana);
    // Even if the museum raises its cap above the price of exhibiting.
    m.c.fijar_tope_fondo(&sala, &m.moneda, &(2 * P_HUELLA));
    let r = m.c.try_dejar_huella(
        &m.ana,
        &h(&m.env, 101),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(r, Err(Ok(Error::NoAutorizado)));
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM);
    assert_eq!(m.tk.balance(&m.tesoro), 0);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 10 * P_HUELLA);
    assert!(m.c.invitada(&sala, &m.ana));
    assert_eq!(
        m.c.try_obtener(&m.c.id_de(&m.ana, &h(&m.env, 101))),
        Err(Ok(Error::NoExiste))
    );
    // On the web, with no room, she exhibits and pays as usual.
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM - P_HUELLA);
    assert!(m.c.invitada(&sala, &m.ana));
}

// A room's fund only pays prices the museum saw.

#[test]
fn fund_does_not_pay_a_price_raised_after_the_museum_loaded_it() {
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 100 * P_COMENTARIO);
    let obra = obra_en_sala(&m, &museo, 100, &sala);
    // The museum signed the price of a mark it saw that day.
    assert_eq!(m.c.tope_fondo(&sala, &m.moneda), P_COMENTARIO);
    m.c.registrar_llegada(&sala, &m.ana);

    // Whoever administers it raises the price up to everything in the fund.
    let precio = |comentario: i128| {
        m.c.fijar_precios(
            &m.moneda,
            &Precios {
                huella: P_HUELLA,
                comentario,
            },
        )
    };
    precio(100 * P_COMENTARIO);
    // Ana accepts up to the old price: nothing is charged to her or to the fund.
    assert_eq!(
        m.c.try_comentar(
            &m.ana,
            &h(&m.env, 101),
            &obra,
            &true,
            &m.moneda,
            &P_COMENTARIO
        ),
        Err(Ok(Error::PrecioSuperado))
    );
    // If she accepts the new one, she pays for it and the fund stays the same.
    m.c.comentar(&m.ana, &h(&m.env, 101), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM - 100 * P_COMENTARIO);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 100 * P_COMENTARIO);
    assert!(m.c.invitada(&sala, &m.ana));

    // With the previous price, the fund pays again.
    precio(P_COMENTARIO);
    m.c.comentar(&m.ana, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 99 * P_COMENTARIO);
}

#[test]
fn museum_accepts_a_new_price_by_raising_its_fund_cap() {
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 10 * P_COMENTARIO);
    let obra = obra_en_sala(&m, &museo, 100, &sala);
    m.c.registrar_llegada(&sala, &m.ana);
    m.c.fijar_precios(
        &m.moneda,
        &Precios {
            huella: P_HUELLA,
            comentario: 2 * P_COMENTARIO,
        },
    );
    m.c.fijar_tope_fondo(&sala, &m.moneda, &(2 * P_COMENTARIO));
    assert_eq!(m.env.auths()[0].0, museo);
    assert_eq!(m.c.tope_fondo(&sala, &m.moneda), 2 * P_COMENTARIO);
    m.c.comentar(&m.ana, &h(&m.env, 101), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 8 * P_COMENTARIO);

    // With a cap of 0 the fund is paused: whoever comments pays.
    m.c.fijar_tope_fondo(&sala, &m.moneda, &0);
    m.c.registrar_llegada(&sala, &m.beto);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - 2 * P_COMENTARIO);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 8 * P_COMENTARIO);
    assert_eq!(
        m.c.try_fijar_tope_fondo(&sala, &m.moneda, &-1),
        Err(Ok(Error::MontoInvalido))
    );
}

#[test]
fn reloading_the_fund_respects_the_pause_and_the_cap_the_museum_chose() {
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 2 * P_COMENTARIO);
    let obra = obra_en_sala(&m, &museo, 100, &sala);
    // Paused: the museum reloads it and it stays paused.
    m.c.fijar_tope_fondo(&sala, &m.moneda, &0);
    m.c.patrocinar(&museo, &sala, &m.moneda, &P_COMENTARIO);
    assert_eq!(m.c.tope_fondo(&sala, &m.moneda), 0);
    m.c.registrar_llegada(&sala, &m.ana);
    m.c.comentar(&m.ana, &h(&m.env, 101), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 3 * P_COMENTARIO);
    assert!(m.c.invitada(&sala, &m.ana));

    // With a higher cap: reloading does not lower it.
    m.c.fijar_tope_fondo(&sala, &m.moneda, &(3 * P_COMENTARIO));
    m.c.patrocinar(&museo, &sala, &m.moneda, &P_COMENTARIO);
    assert_eq!(m.c.tope_fondo(&sala, &m.moneda), 3 * P_COMENTARIO);
    // Each currency has its own cap.
    let otra = nueva_moneda(&m.env, &[&museo]);
    m.c.fijar_precios(
        &otra,
        &Precios {
            huella: P_HUELLA,
            comentario: P_COMENTARIO,
        },
    );
    m.c.patrocinar(&museo, &sala, &otra, &P_COMENTARIO);
    assert_eq!(m.c.tope_fondo(&sala, &otra), 0);
    assert_eq!(m.c.tope_fondo(&sala, &m.moneda), 3 * P_COMENTARIO);
}

#[test]
fn fund_pays_nothing_until_the_museum_signs_its_cap() {
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 0);
    let obra = obra_en_sala(&m, &museo, 100, &sala);
    m.c.registrar_llegada(&sala, &m.ana);
    // Neither Caro nor the museum itself sets the cap by putting money in: the fund
    // does not pay, Ana pays for her mark and her invitation stays.
    let mut pagado = 0;
    for (n, quien) in [(101, &m.caro), (102, &museo)] {
        m.c.patrocinar(quien, &sala, &m.moneda, &(3 * P_COMENTARIO));
        assert_eq!(m.c.tope_fondo(&sala, &m.moneda), 0);
        m.c.comentar(&m.ana, &h(&m.env, n), &obra, &true, &m.moneda, &MAX);
        pagado += P_COMENTARIO;
        assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM - pagado);
        assert!(m.c.invitada(&sala, &m.ana));
    }
    assert_eq!(m.c.fondo(&sala, &m.moneda), 6 * P_COMENTARIO);

    // The museum signs its cap: now the fund pays. One unit less would not be enough.
    m.c.fijar_tope_fondo(&sala, &m.moneda, &(P_COMENTARIO - 1));
    m.c.comentar(&m.ana, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 6 * P_COMENTARIO);
    m.c.fijar_tope_fondo(&sala, &m.moneda, &P_COMENTARIO);
    assert_eq!(m.env.auths()[0].0, museo);
    let antes = m.tk.balance(&m.ana);
    m.c.comentar(&m.ana, &h(&m.env, 104), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.ana), antes);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 5 * P_COMENTARIO);
    assert!(!m.c.invitada(&sala, &m.ana));
}

#[test]
fn only_the_museum_sets_the_cap_of_its_room_fund() {
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, P_HUELLA);
    m.c.fijar_tope_fondo(&sala, &m.moneda, &(3 * P_HUELLA));
    assert_eq!(m.env.auths().len(), 1);
    assert_eq!(m.env.auths()[0].0, museo);
    assert_eq!(
        m.c.try_fijar_tope_fondo(&h(&m.env, 250), &m.moneda, &1),
        Err(Ok(Error::SalaNoExiste))
    );
}

#[test]
fn fund_in_another_token_does_not_pay() {
    let m = mundo();
    let otra = nueva_moneda(&m.env, &[&m.ana]);
    m.c.fijar_precios(
        &otra,
        &Precios {
            huella: P_HUELLA,
            comentario: P_COMENTARIO,
        },
    );
    let otra_tk = token::TokenClient::new(&m.env, &otra);
    // The fund is in the first currency; Ana pays with the second one.
    let (museo, sala) = sala_con_fondo(&m, 3 * P_COMENTARIO);
    let obra = obra_en_sala(&m, &museo, 100, &sala);
    m.c.registrar_llegada(&sala, &m.ana);
    m.c.comentar(&m.ana, &h(&m.env, 101), &obra, &true, &otra, &MAX);
    assert_eq!(otra_tk.balance(&m.ana), 1_000 * XLM - P_COMENTARIO);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 3 * P_COMENTARIO);
    assert!(m.c.invitada(&sala, &m.ana));
}

// E. Nobody claims their work belongs to a room without a real link.

#[test]
fn room_cannot_be_named_without_a_link_to_it() {
    let m = mundo();
    let (_museo, sala) = sala_con_fondo(&m, 5 * P_HUELLA);
    let r = m.c.try_dejar_huella(
        &m.caro,
        &h(&m.env, 101),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(r, Err(Ok(Error::NoAutorizado)));
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 5 * P_HUELLA);
    assert_eq!(
        m.c.try_obtener(&m.c.id_de(&m.caro, &h(&m.env, 101))),
        Err(Ok(Error::NoExiste))
    );

    // An invitation to another room does not work for this one.
    let otro_museo = Address::generate(&m.env);
    token::StellarAssetClient::new(&m.env, &m.moneda).mint(&otro_museo, &(1_000 * XLM));
    let otra_sala = m.c.abrir_sala(&otro_museo, &h(&m.env, 201));
    m.c.registrar_llegada(&otra_sala, &m.caro);
    let r = m.c.try_dejar_huella(
        &m.caro,
        &h(&m.env, 101),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(r, Err(Ok(Error::NoAutorizado)));
    // And another room's museum cannot name this one either.
    let r = m.c.try_dejar_huella(
        &otro_museo,
        &h(&m.env, 102),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(r, Err(Ok(Error::NoAutorizado)));
    assert_eq!(m.tk.balance(&otro_museo), 1_000 * XLM);
}

#[test]
fn museum_and_accepted_artist_name_the_room_and_pay_themselves() {
    use soroban_sdk::testutils::Ledger as _;
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 5 * P_HUELLA);
    let museo_antes = m.tk.balance(&museo);

    // The museum that owns the room pays; the fund is not touched.
    assert!(!m.c.dejar_huella(
        &museo,
        &h(&m.env, 101),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone())
    ));
    assert_eq!(m.tk.balance(&museo), museo_antes - P_HUELLA);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 5 * P_HUELLA);

    // Ana has not accepted the show yet: she cannot.
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &(1_000 + DIA_S), &(1_000 + 3 * DIA_S), &2_000);
    let r = m.c.try_dejar_huella(
        &m.ana,
        &h(&m.env, 102),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(r, Err(Ok(Error::NoAutorizado)));

    // She accepts it (even though it has not started) and then she can. It is an in-person UMBRAL ABIERTO: she pays nothing.
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(
        &m.ana,
        &sala,
        &1,
        &(1_000 + DIA_S),
        &(1_000 + 3 * DIA_S),
        &2_000,
    );
    assert!(!m.c.dejar_huella(
        &m.ana,
        &h(&m.env, 102),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone())
    ));
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM);
    let obra = m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 102)));
    assert_eq!(obra.sala, Some(sala.clone()));
    assert!(!obra.presencial);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 5 * P_HUELLA);

    // Once the show has ended, the agreement no longer links her to the room.
    m.env.ledger().with_mut(|l| l.timestamp = 1_000 + 4 * DIA_S);
    let r = m.c.try_dejar_huella(
        &m.ana,
        &h(&m.env, 103),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(r, Err(Ok(Error::NoAutorizado)));
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM);
}

// D. The artist can leave a show they accepted.

#[test]
fn artist_leaves_the_exhibition_and_the_usual_split_returns() {
    extern crate std;
    use soroban_sdk::{
        testutils::{Events as _, Ledger as _},
        Event as _,
    };
    let (m, museo, sala, obra) = sala_con_obra();
    let yo = m.c.address.clone();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 5 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), USDC * 2 / 10);

    // `cerrar_muestra` belongs to the museum or the admin: the artist cannot call it.
    assert_eq!(
        m.c.try_cerrar_muestra(&m.ana, &sala),
        Err(Ok(Error::NoAutorizado))
    );

    m.c.salir_de_muestra(&m.ana, &sala);
    assert_eq!(m.env.auths()[0].0, m.ana);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![MuestraAbandonada {
            sala: sala.clone(),
            artista: m.ana.clone()
        }
        .to_xdr(&m.env, &yo)]
    );
    assert!(!m.c.acepto_muestra(&sala, &m.ana));
    // The room's show stays the same for everyone else.
    assert_eq!(m.c.muestra(&sala).unwrap().hasta, 1_000 + 7 * DIA_S);

    // From that moment: 80 for the artist, nothing for the room.
    m.c.comentar(&m.caro, &h(&m.env, 103), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 5 / 10 + USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), USDC * 2 / 10);
    // With no agreement left, they cannot add new works to that room either.
    let r = m.c.try_dejar_huella(
        &m.ana,
        &h(&m.env, 104),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(r, Err(Ok(Error::NoAutorizado)));

    // They can accept the same show again.
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    assert!(m.c.acepto_muestra(&sala, &m.ana));
}

#[test]
fn leaving_an_exhibition_without_agreement_or_signature_fails() {
    use soroban_sdk::{
        testutils::{Ledger as _, MockAuth, MockAuthInvoke},
        IntoVal,
    };
    let (m, _museo, sala, _obra) = sala_con_obra();
    // A room that does not exist, and a room with no agreement from that account.
    assert_eq!(
        m.c.try_salir_de_muestra(&m.ana, &h(&m.env, 250)),
        Err(Ok(Error::SalaNoExiste))
    );
    assert_eq!(
        m.c.try_salir_de_muestra(&m.ana, &sala),
        Err(Ok(Error::MuestraInvalida))
    );
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000);
    assert_eq!(
        m.c.try_salir_de_muestra(&m.ana, &sala),
        Err(Ok(Error::MuestraInvalida))
    );
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &2_000);
    // Beto has no agreement, even though Ana does.
    assert_eq!(
        m.c.try_salir_de_muestra(&m.beto, &sala),
        Err(Ok(Error::MuestraInvalida))
    );

    // Beto signs Ana leaving: it is not valid.
    let r =
        m.c.mock_auths(&[MockAuth {
            address: &m.beto,
            invoke: &MockAuthInvoke {
                contract: &m.c.address,
                fn_name: "salir_de_muestra",
                args: (m.ana.clone(), sala.clone()).into_val(&m.env),
                sub_invokes: &[],
            },
        }])
        .try_salir_de_muestra(&m.ana, &sala);
    assert!(r.is_err());
    assert!(m.c.acepto_muestra(&sala, &m.ana));

    // Leaving twice: the second time there is no longer an agreement.
    m.env.mock_all_auths();
    m.c.salir_de_muestra(&m.ana, &sala);
    assert_eq!(
        m.c.try_salir_de_muestra(&m.ana, &sala),
        Err(Ok(Error::MuestraInvalida))
    );
}

// I. Even rounding: what is left over stays on Umbral's side.

#[test]
fn on_a_gift_the_rounding_stays_with_umbral() {
    // With the artist's share at 80%, the support is split like a mark.
    let m = mundo_con(8_000);
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    // 7 units: 80% is 5.6. The artist receives 5 and Umbral 2.
    m.c.apoyar(&m.caro, &obra, &m.moneda, &7);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 5);
    assert_eq!(m.tk.balance(&m.tesoro), P_HUELLA + 2);
    // 4 units: 3.2. The artist receives 3 and Umbral 1.
    m.c.apoyar(&m.caro, &obra, &m.moneda, &4);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 5 + 3);
    assert_eq!(m.tk.balance(&m.tesoro), P_HUELLA + 2 + 1);
    // Nothing is lost and nothing appears.
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM - 11);
    custodia_cierra(&m, &[&m.ana], &[]);
}

#[test]
fn gift_of_a_single_unit_works_and_goes_whole_to_umbral() {
    // With the artist's share at 80%, the support is split like a mark.
    let m = mundo_con(8_000);
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.apoyar(&m.caro, &obra, &m.moneda, &1);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 0);
    assert_eq!(m.tk.balance(&m.c.address), 0);
    assert_eq!(m.tk.balance(&m.tesoro), P_HUELLA + 1);
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM - 1);
    assert_eq!(m.c.obtener(&obra).apoyos, 1);
    // A zero balance is not recorded: there is nothing to withdraw.
    assert_eq!(
        m.c.try_cobrar(&m.ana, &m.moneda),
        Err(Ok(Error::NadaParaCobrar))
    );
    // With 5 units the artist already gets 4.
    m.c.apoyar(&m.caro, &obra, &m.moneda, &5);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 4);
    assert_eq!(m.tk.balance(&m.tesoro), P_HUELLA + 1 + 1);
}

// A. The in-person event also pays whoever made the work.

#[test]
fn guest_comments_and_the_fund_pays_with_the_usual_split() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo_spec();
    let yo = m.c.address.clone();
    let (_museo, sala) = sala_con_fondo(&m, 3 * USDC);
    let obra = obra_en_sala(&m, &m.ana, 101, &sala);
    let comentario = m.c.id_de(&m.beto, &h(&m.env, 102));
    let tesoro_antes = m.tk.balance(&m.tesoro);

    m.c.registrar_llegada(&sala, &m.beto);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![
            FondoUsado {
                sala: sala.clone(),
                cuenta: m.beto.clone(),
                moneda: m.moneda.clone(),
                monto: USDC
            }
            .to_xdr(&m.env, &yo),
            SaldoAcreditado {
                beneficiario: m.ana.clone(),
                moneda: m.moneda.clone(),
                monto: USDC * 8 / 10
            }
            .to_xdr(&m.env, &yo),
            HuellaDejada {
                id: comentario.clone(),
                autor: m.beto.clone(),
                artista: m.ana.clone(),
                digest: h(&m.env, 102),
                padre: Some(obra.clone()),
                sala: Some(sala.clone()),
            }
            .to_xdr(&m.env, &yo),
        ]
    );

    // Beto did not pay; the fund went down by 1 USDC; Ana has her 80% and Umbral the 20%.
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 2 * USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.tk.balance(&m.tesoro) - tesoro_antes, USDC * 2 / 10);
    assert!(!m.c.invitada(&sala, &m.beto));
    assert!(m.c.obtener(&comentario).presencial);
    assert_eq!(m.c.obtener(&obra).respuestas, 1);
    custodia_cierra(&m, &[&m.ana], &[&sala]);

    // The invitation was spent: Beto pays for the next comment.
    m.c.comentar(&m.beto, &h(&m.env, 103), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - USDC);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 2 * USDC);
    assert!(!m.c.obtener(&m.c.id_de(&m.beto, &h(&m.env, 103))).presencial);

    // It also applies to a reply: the room is the root work's room.
    m.c.registrar_llegada(&sala, &m.caro);
    m.c.comentar(
        &m.caro,
        &h(&m.env, 104),
        &comentario,
        &true,
        &m.moneda,
        &USDC,
    );
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM);
    assert_eq!(m.c.fondo(&sala, &m.moneda), USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 3 * (USDC * 8 / 10));
    assert!(m.c.obtener(&m.c.id_de(&m.caro, &h(&m.env, 104))).presencial);
    custodia_cierra(&m, &[&m.ana], &[&sala]);

    // Ana withdraws everything and the contract is left holding only the fund.
    assert_eq!(m.c.cobrar(&m.ana, &m.moneda), 3 * (USDC * 8 / 10));
    assert_eq!(m.tk.balance(&m.c.address), USDC);
}

#[test]
fn accounting_adds_up_when_the_fund_pays_a_comment_in_an_exhibition() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    // An odd price, so there is rounding: 1 USDC and 3 units.
    let precio = USDC + 3;
    m.c.fijar_precios(
        &m.moneda,
        &Precios {
            huella: 2 * USDC,
            comentario: precio,
        },
    );
    cargar_fondo(&m, &museo, &sala, 3 * USDC);
    m.c.registrar_llegada(&sala, &m.beto);
    let tesoro_antes = m.tk.balance(&m.tesoro);
    let contrato_antes = m.tk.balance(&m.c.address);
    assert_eq!(contrato_antes, 3 * USDC);

    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);

    // The same split as a paid comment during a show: 50 / 20 / 30.
    let para_ana = precio * 5 / 10;
    let para_sala = precio * 2 / 10;
    let para_umbral = precio - para_ana - para_sala;
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), para_ana);
    assert_eq!(m.c.saldo(&museo, &m.moneda), para_sala);
    assert_eq!(m.tk.balance(&m.tesoro) - tesoro_antes, para_umbral);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 3 * USDC - precio);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM);
    // Only Umbral's share left the contract.
    assert_eq!(contrato_antes - m.tk.balance(&m.c.address), para_umbral);
    // Contract balance == sum of balances + remaining fund.
    custodia_cierra(&m, &[&m.ana, &museo], &[&sala]);

    // A comment Caro pays for splits the same way and the books still balance.
    m.c.comentar(&m.caro, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 2 * para_ana);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 2 * para_sala);
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM - precio);
    custodia_cierra(&m, &[&m.ana, &museo], &[&sala]);

    // Everyone withdraws what is theirs and the contract is left at zero.
    m.c.cobrar(&m.ana, &m.moneda);
    m.c.cobrar(&museo, &m.moneda);
    m.c.retirar_fondo(&sala, &m.moneda, &(3 * USDC - precio));
    assert_eq!(m.tk.balance(&m.c.address), 0);
}

#[test]
fn guest_pays_their_comment_when_there_is_no_fund_and_keeps_the_invitation() {
    let (m, museo, sala, obra) = sala_con_obra();
    assert_eq!(m.c.fondo(&sala, &m.moneda), 0);
    m.c.registrar_llegada(&sala, &m.beto);
    cargar_fondo(&m, &museo, &sala, USDC - 1);
    let tesoro_antes = m.tk.balance(&m.tesoro);

    // The fund is one unit short: Beto is not stuck, he pays as
    // usual, and the invitation is left for another time.
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - USDC);
    assert_eq!(m.tk.balance(&m.tesoro) - tesoro_antes, USDC * 2 / 10);
    assert_eq!(m.c.fondo(&sala, &m.moneda), USDC - 1);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert!(m.c.invitada(&sala, &m.beto));
    assert_eq!(m.c.obtener(&obra).respuestas, 1);
    assert!(!m.c.obtener(&m.c.id_de(&m.beto, &h(&m.env, 102))).presencial);
    custodia_cierra(&m, &[&m.ana], &[&sala]);

    // With the fund complete, the same invitation works.
    m.c.patrocinar(&museo, &sala, &m.moneda, &1);
    m.c.comentar(&m.beto, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - USDC);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 0);
    assert!(!m.c.invitada(&sala, &m.beto));
    assert!(m.c.obtener(&m.c.id_de(&m.beto, &h(&m.env, 103))).presencial);
    custodia_cierra(&m, &[&m.ana], &[&sala]);
}

#[test]
fn guest_commenting_their_own_work_pays_themselves() {
    let (m, museo, sala, obra) = sala_con_obra();
    // There is fund to spare and the museum registers Ana's arrival.
    cargar_fondo(&m, &museo, &sala, 3 * USDC);
    m.c.registrar_llegada(&sala, &m.ana);
    let ana_antes = m.tk.balance(&m.ana);
    let tesoro_antes = m.tk.balance(&m.tesoro);

    // Ana comments on her own work: the fund is not used to pay her.
    m.c.comentar(&m.ana, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.ana), ana_antes - USDC);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 3 * USDC);
    assert!(m.c.invitada(&sala, &m.ana));
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.tk.balance(&m.tesoro) - tesoro_antes, USDC * 2 / 10);
    let comentario = m.c.id_de(&m.ana, &h(&m.env, 102));
    assert!(!m.c.obtener(&comentario).presencial);
    custodia_cierra(&m, &[&m.ana], &[&sala]);

    // Not on someone else's reply to her work either: she is still the artist.
    m.c.comentar(&m.beto, &h(&m.env, 103), &obra, &true, &m.moneda, &MAX);
    let de_beto = m.c.id_de(&m.beto, &h(&m.env, 103));
    m.c.comentar(&m.ana, &h(&m.env, 104), &de_beto, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.ana), ana_antes - 2 * USDC);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 3 * USDC);
    assert!(m.c.invitada(&sala, &m.ana));
    custodia_cierra(&m, &[&m.ana], &[&sala]);
}

#[test]
fn museum_with_invitation_and_no_fund_publishes_by_paying() {
    use soroban_sdk::testutils::Ledger as _;
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, P_HUELLA - 1);
    let museo_antes = m.tk.balance(&museo);

    // The museum registered itself: it publishes paying itself, with no in-person
    // mark and without spending the registration or the fund.
    m.c.registrar_llegada(&sala, &museo);
    assert!(!m.c.dejar_huella(
        &museo,
        &h(&m.env, 101),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone())
    ));
    assert_eq!(m.tk.balance(&museo), museo_antes - P_HUELLA);
    assert_eq!(m.tk.balance(&m.tesoro), P_HUELLA);
    assert_eq!(m.c.fondo(&sala, &m.moneda), P_HUELLA - 1);
    assert!(m.c.invitada(&sala, &museo));
    assert!(!m.c.obtener(&m.c.id_de(&museo, &h(&m.env, 101))).presencial);
    custodia_cierra(&m, &[&museo], &[&sala]);

    // An artist with an accepted show exhibits for free, even if they also have a registration: the fund is not touched
    // and the registration is not spent.
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + DIA_S), &2_000);
    m.c.registrar_llegada(&sala, &m.ana);
    assert!(!m.c.dejar_huella(
        &m.ana,
        &h(&m.env, 102),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone())
    ));
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM);
    assert!(m.c.invitada(&sala, &m.ana));
    assert_eq!(m.c.fondo(&sala, &m.moneda), P_HUELLA - 1);

    // With the registration as the only link, it still fails without charging.
    m.c.registrar_llegada(&sala, &m.beto);
    let r = m.c.try_dejar_huella(
        &m.beto,
        &h(&m.env, 103),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(r, Err(Ok(Error::NoAutorizado)));
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM);

    // With the show closed there is no longer a free exhibition. Even if the fund is
    // enough, the museum pays.
    m.c.cerrar_muestra(&museo, &sala);
    m.c.patrocinar(&museo, &sala, &m.moneda, &1);
    let museo_antes = m.tk.balance(&museo);
    assert!(!m.c.dejar_huella(
        &museo,
        &h(&m.env, 104),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone())
    ));
    assert_eq!(m.tk.balance(&museo), museo_antes - P_HUELLA);
    assert!(m.c.invitada(&sala, &museo));
    assert_eq!(m.c.fondo(&sala, &m.moneda), P_HUELLA);
    custodia_cierra(&m, &[&museo, &m.ana], &[&sala]);
}

#[test]
fn without_an_invitation_to_that_room_the_comment_is_paid_as_usual() {
    let (m, museo, sala, obra) = sala_con_obra();
    cargar_fondo(&m, &museo, &sala, 3 * USDC);

    // Caro was not invited: she pays, and the fund is not touched.
    m.c.comentar(&m.caro, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM - USDC);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 3 * USDC);
    assert!(!m.c.obtener(&m.c.id_de(&m.caro, &h(&m.env, 102))).presencial);

    // Beto has an invitation to this room, but he comments on a work from outside:
    // he pays and the invitation stays unused.
    m.c.registrar_llegada(&sala, &m.beto);
    m.c.dejar_huella(&m.caro, &h(&m.env, 110), &true, &m.moneda, &MAX, &None);
    let afuera = m.c.id_de(&m.caro, &h(&m.env, 110));
    m.c.comentar(&m.beto, &h(&m.env, 111), &afuera, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - USDC);
    assert!(m.c.invitada(&sala, &m.beto));
    assert_eq!(m.c.fondo(&sala, &m.moneda), 3 * USDC);
    assert!(!m.c.obtener(&m.c.id_de(&m.beto, &h(&m.env, 111))).presencial);
    custodia_cierra(&m, &[&m.ana, &m.caro], &[&sala]);
}

#[test]
fn balance_stays_if_the_token_rejects_the_collection_and_is_collected_once() {
    use soroban_sdk::testutils::IssuerFlags;
    let m = mundo();
    // A currency whose issuer can block accounts, like USDC.
    let sac = m
        .env
        .register_stellar_asset_contract_v2(Address::generate(&m.env));
    sac.issuer().set_flag(IssuerFlags::RevocableFlag);
    let moneda = sac.address();
    let emisor = token::StellarAssetClient::new(&m.env, &moneda);
    let tk = token::TokenClient::new(&m.env, &moneda);
    emisor.mint(&m.ana, &(1_000 * XLM));
    emisor.mint(&m.beto, &(1_000 * XLM));
    m.c.fijar_precios(
        &moneda,
        &Precios {
            huella: P_HUELLA,
            comentario: P_COMENTARIO,
        },
    );

    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &moneda, &MAX, &None);
    m.c.comentar(
        &m.beto,
        &h(&m.env, 102),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &moneda,
        &MAX,
    );
    let saldo = m.c.saldo(&m.ana, &moneda);
    assert!(saldo > 0);
    let en_el_contrato = tk.balance(&m.c.address);
    let antes = tk.balance(&m.ana);

    // The issuer blocks Ana: the withdrawal transfer is rejected.
    emisor.set_authorized(&m.ana, &false);
    assert!(m.c.try_cobrar(&m.ana, &moneda).is_err());
    assert_eq!(m.c.saldo(&m.ana, &moneda), saldo);
    assert_eq!(tk.balance(&m.c.address), en_el_contrato);
    assert_eq!(tk.balance(&m.ana), antes);

    // The block is lifted: she withdraws once and the second attempt pays nothing.
    emisor.set_authorized(&m.ana, &true);
    assert_eq!(m.c.cobrar(&m.ana, &moneda), saldo);
    assert_eq!(tk.balance(&m.ana), antes + saldo);
    assert_eq!(m.c.saldo(&m.ana, &moneda), 0);
    assert_eq!(
        m.c.try_cobrar(&m.ana, &moneda),
        Err(Ok(Error::NadaParaCobrar))
    );
}

// ---------- Fixes from the 3 Dec audit ----------

#[test]
fn moderating_a_reply_also_stops_the_replies_below_it() {
    let m = mundo_spec();
    let obra = m.c.id_de(&m.ana, &h(&m.env, 101));
    let r1 = m.c.id_de(&m.beto, &h(&m.env, 102));
    let r2 = m.c.id_de(&m.caro, &h(&m.env, 103));
    m.c.dejar_huella(&m.ana, &h(&m.env, 101), &true, &m.moneda, &MAX, &None);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    m.c.comentar(&m.caro, &h(&m.env, 103), &r1, &true, &m.moneda, &MAX);
    m.c.moderar(&r1);
    // r2 is still active, but it hangs from a moderated reply: it accepts nothing more.
    assert!(m.c.obtener(&r2).activa);
    assert_eq!(
        m.c.try_comentar(&m.ana, &h(&m.env, 104), &r2, &true, &m.moneda, &MAX),
        Err(Ok(Error::Retirada))
    );
    assert_eq!(
        m.c.try_apoyar(&m.ana, &r2, &m.moneda, &USDC),
        Err(Ok(Error::Retirada))
    );
    // The rest of the work stays open.
    m.c.comentar(&m.ana, &h(&m.env, 105), &obra, &true, &m.moneda, &MAX);
}

#[test]
fn contract_tells_its_data_version() {
    let m = mundo();
    assert_eq!(m.c.version(), 2);
}

#[test]
fn registrada_remembers_the_invitation_even_after_use() {
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 2 * P_HUELLA);
    assert!(!m.c.registrada(&sala, &m.ana));
    m.c.registrar_llegada(&sala, &m.ana);
    assert!(m.c.registrada(&sala, &m.ana));
    // The invitation is used: it is no longer available, but it stays registered.
    let obra = obra_en_sala(&m, &museo, 100, &sala);
    m.c.comentar(&m.ana, &h(&m.env, 101), &obra, &true, &m.moneda, &MAX);
    assert!(!m.c.invitada(&sala, &m.ana));
    assert!(m.c.registrada(&sala, &m.ana));
}

// A room's show: only the artist the museum approved can enter.

#[test]
fn exhibition_is_not_accepted_without_the_museum_approval() {
    use soroban_sdk::testutils::Ledger as _;
    let m = mundo();
    let (_museo, sala) = sala_con_fondo(&m, 0);
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &3_500);
    assert!(!m.c.aprobado(&sala, &m.caro));
    assert_eq!(
        m.c.try_aceptar_muestra(&m.caro, &sala, &1, &1_000, &(1_000 + DIA_S), &3_500),
        Err(Ok(Error::NoAutorizado))
    );
    assert!(!m.c.acepto_muestra(&sala, &m.caro));
    // With no accepted show and no invitation, they cannot name the room either.
    let r = m.c.try_dejar_huella(
        &m.caro,
        &h(&m.env, 251),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(r, Err(Ok(Error::NoAutorizado)));

    m.c.aprobar_artista(&sala, &m.caro);
    assert!(m.c.aprobado(&sala, &m.caro));
    m.c.aceptar_muestra(&m.caro, &sala, &1, &1_000, &(1_000 + DIA_S), &3_500);
    assert!(m.c.acepto_muestra(&sala, &m.caro));
}

#[test]
fn museum_joins_its_own_exhibition_without_approving_itself() {
    use soroban_sdk::testutils::Ledger as _;
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 0);
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + DIA_S), &3_500);
    m.c.aceptar_muestra(&museo, &sala, &1, &1_000, &(1_000 + DIA_S), &3_500);
    assert!(m.c.acepto_muestra(&sala, &museo));
}

#[test]
fn only_the_room_museum_approves_artists() {
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 0);
    m.c.aprobar_artista(&sala, &m.caro);
    // The only signature it asked for was that room's museum.
    assert_eq!(m.env.auths().len(), 1);
    assert_eq!(m.env.auths()[0].0, museo);
    // A room that does not exist cannot be approved.
    assert_eq!(
        m.c.try_aprobar_artista(&h(&m.env, 252), &m.caro),
        Err(Ok(Error::SalaNoExiste))
    );
}

// ---------- Properties of the split ----------
// Many amounts and percentages, generated with a fixed seed (so any
// failure repeats the same way). The same holds for all of them: no unit is lost or appears,
// and each share is the one that applies, rounded down.

/// Simple, repeatable generator (xorshift).
fn azar(semilla: &mut u64) -> u64 {
    *semilla ^= *semilla << 13;
    *semilla ^= *semilla >> 7;
    *semilla ^= *semilla << 17;
    *semilla
}

/// A fresh world per case, without saving each one's snapshot in `test_snapshots`.
fn mundo_de_caso(parte_autor: u32) -> Mundo {
    use soroban_sdk::testutils::EnvTestConfig;
    let env = Env::new_with_config(EnvTestConfig {
        capture_snapshot_at_drop: false,
    });
    env.mock_all_auths();
    let [admin, tesoro, ana, beto, caro] = core::array::from_fn(|_| Address::generate(&env));
    let moneda = nueva_moneda(&env, &[&ana, &beto, &caro]);
    let id = env.register(Umbral, (admin.clone(), tesoro.clone(), parte_autor, PLAZO));
    let c = UmbralClient::new(&env, &id);
    c.fijar_precios(
        &moneda,
        &Precios {
            huella: P_HUELLA,
            comentario: P_COMENTARIO,
        },
    );
    let tk = token::TokenClient::new(&env, &moneda);
    Mundo {
        env,
        c,
        admin,
        tesoro,
        moneda,
        tk,
        ana,
        beto,
        caro,
    }
}

/// Between the price and 100 XLM more, odd amounts included.
fn monto_al_azar(semilla: &mut u64) -> i128 {
    P_COMENTARIO + (azar(semilla) % (100 * XLM as u64)) as i128
}

#[test]
fn property_outside_an_exhibition_the_split_adds_up_for_any_amount() {
    let mut semilla = 0x55_4D_42_52_41_4C_u64;
    for _ in 0..200 {
        let parte = PISO_AUTOR_BPS + (azar(&mut semilla) % 7_001) as u32;
        let m = mundo_de_caso(parte);
        m.c.dejar_huella(&m.ana, &h(&m.env, 1), &true, &m.moneda, &MAX, &None);
        let obra = m.c.id_de(&m.ana, &h(&m.env, 1));
        // Changing the general share cannot touch this work.
        cambiar_parte(&m, PISO_AUTOR_BPS + (azar(&mut semilla) % 7_001) as u32);

        let monto = monto_al_azar(&mut semilla);
        let tesoro = m.tk.balance(&m.tesoro);
        m.c.comentar_con_monto(&m.beto, &h(&m.env, 2), &obra, &true, &m.moneda, &monto);

        let artista = m.c.saldo(&m.ana, &m.moneda);
        let umbral = m.tk.balance(&m.tesoro) - tesoro;
        assert_eq!(
            artista,
            monto * parte as i128 / 10_000,
            "monto {monto}, parte {parte}"
        );
        assert_eq!(artista + umbral, monto, "monto {monto}, parte {parte}");
        assert_eq!(m.tk.balance(&m.c.address), artista);
        assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - monto);
    }
}

#[test]
fn property_in_an_exhibition_the_split_adds_up_for_any_amount() {
    use soroban_sdk::testutils::Ledger as _;
    let mut semilla = 0x43_48_41_43_4F_u64;
    for _ in 0..200 {
        let bps_sala = 1 + (azar(&mut semilla) % 4_000) as u32;
        let m = mundo_de_caso(PARTE_AUTOR);
        let (museo, sala) = sala_con_fondo(&m, 0);
        let obra = obra_en_sala(&m, &m.ana, 1, &sala);
        m.env.ledger().with_mut(|l| l.timestamp = 1_000);
        let hasta = 1_000 + 7 * DIA_S;
        m.c.abrir_muestra(&sala, &1_000, &hasta, &bps_sala);
        m.c.aprobar_artista(&sala, &m.ana);
        m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &hasta, &bps_sala);

        let monto = monto_al_azar(&mut semilla);
        let tesoro = m.tk.balance(&m.tesoro);
        m.c.comentar_con_monto(&m.beto, &h(&m.env, 2), &obra, &true, &m.moneda, &monto);

        let artista = m.c.saldo(&m.ana, &m.moneda);
        let sala_cobra = m.c.saldo(&museo, &m.moneda);
        let umbral = m.tk.balance(&m.tesoro) - tesoro;
        let caso = (monto, bps_sala);
        assert_eq!(
            artista,
            monto * (7_000 - bps_sala) as i128 / 10_000,
            "{caso:?}"
        );
        assert_eq!(sala_cobra, monto * bps_sala as i128 / 10_000, "{caso:?}");
        assert_eq!(artista + sala_cobra + umbral, monto, "{caso:?}");
        assert!(
            artista >= monto * PISO_AUTOR_BPS as i128 / 10_000,
            "{caso:?}"
        );
        assert_eq!(m.tk.balance(&m.c.address), artista + sala_cobra);
    }
}

// ---------- Exhibiting is free at an in-person UMBRAL ABIERTO ----------

/// A room with a UMBRAL show loaded and no fund: the museum, Ana approved and signed, Beto approved
/// but without signing, and Caro with no link at all.
fn sala_en_muestra() -> (Mundo, Address, BytesN<32>) {
    use soroban_sdk::testutils::Ledger as _;
    let m = mundo_spec();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    let (museo, sala) = sala_con_fondo(&m, 0);
    m.c.abrir_muestra(&sala, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &(1_000 + 7 * DIA_S), &2_000);
    m.c.aprobar_artista(&sala, &m.beto);
    (m, museo, sala)
}

#[test]
fn exhibiting_in_an_in_person_umbral_abierto_costs_nothing() {
    let (m, museo, sala) = sala_en_muestra();
    assert!(m.c.expone_gratis(&sala, &m.ana));
    assert!(m.c.expone_gratis(&sala, &museo));

    let ana_antes = m.tk.balance(&m.ana);
    let museo_antes = m.tk.balance(&museo);
    let tesoro_antes = m.tk.balance(&m.tesoro);
    // There is not even a need to accept a price: nothing is charged, so nothing is compared.
    let paga_el_fondo = m.c.dejar_huella(
        &m.ana,
        &h(&m.env, 101),
        &true,
        &m.moneda,
        &0,
        &Some(sala.clone()),
    );
    assert!(!paga_el_fondo);
    m.c.dejar_huella(
        &museo,
        &h(&m.env, 102),
        &true,
        &m.moneda,
        &0,
        &Some(sala.clone()),
    );

    assert_eq!(m.tk.balance(&m.ana), ana_antes);
    assert_eq!(m.tk.balance(&museo), museo_antes);
    assert_eq!(m.tk.balance(&m.tesoro), tesoro_antes);
    assert_eq!(m.tk.balance(&m.c.address), 0);

    // The work is recorded in the room, under its artist's name, and it does not count as "paid by the fund".
    let obra = m.c.obtener(&m.c.id_de(&m.ana, &h(&m.env, 101)));
    assert!(obra.activa);
    assert_eq!(obra.sala, Some(sala.clone()));
    assert_eq!(obra.artista, m.ana);
    assert!(!obra.presencial);
    assert_eq!(m.c.parte_obra(&m.c.id_de(&m.ana, &h(&m.env, 101))), 8_000);

    // What comes next works the same way: a mark on that work splits 50 / 20 / 30 during the show.
    m.c.comentar(
        &m.caro,
        &h(&m.env, 103),
        &m.c.id_de(&m.ana, &h(&m.env, 101)),
        &true,
        &m.moneda,
        &USDC,
    );
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 5 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), USDC * 2 / 10);
}

#[test]
fn exhibiting_on_the_web_still_costs_even_for_an_artist_in_an_exhibition() {
    let (m, museo, sala) = sala_en_muestra();
    // With no room: it is the exhibition on the web. It costs the same as always.
    let antes = m.tk.balance(&m.ana);
    m.c.dejar_huella(
        &m.ana,
        &h(&m.env, 104),
        &true,
        &m.moneda,
        &(2 * USDC),
        &None,
    );
    assert_eq!(m.tk.balance(&m.ana), antes - 2 * USDC);
    assert_eq!(m.tk.balance(&m.tesoro), 2 * USDC);
    // And the museum pays too if it exhibits with no room.
    let antes = m.tk.balance(&museo);
    m.c.dejar_huella(
        &museo,
        &h(&m.env, 105),
        &true,
        &m.moneda,
        &(2 * USDC),
        &None,
    );
    assert_eq!(m.tk.balance(&museo), antes - 2 * USDC);
    // The web still guards the price that the signer saw.
    assert_eq!(
        m.c.try_dejar_huella(&m.ana, &h(&m.env, 106), &true, &m.moneda, &(USDC), &None),
        Err(Ok(Error::PrecioSuperado))
    );
    let _ = sala;
}

#[test]
fn nobody_uses_a_room_to_avoid_paying() {
    let (m, museo, sala) = sala_en_muestra();
    // Beto: approved by the museum but without signing the show. Caro: with no link at all.
    for (quien, n) in [(&m.beto, 110u8), (&m.caro, 111u8)] {
        assert!(!m.c.expone_gratis(&sala, quien));
        let antes = m.tk.balance(quien);
        assert_eq!(
            m.c.try_dejar_huella(
                quien,
                &h(&m.env, n),
                &true,
                &m.moneda,
                &MAX,
                &Some(sala.clone())
            ),
            Err(Ok(Error::NoAutorizado))
        );
        assert_eq!(m.tk.balance(quien), antes);
    }
    // With `precio_max` at 0 and it not being free, the price is in force again.
    assert_eq!(
        m.c.try_dejar_huella(
            &m.beto,
            &h(&m.env, 112),
            &true,
            &m.moneda,
            &0,
            &Some(sala.clone())
        ),
        Err(Ok(Error::PrecioSuperado))
    );
    // A room that does not exist is not free and does not allow exhibiting.
    let falsa = h(&m.env, 250);
    assert!(!m.c.expone_gratis(&falsa, &museo));
    assert_eq!(
        m.c.try_dejar_huella(
            &museo,
            &h(&m.env, 113),
            &true,
            &m.moneda,
            &MAX,
            &Some(falsa)
        ),
        Err(Ok(Error::SalaNoExiste))
    );
}

#[test]
fn room_opened_by_anyone_without_an_umbral_exhibition_is_not_free() {
    let m = mundo_spec();
    // Anyone can open a room, but without a show loaded by UMBRAL it is not an UMBRAL ABIERTO.
    let (museo, sala) = sala_con_fondo(&m, 0);
    assert!(!m.c.expone_gratis(&sala, &museo));
    let antes = m.tk.balance(&museo);
    m.c.dejar_huella(
        &museo,
        &h(&m.env, 120),
        &true,
        &m.moneda,
        &(2 * USDC),
        &Some(sala.clone()),
    );
    assert_eq!(m.tk.balance(&museo), antes - 2 * USDC);
    assert_eq!(m.tk.balance(&m.tesoro), 2 * USDC);
    // It does not help, either, to arrive with someone else's room on the artist's side.
    assert_eq!(
        m.c.try_dejar_huella(&m.ana, &h(&m.env, 121), &true, &m.moneda, &MAX, &Some(sala)),
        Err(Ok(Error::NoAutorizado))
    );
}

#[test]
fn exhibiting_costs_again_once_the_exhibition_ends_or_closes() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala) = sala_en_muestra();
    m.c.dejar_huella(
        &m.ana,
        &h(&m.env, 130),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(m.tk.balance(&m.tesoro), 0);

    // The museum closes it early: there is no longer an UMBRAL ABIERTO.
    m.c.cerrar_muestra(&museo, &sala);
    assert!(!m.c.expone_gratis(&sala, &m.ana));
    assert!(!m.c.expone_gratis(&sala, &museo));
    let antes = m.tk.balance(&museo);
    m.c.dejar_huella(
        &museo,
        &h(&m.env, 131),
        &true,
        &m.moneda,
        &(2 * USDC),
        &Some(sala.clone()),
    );
    assert_eq!(m.tk.balance(&museo), antes - 2 * USDC);
    assert_eq!(
        m.c.try_dejar_huella(
            &m.ana,
            &h(&m.env, 132),
            &true,
            &m.moneda,
            &MAX,
            &Some(sala.clone())
        ),
        Err(Ok(Error::NoAutorizado))
    );

    // A new show does not inherit the previous signature: Ana has to sign again.
    m.c.abrir_muestra(&sala, &1_100, &(1_100 + 3 * DIA_S), &2_000);
    assert!(m.c.expone_gratis(&sala, &museo));
    assert!(!m.c.expone_gratis(&sala, &m.ana));
    m.c.aceptar_muestra(&m.ana, &sala, &2, &1_100, &(1_100 + 3 * DIA_S), &2_000);
    assert!(m.c.expone_gratis(&sala, &m.ana));

    // Past the end date it stops being free.
    m.env
        .ledger()
        .with_mut(|l| l.timestamp = 1_100 + 3 * DIA_S + 1);
    assert!(!m.c.expone_gratis(&sala, &m.ana));
    assert!(!m.c.expone_gratis(&sala, &museo));
}

#[test]
fn artist_who_leaves_the_exhibition_no_longer_exhibits_for_free() {
    let (m, _museo, sala) = sala_en_muestra();
    m.c.salir_de_muestra(&m.ana, &sala);
    assert!(!m.c.expone_gratis(&sala, &m.ana));
    assert_eq!(
        m.c.try_dejar_huella(&m.ana, &h(&m.env, 140), &true, &m.moneda, &MAX, &Some(sala)),
        Err(Ok(Error::NoAutorizado))
    );
}

#[test]
fn room_fund_stays_whole_when_the_museum_exhibits_during_its_exhibition() {
    let (m, museo, sala) = sala_en_muestra();
    // The museum registers itself (as it used to, so the fund would pay) and there is fund to spare.
    cargar_fondo(&m, &museo, &sala, 3 * USDC);
    m.c.registrar_llegada(&sala, &museo);
    let antes = m.tk.balance(&museo);
    let paga_el_fondo = m.c.dejar_huella(
        &museo,
        &h(&m.env, 150),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    // It is free because it belongs to the show: the fund is not touched and the registration is not spent.
    assert!(!paga_el_fondo);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 3 * USDC);
    assert!(m.c.invitada(&sala, &museo));
    assert_eq!(m.tk.balance(&museo), antes);

    // A registered visitor who is not an artist of the show cannot exhibit; the fund
    // pays for their mark on a work of the show.
    m.c.registrar_llegada(&sala, &m.caro);
    assert!(!m.c.expone_gratis(&sala, &m.caro));
    let obra = m.c.id_de(&museo, &h(&m.env, 150));
    m.c.comentar(&m.caro, &h(&m.env, 151), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 2 * USDC);
    custodia_cierra(&m, &[&museo], &[&sala]);
}

// ---------- contrato-10: limits ----------

/// The digest of work number `n`, for tests that need more than 255.
fn digest_n(env: &Env, n: u32) -> BytesN<32> {
    let mut b = [7u8; 32];
    b[..4].copy_from_slice(&n.to_be_bytes());
    BytesN::from_array(env, &b)
}

#[test]
fn chain_never_exceeds_the_length_that_can_be_checked() {
    extern crate std;
    let m = mundo_spec();
    m.env.cost_estimate().budget().reset_unlimited();
    m.c.dejar_huella(&m.ana, &digest_n(&m.env, 0), &true, &m.moneda, &MAX, &None);
    let mut ids = std::vec![m.c.id_de(&m.ana, &digest_n(&m.env, 0))];
    // The first reply hangs from the work; from there, PROFUNDIDAD_MAX more below it.
    for n in 1..=(PROFUNDIDAD_MAX + 1) {
        let padre = ids.last().unwrap().clone();
        m.c.comentar(
            &m.beto,
            &digest_n(&m.env, n),
            &padre,
            &true,
            &m.moneda,
            &MAX,
        );
        ids.push(m.c.id_de(&m.beto, &digest_n(&m.env, n)));
    }
    let ultima = ids.last().unwrap().clone();
    let antes = m.tk.balance(&m.caro);
    assert_eq!(
        m.c.try_comentar(
            &m.caro,
            &digest_n(&m.env, 1_000),
            &ultima,
            &true,
            &m.moneda,
            &MAX
        ),
        Err(Ok(Error::CadenaMuyLarga))
    );
    assert_eq!(m.tk.balance(&m.caro), antes);
    // The last one can still be supported, and the work keeps accepting marks.
    m.c.apoyar(&m.caro, &ultima, &m.moneda, &USDC);
    m.c.comentar(
        &m.caro,
        &digest_n(&m.env, 1_001),
        &ids[0],
        &true,
        &m.moneda,
        &MAX,
    );
    // Moderating the first reply cuts the chain down to the very last one.
    m.c.moderar(&ids[1]);
    assert_eq!(
        m.c.try_apoyar(&m.caro, &ultima, &m.moneda, &USDC),
        Err(Ok(Error::Retirada))
    );
}

#[test]
fn exhibition_has_a_cap_of_free_works() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala) = sala_en_muestra();
    m.env.cost_estimate().budget().reset_unlimited();
    let colgar = |quien: &Address, n: u32| {
        m.c.dejar_huella(
            quien,
            &digest_n(&m.env, n),
            &true,
            &m.moneda,
            &MAX,
            &Some(sala.clone()),
        )
    };
    let museo_antes = m.tk.balance(&museo);
    let ana_antes = m.tk.balance(&m.ana);
    for n in 0..OBRAS_GRATIS_MAX {
        colgar(if n % 2 == 0 { &m.ana } else { &museo }, n);
    }
    assert_eq!(m.c.obras_gratis(&sala, &1), OBRAS_GRATIS_MAX);
    assert_eq!(m.tk.balance(&m.ana), ana_antes);
    assert_eq!(m.tk.balance(&museo), museo_antes);

    // From there on they can still exhibit, at the usual price and only up to what they accept.
    assert!(!m.c.expone_gratis(&sala, &m.ana));
    assert!(!m.c.expone_gratis(&sala, &museo));
    assert_eq!(
        m.c.try_dejar_huella(
            &m.ana,
            &digest_n(&m.env, 900),
            &true,
            &m.moneda,
            &0,
            &Some(sala.clone())
        ),
        Err(Ok(Error::PrecioSuperado))
    );
    colgar(&m.ana, 901);
    assert_eq!(m.tk.balance(&m.ana), ana_antes - 2 * USDC);
    assert_eq!(m.c.obras_gratis(&sala, &1), OBRAS_GRATIS_MAX);

    // The next show starts counting from zero.
    m.c.cerrar_muestra(&museo, &sala);
    let ahora = m.env.ledger().timestamp();
    m.c.abrir_muestra(&sala, &ahora, &(ahora + DIA_S), &2_000);
    assert_eq!(m.c.obras_gratis(&sala, &2), 0);
    assert!(m.c.expone_gratis(&sala, &museo));
    m.env.ledger().with_mut(|l| l.timestamp += 1);
    colgar(&museo, 902);
    assert_eq!(m.c.obras_gratis(&sala, &2), 1);
}

#[test]
fn works_go_up_for_free_from_30_days_before_the_exhibition() {
    use soroban_sdk::testutils::Ledger as _;
    let m = mundo_spec();
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    let (museo, sala) = sala_con_fondo(&m, 0);
    let desde = 1_000 + 31 * DIA_S;
    let hasta = desde + 7 * DIA_S;
    m.c.abrir_muestra(&sala, &desde, &hasta, &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &desde, &hasta, &2_000);

    // 31 days before: they can exhibit, but it costs the usual.
    assert!(!m.c.expone_gratis(&sala, &m.ana));
    assert!(!m.c.expone_gratis(&sala, &museo));
    let antes = m.tk.balance(&m.ana);
    let colgar = |n: u8| {
        m.c.dejar_huella(
            &m.ana,
            &h(&m.env, n),
            &true,
            &m.moneda,
            &MAX,
            &Some(sala.clone()),
        )
    };
    colgar(1);
    assert_eq!(m.tk.balance(&m.ana), antes - 2 * USDC);
    assert_eq!(m.c.obras_gratis(&sala, &1), 0);

    // Exactly 30 days before, it is free.
    m.env
        .ledger()
        .with_mut(|l| l.timestamp = desde - 30 * DIA_S);
    assert!(m.c.expone_gratis(&sala, &m.ana));
    colgar(2);
    assert_eq!(m.tk.balance(&m.ana), antes - 2 * USDC);
    assert_eq!(m.c.obras_gratis(&sala, &1), 1);
}

#[test]
fn on_testnet_there_is_no_wait_even_if_created_with_one() {
    use soroban_sdk::testutils::Ledger as _;
    let m = mundo();
    // On any other network the stored period counts.
    assert_eq!(m.c.plazo_aviso(), PLAZO);
    m.c.proponer_parte_autor(&5_000);
    assert_eq!(
        m.c.try_aplicar_parte_autor(),
        Err(Ok(Error::PlazoNoCumplido))
    );
    // On testnet, proposing and applying happen in the same moment.
    m.env.ledger().with_mut(|l| l.network_id = RED_DE_PRUEBA);
    assert_eq!(m.c.plazo_aviso(), 0);
    m.c.proponer_parte_autor(&6_000);
    m.c.aplicar_parte_autor();
    assert_eq!(m.c.parte_autor(), 6_000);
}

/// A registration not used yet can be repeated after a day: the arrival date changes and
/// it is still a single invitation, so the fund pays only one mark.
#[test]
fn arrival_saves_its_date_and_can_be_repeated_the_next_day() {
    use soroban_sdk::testutils::Ledger as _;
    let m = mundo();
    let (_, sala) = sala_con_fondo(&m, 100 * XLM);
    let ana = Address::generate(&m.env);
    assert_eq!(m.c.llegada(&sala, &ana), None);
    let t = m.env.ledger().timestamp();
    m.c.registrar_llegada(&sala, &ana);
    assert_eq!(m.c.llegada(&sala, &ana), Some(t));
    m.env.ledger().with_mut(|l| l.timestamp = t + DIA_S);
    assert_eq!(
        m.c.try_registrar_llegada(&sala, &ana),
        Err(Ok(Error::YaInvitada))
    );
    m.env.ledger().with_mut(|l| l.timestamp = t + DIA_S + 1);
    m.c.registrar_llegada(&sala, &ana);
    assert_eq!(m.c.llegada(&sala, &ana), Some(t + DIA_S + 1));
    assert!(m.c.invitada(&sala, &ana));
}

// The museum can revoke the approval of an artist.

#[test]
fn museum_revokes_and_the_artist_no_longer_joins_its_exhibitions() {
    extern crate std;
    use soroban_sdk::{
        testutils::{Events as _, Ledger as _},
        Event as _,
    };
    let (m, museo, sala, obra) = sala_con_obra();
    let yo = m.c.address.clone();
    let hasta = 1_000 + 7 * DIA_S;
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &hasta, &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &hasta, &2_000);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);

    m.c.revocar_artista(&sala, &m.ana);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![ArtistaRevocado {
            sala: sala.clone(),
            artista: m.ana.clone(),
            acuerdo_anulado: true
        }
        .to_xdr(&m.env, &yo)]
    );
    assert!(!m.c.aprobado(&sala, &m.ana));
    assert!(!m.c.acepto_muestra(&sala, &m.ana));
    // The show goes on for the other artists.
    assert_eq!(m.c.muestra(&sala).unwrap().hasta, hasta);

    // She cannot accept the current show again or name the room on new works.
    assert_eq!(
        m.c.try_aceptar_muestra(&m.ana, &sala, &1, &1_000, &hasta, &2_000),
        Err(Ok(Error::NoAutorizado))
    );
    assert_eq!(
        m.c.try_dejar_huella(
            &m.ana,
            &h(&m.env, 104),
            &true,
            &m.moneda,
            &MAX,
            &Some(sala.clone())
        ),
        Err(Ok(Error::NoAutorizado))
    );

    // Her works in the room go back to the usual split: 80 for the artist, nothing for the room.
    m.c.comentar(&m.caro, &h(&m.env, 103), &obra, &true, &m.moneda, &USDC);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 5 / 10 + USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), USDC * 2 / 10);

    // She does not enter the room's next show either.
    m.c.cerrar_muestra(&museo, &sala);
    m.env.ledger().with_mut(|l| l.timestamp = 2_000);
    let hasta = 2_000 + DIA_S;
    m.c.abrir_muestra(&sala, &2_000, &hasta, &2_000);
    assert_eq!(
        m.c.try_aceptar_muestra(&m.ana, &sala, &2, &2_000, &hasta, &2_000),
        Err(Ok(Error::NoAutorizado))
    );

    // If the museum approves her again, she signs again and she is in.
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &2, &2_000, &hasta, &2_000);
    assert!(m.c.acepto_muestra(&sala, &m.ana));
}

#[test]
fn revoking_an_artist_does_not_touch_what_was_credited() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    let hasta = 1_000 + 7 * DIA_S;
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &hasta, &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &hasta, &2_000);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &USDC);
    let custodia = m.tk.balance(&m.c.address);
    let tesoro = m.tk.balance(&m.tesoro);

    m.c.revocar_artista(&sala, &m.ana);

    // The balances, the money in the contract and the work stay as they were.
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 5 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), USDC * 2 / 10);
    assert_eq!(m.tk.balance(&m.c.address), custodia);
    assert_eq!(m.tk.balance(&m.tesoro), tesoro);
    let huella = m.c.obtener(&obra);
    assert_eq!(huella.sala, Some(sala.clone()));
    assert!(huella.activa);

    // Both withdraw what is theirs, as before.
    assert_eq!(m.c.cobrar(&m.ana, &m.moneda), USDC * 5 / 10);
    assert_eq!(m.c.cobrar(&museo, &m.moneda), USDC * 2 / 10);
    custodia_cierra(&m, &[&m.ana, &museo], &[&sala]);
}

#[test]
fn only_the_room_museum_revokes_artists() {
    use soroban_sdk::{
        testutils::{MockAuth, MockAuthInvoke},
        IntoVal,
    };
    let m = mundo();
    let (museo, sala) = sala_con_fondo(&m, 0);
    m.c.aprobar_artista(&sala, &m.caro);

    // Neither another person, nor the artist, nor the admin: the room is the museum's.
    for firma in [&m.beto, &m.caro, &m.admin] {
        m.env.mock_auths(&[MockAuth {
            address: firma,
            invoke: &MockAuthInvoke {
                contract: &m.c.address,
                fn_name: "revocar_artista",
                args: (sala.clone(), m.caro.clone()).into_val(&m.env),
                sub_invokes: &[],
            },
        }]);
        assert!(m.c.try_revocar_artista(&sala, &m.caro).is_err());
    }
    assert!(m.c.aprobado(&sala, &m.caro));

    // With the museum's signature it works, and it is the only one asked for.
    m.env.mock_all_auths();
    m.c.revocar_artista(&sala, &m.caro);
    assert_eq!(m.env.auths().len(), 1);
    assert_eq!(m.env.auths()[0].0, museo);
    assert!(!m.c.aprobado(&sala, &m.caro));
}

#[test]
fn revoking_someone_not_approved_fails() {
    extern crate std;
    use soroban_sdk::{testutils::Events as _, Event as _};
    let m = mundo();
    let (_museo, sala) = sala_con_fondo(&m, 0);
    let yo = m.c.address.clone();
    // A room that does not exist, and an artist the museum never approved.
    assert_eq!(
        m.c.try_revocar_artista(&h(&m.env, 252), &m.caro),
        Err(Ok(Error::SalaNoExiste))
    );
    assert_eq!(
        m.c.try_revocar_artista(&sala, &m.caro),
        Err(Ok(Error::NoExiste))
    );

    // Approved without an agreement: the notice says there was none to cancel.
    m.c.aprobar_artista(&sala, &m.caro);
    m.c.revocar_artista(&sala, &m.caro);
    assert_eq!(
        m.env.events().all().filter_by_contract(&yo),
        std::vec![ArtistaRevocado {
            sala: sala.clone(),
            artista: m.caro.clone(),
            acuerdo_anulado: false
        }
        .to_xdr(&m.env, &yo)]
    );
    // The second time there is nothing left to revoke.
    assert_eq!(
        m.c.try_revocar_artista(&sala, &m.caro),
        Err(Ok(Error::NoExiste))
    );
}

#[test]
fn revoking_voids_an_old_agreement_and_the_fund_keeps_paying_stamps_on_their_works() {
    use soroban_sdk::testutils::Ledger as _;
    let (m, museo, sala, obra) = sala_con_obra();
    let hasta = 1_000 + 7 * DIA_S;
    m.env.ledger().with_mut(|l| l.timestamp = 1_000);
    m.c.abrir_muestra(&sala, &1_000, &hasta, &2_000);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000, &hasta, &2_000);
    // An agreement from before contrato-7: the museum never approved it.
    m.env.as_contract(&m.c.address, || {
        m.env
            .storage()
            .persistent()
            .remove(&Clave::Aprobado(sala.clone(), m.ana.clone()))
    });
    assert!(m.c.acepto_muestra(&sala, &m.ana));
    m.c.revocar_artista(&sala, &m.ana);
    assert!(!m.c.acepto_muestra(&sala, &m.ana));

    // Her work stays in the room: the fund pays a guest's mark on it, with the usual split.
    cargar_fondo(&m, &museo, &sala, USDC);
    m.c.registrar_llegada(&sala, &m.beto);
    m.c.comentar(&m.beto, &h(&m.env, 102), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 0);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), USDC * 8 / 10);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);
    custodia_cierra(&m, &[&m.ana], &[&sala]);
}

// ---------- Fixes of the second review (contrato-11) ----------

/// Show in progress for 30 days with 35% for the room, Ana accepted it and exhibited
/// a work for free. Returns the museum, the room, the work and when the show ends.
fn muestra_con_obra_gratis() -> (Mundo, Address, BytesN<32>, BytesN<32>, u64) {
    let m = mundo_con(6_500);
    esperar(&m, 1_000_000);
    let (museo, sala) = sala_con_fondo(&m, 100 * XLM);
    let hasta = 1_000_000 + 30 * DIA_S;
    m.c.abrir_muestra(&sala, &1_000_000, &hasta, &3_500);
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000_000, &hasta, &3_500);
    m.c.dejar_huella(
        &m.ana,
        &h(&m.env, 1),
        &true,
        &m.moneda,
        &0,
        &Some(sala.clone()),
    );
    assert_eq!(m.tk.balance(&m.ana), 1_000 * XLM);
    let obra = m.c.id_de(&m.ana, &h(&m.env, 1));
    (m, museo, sala, obra, hasta)
}

/// H-18: leaving the show does not take the room's share away on a work that was
/// exhibited for free in it, whether the visitor or the museum's fund pays.
#[test]
fn leaving_the_exhibition_does_not_take_the_museum_share_of_free_works() {
    let (m, museo, sala, obra, hasta) = muestra_con_obra_gratis();
    let cada_uno = P_COMENTARIO * 35 / 100;
    m.c.salir_de_muestra(&m.ana, &sala);

    m.c.comentar(&m.caro, &h(&m.env, 2), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), cada_uno);
    assert_eq!(m.c.saldo(&museo, &m.moneda), cada_uno);
    m.c.registrar_llegada(&sala, &m.beto);
    m.c.comentar(&m.beto, &h(&m.env, 3), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 100 * XLM - P_COMENTARIO);
    // Also on a reply further down the chain.
    let respuesta = m.c.id_de(&m.beto, &h(&m.env, 3));
    m.c.comentar(&m.caro, &h(&m.env, 4), &respuesta, &true, &m.moneda, &MAX);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 3 * cada_uno);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 3 * cada_uno);

    // They cannot exhibit for free any more, and nothing changes for anyone after the show ends.
    let r = m.c.try_dejar_huella(
        &m.ana,
        &h(&m.env, 5),
        &true,
        &m.moneda,
        &MAX,
        &Some(sala.clone()),
    );
    assert_eq!(r, Err(Ok(Error::NoAutorizado)));
    esperar(&m, hasta - m.env.ledger().timestamp() + 1);
    m.c.comentar(&m.caro, &h(&m.env, 6), &obra, &true, &m.moneda, &MAX);
    assert_eq!(
        m.c.saldo(&m.ana, &m.moneda),
        3 * cada_uno + P_COMENTARIO * 65 / 100
    );
    assert_eq!(m.c.saldo(&museo, &m.moneda), 3 * cada_uno);
    custodia_cierra(&m, &[&m.ana, &museo], &[&sala]);
}

/// H-18: only the works exhibited for free stay committed. One the artist had already
/// paid to exhibit goes back to the usual split, and so does everything if the museum
/// itself revokes the artist or the show is another one.
#[test]
fn after_leaving_only_the_free_works_of_that_exhibition_stay_committed() {
    let (m, museo, sala, obra, hasta) = muestra_con_obra_gratis();
    let pagada = obra_en_sala(&m, &m.ana, 50, &sala);
    m.c.salir_de_muestra(&m.ana, &sala);
    m.c.comentar(&m.caro, &h(&m.env, 2), &pagada, &true, &m.moneda, &MAX);
    let usual = P_COMENTARIO * 65 / 100;
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), usual);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);

    // The museum revokes the artist: it gives up its share, as always.
    m.c.revocar_artista(&sala, &m.ana);
    m.c.comentar(&m.caro, &h(&m.env, 3), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 2 * usual);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);

    // Another show in the same room does not reach the works of the previous one.
    m.c.aprobar_artista(&sala, &m.ana);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000_000, &hasta, &3_500);
    m.c.cerrar_muestra(&museo, &sala);
    esperar(&m, 1);
    let ahora = m.env.ledger().timestamp();
    m.c.abrir_muestra(&sala, &ahora, &(ahora + DIA_S), &3_500);
    m.c.aceptar_muestra(&m.ana, &sala, &2, &ahora, &(ahora + DIA_S), &3_500);
    m.c.salir_de_muestra(&m.ana, &sala);
    m.c.comentar(&m.caro, &h(&m.env, 4), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 3 * usual);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 0);
}

/// H-18: who left and accepts again has a normal agreement, and leaving again does not
/// change the split either.
#[test]
fn leaving_returning_and_leaving_does_not_change_the_free_work_split() {
    let (m, museo, sala, obra, hasta) = muestra_con_obra_gratis();
    let cada_uno = P_COMENTARIO * 35 / 100;
    m.c.salir_de_muestra(&m.ana, &sala);
    m.c.aceptar_muestra(&m.ana, &sala, &1, &1_000_000, &hasta, &3_500);
    assert!(m.c.acepto_muestra(&sala, &m.ana));
    m.c.comentar(&m.caro, &h(&m.env, 2), &obra, &true, &m.moneda, &MAX);
    m.c.salir_de_muestra(&m.ana, &sala);
    m.c.comentar(&m.caro, &h(&m.env, 3), &obra, &true, &m.moneda, &MAX);
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), 2 * cada_uno);
    assert_eq!(m.c.saldo(&museo, &m.moneda), 2 * cada_uno);
}

/// H-19: the fund pays a registered person up to 7 days after their arrival, to the second.
/// Later on whoever signs pays and the mark does not say they were there.
#[test]
fn invitation_lasts_seven_days_from_the_arrival() {
    let (m, _museo, sala, obra, _) = muestra_con_obra_gratis();
    m.c.registrar_llegada(&sala, &m.beto);
    m.c.registrar_llegada(&sala, &m.caro);
    esperar(&m, 7 * DIA_S);
    assert!(m.c.invitada(&sala, &m.beto));
    m.c.comentar(&m.beto, &h(&m.env, 2), &obra, &true, &m.moneda, &MAX);
    assert!(m.c.obtener(&m.c.id_de(&m.beto, &h(&m.env, 2))).presencial);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM);

    esperar(&m, 1);
    assert!(!m.c.invitada(&sala, &m.caro));
    m.c.comentar(&m.caro, &h(&m.env, 3), &obra, &true, &m.moneda, &MAX);
    assert!(!m.c.obtener(&m.c.id_de(&m.caro, &h(&m.env, 3))).presencial);
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM - P_COMENTARIO);
    assert_eq!(m.c.fondo(&sala, &m.moneda), 100 * XLM - P_COMENTARIO);

    // If they come back and the museum registers them again, it is valid again.
    m.c.registrar_llegada(&sala, &m.caro);
    assert!(m.c.invitada(&sala, &m.caro));
    m.c.comentar(&m.caro, &h(&m.env, 4), &obra, &true, &m.moneda, &MAX);
    assert!(m.c.obtener(&m.c.id_de(&m.caro, &h(&m.env, 4))).presencial);
}

/// H-20: with the treasury frozen by the issuer, exhibiting, leaving a mark (paid by the
/// visitor or by the fund) and supporting keep working. Umbral's share waits in the
/// contract and is withdrawn when the account can receive again.
#[test]
fn frozen_treasury_stops_nobody() {
    use soroban_sdk::testutils::IssuerFlags;
    let mut m = mundo();
    let sac = m
        .env
        .register_stellar_asset_contract_v2(Address::generate(&m.env));
    sac.issuer().set_flag(IssuerFlags::RevocableFlag);
    let emisor = token::StellarAssetClient::new(&m.env, &sac.address());
    for cuenta in [&m.ana, &m.beto, &m.caro] {
        emisor.mint(cuenta, &(1_000 * XLM));
    }
    m.moneda = sac.address();
    m.tk = token::TokenClient::new(&m.env, &m.moneda);
    let precios = Precios {
        huella: P_HUELLA,
        comentario: P_COMENTARIO,
    };
    m.c.fijar_precios(&m.moneda, &precios);
    let (museo, sala) = sala_con_fondo(&m, 10 * XLM);
    let obra = obra_en_sala(&m, &m.ana, 50, &sala);
    emisor.set_authorized(&m.tesoro, &false);

    m.c.dejar_huella(&m.ana, &h(&m.env, 1), &true, &m.moneda, &MAX, &None);
    assert_eq!(m.c.saldo(&m.tesoro, &m.moneda), P_HUELLA);
    m.c.comentar(&m.caro, &h(&m.env, 2), &obra, &true, &m.moneda, &MAX);
    m.c.registrar_llegada(&sala, &m.beto);
    m.c.comentar(&m.beto, &h(&m.env, 3), &obra, &true, &m.moneda, &MAX);
    m.c.apoyar(&m.beto, &obra, &m.moneda, &APOYO);
    let para_ana = (2 * P_COMENTARIO + APOYO) * 30 / 100;
    let para_umbral = P_HUELLA + 2 * P_COMENTARIO + APOYO - para_ana;
    assert_eq!(m.c.saldo(&m.ana, &m.moneda), para_ana);
    assert_eq!(m.c.saldo(&m.tesoro, &m.moneda), para_umbral);
    assert_eq!(m.tk.balance(&m.tesoro), 0);
    // Whoever pays pays the same as always.
    assert_eq!(m.tk.balance(&m.caro), 1_000 * XLM - P_COMENTARIO);
    assert_eq!(m.tk.balance(&m.beto), 1_000 * XLM - APOYO);
    custodia_cierra(&m, &[&m.ana, &museo, &m.tesoro], &[&sala]);

    emisor.set_authorized(&m.tesoro, &true);
    m.c.cobrar(&m.tesoro, &m.moneda);
    assert_eq!(m.tk.balance(&m.tesoro), para_umbral);
    // From then on it is paid directly again.
    m.c.apoyar(&m.beto, &obra, &m.moneda, &APOYO);
    assert_eq!(m.c.saldo(&m.tesoro, &m.moneda), 0);
    custodia_cierra(&m, &[&m.ana, &museo], &[&sala]);
}

/// H-20: whoever pays signs a single transfer, to the contract and for the exact amount.
#[test]
fn payer_signs_a_single_transfer_for_the_exact_amount() {
    use soroban_sdk::{
        testutils::{AuthorizedFunction, AuthorizedInvocation},
        IntoVal, Symbol,
    };
    let (m, _museo, _sala, obra, _) = muestra_con_obra_gratis();
    m.c.comentar(&m.caro, &h(&m.env, 2), &obra, &true, &m.moneda, &MAX);
    let auths = m.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, m.caro);
    assert_eq!(
        auths[0].1.sub_invocations.as_slice(),
        &[AuthorizedInvocation {
            function: AuthorizedFunction::Contract((
                m.moneda.clone(),
                Symbol::new(&m.env, "transfer"),
                (m.caro.clone(), m.c.address.clone(), P_COMENTARIO).into_val(&m.env),
            )),
            sub_invocations: Default::default(),
        }]
    );
}

/// The same call, on a state where everything else is right, fails with somebody else's
/// signature and works with the right one: the signature is the only thing missing.
fn exige_firma(
    env: &Env,
    contrato: &Address,
    funcion: &str,
    args: soroban_sdk::Vec<Val>,
    buena: &Address,
) {
    use soroban_sdk::{
        testutils::{MockAuth, MockAuthInvoke},
        Symbol,
    };
    let llamar = |firma: &Address| {
        env.mock_auths(&[MockAuth {
            address: firma,
            invoke: &MockAuthInvoke {
                contract: contrato,
                fn_name: funcion,
                args: args.clone(),
                sub_invokes: &[],
            },
        }]);
        let r = env.try_invoke_contract::<Val, soroban_sdk::Error>(
            contrato,
            &Symbol::new(env, funcion),
            args.clone(),
        );
        env.mock_all_auths();
        r.is_ok()
    };
    assert!(
        !llamar(&Address::generate(env)),
        "{funcion} without its signature"
    );
    assert!(llamar(buena), "{funcion} with its signature");
}

/// H-21: every function that asks for a signature, tried with another account's signature.
#[test]
fn every_function_requires_the_right_signature() {
    use soroban_sdk::{vec, IntoVal};
    let m = mundo();
    let e = &m.env;
    let yo = &m.c.address;
    let si = |funcion: &str, args: soroban_sdk::Vec<Val>, buena: &Address| {
        exige_firma(e, yo, funcion, args, buena)
    };
    let museo = Address::generate(e);
    let semilla = h(e, 9);
    let precios = Precios {
        huella: P_HUELLA,
        comentario: P_COMENTARIO,
    };
    let nada = || vec![e];
    si(
        "fijar_precios",
        (m.moneda.clone(), precios).into_val(e),
        &m.admin,
    );
    si(
        "abrir_sala",
        (museo.clone(), semilla.clone()).into_val(e),
        &museo,
    );
    let sala = m.c.id_sala(&museo, &semilla);
    let hasta = 7 * DIA_S;
    si(
        "abrir_muestra",
        (sala.clone(), 0u64, hasta, 2_000u32).into_val(e),
        &m.admin,
    );
    si(
        "aprobar_artista",
        (sala.clone(), m.ana.clone()).into_val(e),
        &museo,
    );
    let acepta = (m.ana.clone(), sala.clone(), 1u32, 0u64, hasta, 2_000u32);
    si("aceptar_muestra", acepta.into_val(e), &m.ana);
    si(
        "salir_de_muestra",
        (m.ana.clone(), sala.clone()).into_val(e),
        &m.ana,
    );
    si(
        "revocar_artista",
        (sala.clone(), m.ana.clone()).into_val(e),
        &museo,
    );
    si(
        "registrar_llegada",
        (sala.clone(), m.beto.clone()).into_val(e),
        &museo,
    );
    si(
        "fijar_tope_fondo",
        (sala.clone(), m.moneda.clone(), XLM).into_val(e),
        &museo,
    );
    m.c.patrocinar(&m.caro, &sala, &m.moneda, &XLM);
    si(
        "retirar_fondo",
        (sala.clone(), m.moneda.clone(), XLM).into_val(e),
        &museo,
    );
    si(
        "cerrar_muestra",
        (museo.clone(), sala.clone()).into_val(e),
        &museo,
    );

    m.c.dejar_huella(&m.ana, &h(e, 1), &true, &m.moneda, &MAX, &None);
    m.c.dejar_huella(&m.ana, &h(e, 2), &true, &m.moneda, &MAX, &None);
    m.c.apoyar(&m.beto, &m.c.id_de(&m.ana, &h(e, 1)), &m.moneda, &APOYO);
    si(
        "cobrar",
        (m.ana.clone(), m.moneda.clone()).into_val(e),
        &m.ana,
    );
    si(
        "retirar",
        (m.ana.clone(), m.c.id_de(&m.ana, &h(e, 1))).into_val(e),
        &m.ana,
    );
    si(
        "moderar",
        (m.c.id_de(&m.ana, &h(e, 2)),).into_val(e),
        &m.admin,
    );
    si("quitar_moneda", (m.moneda.clone(),).into_val(e), &m.admin);

    si("proponer_parte_autor", (4_000u32,).into_val(e), &m.admin);
    si("proponer_tesoro", (m.caro.clone(),).into_val(e), &m.admin);
    esperar(&m, PLAZO);
    si("aplicar_parte_autor", nada(), &m.admin);
    si("aplicar_tesoro", nada(), &m.admin);
    si("proponer_admin", (m.beto.clone(),).into_val(e), &m.admin);
    si(
        "cancelar_propuesta",
        (TipoCambio::Admin,).into_val(e),
        &m.admin,
    );
    m.c.proponer_admin(&m.beto);
    esperar(&m, PLAZO);
    // The new admin signs it, not the one leaving.
    si("aplicar_admin", nada(), &m.beto);
    let hash = e.deployer().upload_contract_wasm(WASM_UMBRAL);
    si("proponer_actualizacion", (hash,).into_val(e), &m.beto);
    esperar(&m, PLAZO);
    si("aplicar_actualizacion", nada(), &m.beto);
}

/// H-21: the five functions that take a payment. They fail with another account's signature,
/// and also when the payer signed only the transfer and not the call itself.
#[test]
fn every_payment_requires_the_payers_signature() {
    use soroban_sdk::{
        testutils::{MockAuth, MockAuthInvoke},
        IntoVal, Symbol,
    };
    let m = mundo();
    let e = &m.env;
    let (_museo, sala) = sala_con_fondo(&m, 0);
    m.c.dejar_huella(&m.ana, &h(e, 1), &true, &m.moneda, &MAX, &None);
    let obra = m.c.id_de(&m.ana, &h(e, 1));
    let paga = m.caro.clone();
    let yo = &m.c.address;
    let moneda = m.moneda.clone();
    let mas = 2 * P_COMENTARIO;
    let sin_sala: Option<BytesN<32>> = None;
    let casos: [(&str, soroban_sdk::Vec<Val>, i128); 5] = [
        (
            "dejar_huella",
            (paga.clone(), h(e, 2), true, moneda.clone(), MAX, sin_sala).into_val(e),
            P_HUELLA,
        ),
        (
            "comentar",
            (
                paga.clone(),
                h(e, 3),
                obra.clone(),
                true,
                moneda.clone(),
                MAX,
            )
                .into_val(e),
            P_COMENTARIO,
        ),
        (
            "comentar_con_monto",
            (
                paga.clone(),
                h(e, 4),
                obra.clone(),
                true,
                moneda.clone(),
                mas,
            )
                .into_val(e),
            mas,
        ),
        (
            "apoyar",
            (paga.clone(), obra.clone(), moneda.clone(), APOYO).into_val(e),
            APOYO,
        ),
        (
            "patrocinar",
            (paga.clone(), sala.clone(), moneda.clone(), XLM).into_val(e),
            XLM,
        ),
    ];
    for (funcion, args, monto) in casos {
        let transferencia = [MockAuthInvoke {
            contract: &moneda,
            fn_name: "transfer",
            args: (paga.clone(), yo.clone(), monto).into_val(e),
            sub_invokes: &[],
        }];
        let entera = MockAuthInvoke {
            contract: yo,
            fn_name: funcion,
            args: args.clone(),
            sub_invokes: &transferencia,
        };
        let llamar = |firma: &Address, invoke: &MockAuthInvoke| {
            e.mock_auths(&[MockAuth {
                address: firma,
                invoke,
            }]);
            e.try_invoke_contract::<Val, soroban_sdk::Error>(
                yo,
                &Symbol::new(e, funcion),
                args.clone(),
            )
            .is_ok()
        };
        let antes = m.tk.balance(&paga);
        assert!(!llamar(&m.beto, &entera), "{funcion} signed by another");
        assert!(
            !llamar(&paga, &transferencia[0]),
            "{funcion} with only the transfer signed"
        );
        assert_eq!(m.tk.balance(&paga), antes);
        assert!(llamar(&paga, &entera), "{funcion} with its signature");
        assert_eq!(m.tk.balance(&paga), antes - monto);
    }
}

/// Random operations on two rooms: after each one the contract holds exactly what it
/// owes and no money appears or disappears.
#[test]
fn random_operations_custody_always_adds_up() {
    extern crate std;
    use std::vec::Vec as V;
    let mut s: u64 = 0xA0D1_7071;
    let mut ok = [0u32; 14];
    for _ in 0..30 {
        let m = mundo_de_caso(6_500);
        m.env.cost_estimate().budget().reset_unlimited();
        esperar(&m, 1_000_000);
        let museos: V<Address> = (0..2).map(|_| Address::generate(&m.env)).collect();
        for x in &museos {
            token::StellarAssetClient::new(&m.env, &m.moneda).mint(x, &(1_000 * XLM));
        }
        let salas: V<BytesN<32>> = museos
            .iter()
            .map(|x| m.c.abrir_sala(x, &h(&m.env, 9)))
            .collect();
        let gente = [&m.ana, &m.beto, &m.caro, &museos[0], &museos[1]];
        let mut ids: V<BytesN<32>> = V::new();
        for n in 1..=80u32 {
            let r = (azar(&mut s) >> 7) as usize;
            let (k, q, i) = (r % 14, gente[(r >> 8) % 5], (r >> 12) % 2);
            let sala = &salas[i];
            let monto = 1 + (azar(&mut s) % (12 * XLM as u64)) as i128;
            let ahora = m.env.ledger().timestamp();
            let digest = digest_n(&m.env, n);
            let alguna = |ids: &V<BytesN<32>>| ids.get((r >> 20) % ids.len().max(1)).cloned();
            let bien = match k {
                0 => {
                    let en = (r & 0x10000 != 0).then(|| sala.clone());
                    m.c.try_dejar_huella(q, &digest, &true, &m.moneda, &MAX, &en)
                        .is_ok()
                }
                1 | 2 => alguna(&ids).is_some_and(|p| {
                    let pago = P_COMENTARIO + monto;
                    m.c.try_comentar_con_monto(q, &digest, &p, &true, &m.moneda, &pago)
                        .is_ok()
                }),
                3 => alguna(&ids).is_some_and(|p| m.c.try_apoyar(q, &p, &m.moneda, &monto).is_ok()),
                4 => m.c.try_cobrar(q, &m.moneda).is_ok(),
                5 => m.c.try_patrocinar(q, sala, &m.moneda, &monto).is_ok(),
                6 => m.c.try_retirar_fondo(sala, &m.moneda, &monto).is_ok(),
                7 => {
                    let tope = monto % (4 * XLM);
                    m.c.try_fijar_tope_fondo(sala, &m.moneda, &tope).is_ok()
                }
                8 => m.c.try_registrar_llegada(sala, q).is_ok(),
                9 => {
                    let bps = (monto % 4_001) as u32;
                    m.c.try_abrir_muestra(sala, &ahora, &(ahora + 5 * DIA_S), &bps)
                        .is_ok()
                }
                10 => {
                    m.c.aprobar_artista(sala, q);
                    m.c.muestra(sala).is_some_and(|x| {
                        let (n, bps) = (x.numero, x.parte_sala_bps);
                        m.c.try_aceptar_muestra(q, sala, &n, &x.desde, &x.hasta, &bps)
                            .is_ok()
                    })
                }
                11 => m.c.try_salir_de_muestra(q, sala).is_ok(),
                12 => m.c.try_revocar_artista(sala, q).is_ok(),
                _ => {
                    esperar(&m, DIA_S);
                    r & 0x40000 != 0 || m.c.try_cerrar_muestra(&museos[i], sala).is_ok()
                }
            };
            if bien {
                ok[k] += 1;
                if k < 3 {
                    ids.push(m.c.id_de(q, &digest));
                }
            }
            custodia_cierra(&m, &gente, &[&salas[0], &salas[1]]);
            let total: i128 = gente.iter().map(|x| m.tk.balance(x)).sum::<i128>()
                + m.tk.balance(&m.c.address)
                + m.tk.balance(&m.tesoro);
            assert_eq!(total, 5_000 * XLM);
        }
    }
    // Every kind of operation went through at least once.
    assert!(ok.iter().all(|n| *n > 0), "{ok:?}");
}
