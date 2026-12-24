// Cuentas claras: what each thing costs, who pays it and where it goes. Prices and the artist's share
// outside an exhibition are read live from the contract; until they arrive (or if the network does not answer)
// the values in force today are shown.
import { useEffect, useState } from "react";
import { obras } from "./base";
import { CONTRATO_ID, FONDO_DE_SALA_VISIBLE, MONEDA_ID, RED, UNIDAD, XLM_ID } from "./config";
import { plata } from "./comun";
import { PRECIO_EXPONER_USD, PRECIO_HUELLA_USD, REPARTO_EJEMPLO as R } from "./reparto";
import { cambiosPendientes, encuentros, leerGobierno, preciosVigentes, repartoVigente, topesDeSalas } from "./umbral";
import { textoCambio, textoFirmas, textoTope, ULTIMO_CAMBIO, type CambioPendiente } from "./avisos-red";
import "./Cuentas.css";

/** Shown as "5 USDC", "1,75 USDC". */
const usdc = (x: number) =>
  `${x.toLocaleString("es-AR", { minimumFractionDigits: Number.isInteger(x) ? 0 : 2, maximumFractionDigits: 2 })} USDC`;
const aNumero = (minimas: bigint) => Number(minimas) / Number(UNIDAD);

export function Cuentas() {
  const [autor, setAutor] = useState(65);
  const [tesoro, setTesoro] = useState<string | null>(null);
  const [precio, setPrecio] = useState({ huella: PRECIO_HUELLA_USD, exponer: PRECIO_EXPONER_USD });
  const [prueba, setPrueba] = useState<{ huella: bigint; exponer: bigint } | null>(null);
  const [numeros, setNumeros] = useState<{ obras: number; huellas: number } | null>(null);
  const [error, setError] = useState(false);
  const [cambios, setCambios] = useState<CambioPendiente[] | null>(null);
  const [firmas, setFirmas] = useState<number | null>(null);
  const [topes, setTopes] = useState<{ nombre: string; texto: string }[] | null>(null);

  useEffect(() => {
    repartoVigente()
      .then((r) => {
        setAutor(r.autor);
        setTesoro(r.tesoro);
      })
      .catch(() => setError(true));
    preciosVigentes(MONEDA_ID)
      .then((p) => setPrecio({ huella: aNumero(p.continuar), exponer: aNumero(p.huella) }))
      .catch(() => setError(true));
    preciosVigentes(XLM_ID)
      .then((p) => setPrueba({ huella: p.continuar, exponer: p.huella }))
      .catch(() => undefined);
    cambiosPendientes()
      .then(setCambios)
      .catch(() => setError(true));
    leerGobierno()
      .then((g) => setFirmas(g.firmas))
      .catch(() => undefined);
    encuentros()
      .then(async (lista) => {
        const t = await topesDeSalas(lista.map((e) => e.sala), MONEDA_ID);
        // Only the rooms with money loaded: the empty ones would all say the same.
        setTopes(
          lista
            .map((e, i) => ({ nombre: e.nombre, ...t[i] }))
            .filter((x) => x.fondo > 0n)
            .map((x) => ({ nombre: x.nombre, texto: textoTope(x.tope, x.fondo, (m) => plata(m, "USDC")) })),
        );
      })
      .catch(() => undefined);
    obras("nuevas")
      .then((o) => setNumeros({ obras: o.length, huellas: o.reduce((s, h) => s + (h.respuestas_publicadas ?? 0), 0) }))
      .catch(() => setError(true));
  }, []);

  const h = precio.huella;
  const enMuestra = [
    { quien: "el museo", pct: R.institucion },
    { quien: "el artista", pct: R.artista },
    { quien: "UMBRAL", pct: R.umbral },
  ];
  const enColeccion = [
    { quien: "quien hizo la obra", pct: autor },
    { quien: "UMBRAL", pct: 100 - autor },
  ];

  return (
    <section className="hoja cuentas">
      <p className="rotulo">Cuentas claras</p>
      <h1 className="titulo">Cuánto cuesta y a dónde va</h1>
      <p className="sub">
        En UMBRAL se paga en USDC, el dólar digital que emite la empresa Circle: 1 USDC equivale a 1 dólar. Lo elegimos
        porque es el más usado en Stellar, la red donde funciona UMBRAL. Cada pago queda en un registro público que
        cualquiera puede revisar, y los precios de esta página se leen en vivo de ese registro.
      </p>
      {error && <p className="aviso-error" role="alert">No pudimos leer todo del registro. Te mostramos los valores de hoy; probá de nuevo en un rato.</p>}

      <h2 className="h3">Quién paga qué</h2>
      <ul className="cuentas-roles">
        <li>
          <p className="cuentas-rol">Si sos artista</p>
          <b className="cuentas-cifra">{usdc(precio.exponer)}</b>
          <p>Para exponer una obra, una sola vez. Guarda tu obra con su registro público, su ficha de obra y su etiqueta de obra, la tarjeta con el QR.</p>
          <p className="cuentas-chico">En la exposición de un museo que te invitó, exponer es gratis.</p>
        </li>
        <li>
          <p className="cuentas-rol">Si vas a mirar</p>
          <b className="cuentas-cifra">Gratis</b>
          <p>Entrar, mirar y llevarte la moneda Estuve ahí.</p>
          <p className="cuentas-chico">Si una obra te mueve algo, dejás tu huella, unas palabras y {usdc(h)} o más.</p>
        </li>
        <li>
          <p className="cuentas-rol">Si sos un museo</p>
          <b className="cuentas-cifra">Gratis</b>
          <p>Sumarte no cuesta nada.</p>
          <p className="cuentas-chico">Te llevás el {R.institucion}% de cada huella que dejan en tu exposición. Vos y los artistas que invites exponen gratis en ella.</p>
        </li>
      </ul>

      <h2 className="h3">A dónde van los {usdc(h)} de cada huella</h2>
      <div className="cuentas-caso">
        <h3>En la exposición de un museo</h3>
        <div className="cuentas-barra" role="img" aria-label={enMuestra.map((p) => `${p.pct}% para ${p.quien}`).join(", ")}>
          {enMuestra.map((p) => (
            <span key={p.quien} style={{ flexGrow: p.pct }}>
              <b>{p.pct}%</b>
              <span>{usdc((h * p.pct) / 100)} para {p.quien}</span>
            </span>
          ))}
        </div>
        <p className="cuentas-chico">El museo pone la sala y trae a la gente, por eso se lleva lo mismo que el artista. Solo pasa si el artista acepta la exposición con su firma.</p>
      </div>
      <div className="cuentas-caso">
        <h3>En la colección, fuera de una exposición</h3>
        <div className="cuentas-barra" role="img" aria-label={enColeccion.map((p) => `${p.pct}% para ${p.quien}`).join(", ")}>
          {enColeccion.map((p) => (
            <span key={p.quien} style={{ flexGrow: p.pct }}>
              <b>{p.pct}%</b>
              <span>{usdc((h * p.pct) / 100)} para {p.quien}</span>
            </span>
          ))}
        </div>
        <p className="cuentas-chico">Cuando alguien deja su huella en tu obra desde la web, sin exposición de por medio.</p>
      </div>
      <p className="cuentas-chico">
        Los {usdc(precio.exponer)} de exponer una obra van completos a UMBRAL: sostienen la web, el registro y la moneda que se regala a cada visitante.
      </p>

      {prueba && (
        <p className="cuentas-prueba">
          Esto es una demostración: también podés pagar con saldo de prueba, que es gratis. Exponer una obra cuesta {plata(prueba.exponer, "XLM")} y dejar una huella {plata(prueba.huella, "XLM")}.
        </p>
      )}

      {numeros && (
        <p>Hoy hay <b>{numeros.obras}</b> obras en la colección y <b>{numeros.huellas}</b> huellas publicadas.</p>
      )}
      <p className="cuentas-enlaces">
        <a href={`${RED.explorador}/contract/${CONTRATO_ID}`} target="_blank" rel="noopener noreferrer">Ver el registro público ↗</a>
        {tesoro && (
          <a href={`${RED.explorador}/account/${tesoro}`} target="_blank" rel="noopener noreferrer">Ver la cuenta de UMBRAL ↗</a>
        )}
      </p>

      <h2 className="h3">Reglas que se cumplen solas</h2>
      <ul className="cuentas-reglas">
        <li>Lo que junta un artista solo lo retira el artista, con su firma.</li>
        {FONDO_DE_SALA_VISIBLE && <li>El fondo de una sala solo lo retira su museo.</li>}
        <li>Nadie puede meter una obra en una exposición sin que el artista acepte.</li>
        <li>La parte del artista nunca baja del 30%.</li>
      </ul>

      {FONDO_DE_SALA_VISIBLE && topes && (
        <>
          <h2 className="h3">El fondo de cada sala</h2>
          <p className="cuentas-chico">
            Un museo puede cargar un fondo para pagar las huellas de quienes invita. Lo máximo que paga por huella lo decide el museo:
            si un precio sube, el fondo espera a que el museo lo acepte. Si alguien deja más, la diferencia la pone esa persona.
          </p>
          {topes.length === 0 ? (
            <p>Hoy ninguna sala tiene un fondo cargado, así que cada persona paga su huella.</p>
          ) : (
            <ul className="cuentas-avisos">
              {topes.map((t) => (
                <li key={t.nombre}><span>{t.nombre}</span>{t.texto}</li>
              ))}
            </ul>
          )}
        </>
      )}

      <h2 className="h3">Cambios anunciados</h2>
      <p>Cambiar el sistema, la parte del artista fuera de una exposición o las cuentas de UMBRAL se anuncia primero en el registro público, y aparece acá con su fecha. Los precios cambian en el momento, y esta página muestra siempre los de hoy. {textoFirmas(firmas)}</p>
      {cambios === null ? (
        <p className="cuentas-chico">Leyendo el registro…</p>
      ) : cambios.length === 0 ? (
        <p>Hoy no hay ningún cambio anunciado.</p>
      ) : (
        <ul className="cuentas-avisos">
          {cambios.map((c) => (
            <li key={`${c.contrato}-${c.tipo}`}>{textoCambio(c)}</li>
          ))}
        </ul>
      )}
      <p className="cuentas-chico">
        Último cambio aplicado, el {ULTIMO_CAMBIO.fecha}: {ULTIMO_CAMBIO.que}{" "}
        <a href={`${RED.explorador}/tx/${ULTIMO_CAMBIO.comprobante}`} target="_blank" rel="noopener noreferrer">Ver el comprobante ↗</a>
      </p>
    </section>
  );
}
