// The screens, in demo order: home page → works → work page (continue, support) → open → collect.
import { abiertoDe } from "./VitrinaAbierto";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { audioValido, fotoValida } from "./archivos";
import { borrarRetirada, cambiarFavorito, favoritosDe, urlAudio, urlFoto, urlTarjeta, type Huella, type Orden, enElCielo } from "./base";
import { enlaceTx, ir, mensajeError, monedaDe, MONEDAS, nombreMoneda, palabras, plata, type Moneda } from "./comun";
import Constelacion from "./Constelacion";
import AvisoPlaca from "./AvisoPlaca";
import { placaFirmada } from "./placa-firma";
import { RED, UNIDAD } from "./config";
import Reproductor from "./Reproductor";
import { textoReparto, type RepartoObra } from "./reparto";
import { quienPagaExponer, salaParaElContrato } from "./exponer-en-sala";
import { aTexto, leerMonto, repartirMonto } from "./monto-huella";
import "./Formularios.css";
import "./Obra.css";
import { nuevaSal, PagoSinConfirmar } from "./sin-red";
import { esDelCelular } from "./passkey-disponible";
import type { Derechos, Documento, Firmar } from "./umbral";
import { Movible } from "./Movible";
import { SelloVivo } from "./SelloVivo";
import { Acompanaron } from "./Acompanaron";
import { esObraFisica } from "./fisica";
import { constelacionPrimero, obrasPrimero, ORDEN_INICIAL } from "./adelanto";
import { Cargando } from "./Cargando";
import { PortadaFoto } from "./PortadaFoto";
import { CartelaEnSala } from "./Cartela";
import { codigoCorto } from "./placa-firma";
import { SITIO } from "./titulos";

// What talks to the network (stellar-sdk and the wallet) downloads only when it is needed:
// The sky and the work page are drawn without waiting for it.
const red = () => import("./umbral");
/** Waits until the page has finished loading and the browser is idle. */
const enCalma = () =>
  new Promise<void>((listo) => {
    const esperar = () => ("requestIdleCallback" in window ? requestIdleCallback(() => listo(), { timeout: 2500 }) : setTimeout(listo, 1200));
    if (document.readyState === "complete") esperar();
    else addEventListener("load", esperar, { once: true });
  });
/** For what is read from the network when a screen opens (prices, split, seal): the contract client
 *  downloads after the work is shown, so it does not compete with the photo. What the person triggers uses `red()`. */
const redLuego = () => enCalma().then(red);
const acciones = () => import("./acciones");
const firmar: Firmar = async (xdr, cuenta) => (await import("./billetera")).firmar(xdr, cuenta);

export type Sesion = { cuenta: string | null; moneda: Moneda; cambiarMoneda: (m: Moneda) => void; entrar: () => Promise<string | null> };

/** State of an action with a payment: what is happening now, the error or the final receipt. */
function useAccion() {
  const [paso, setPaso] = useState("");
  const [error, setError] = useState("");
  const [hecho, setHecho] = useState<{ enlace: string } | null>(null);
  const ocupado = paso !== "";
  async function correr(f: (avance: (t: string) => void) => Promise<{ enlace: string } | void>) {
    setError("");
    setHecho(null);
    setPaso("Preparando…");
    try {
      const r = await f(setPaso);
      if (r) setHecho(r);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setPaso("");
    }
  }
  return { paso, error, hecho, ocupado, correr, setError };
}

/** After leaving a stamp: a small invitation to say how it went. */
const OPINAR = <a className="opinar" href="/opinion?desde=huella">Contanos qué te pareció</a>;

function Estado({ a, listo, opinar }: { a: ReturnType<typeof useAccion>; listo: string; opinar?: boolean }) {
  return (
    <div className="estado" role="status" aria-live="polite">
      {a.paso && <p>{a.paso}</p>}
      {a.error && <p className="error">{a.error}</p>}
      {a.hecho && (
        <p>
          {listo}{" "}
          {a.hecho.enlace && (
            <a href={a.hecho.enlace} target="_blank" rel="noopener noreferrer">
              Ver el comprobante ↗
            </a>
          )}
          {opinar && <> · {OPINAR}</>}
        </p>
      )}
    </div>
  );
}

type Precios = { huella: bigint; continuar: bigint };

const CLAVE_PRECIOS = "umbral-precios";
/** The last price read in this browser. */
function preciosGuardados(moneda: string): Precios | null {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE_PRECIOS) ?? "{}")[moneda];
    return g ? { huella: BigInt(g.huella), continuar: BigInt(g.continuar) } : null;
  } catch {
    return null;
  }
}
function guardarPrecios(moneda: string, p: Precios) {
  try {
    const todos = JSON.parse(localStorage.getItem(CLAVE_PRECIOS) ?? "{}");
    todos[moneda] = { huella: String(p.huella), continuar: String(p.continuar) };
    localStorage.setItem(CLAVE_PRECIOS, JSON.stringify(todos));
  } catch {
    // No place to store it: next time it is read again.
  }
}

/** Prices in the currency used to pay and, as a reference, in USDC: the price is always stated in USDC.
 *  `precios` is what the contract says now (that is what is signed). `conocidos` is that or, until it arrives,
 *  the last thing read in this browser: it is used to show the price without waiting. */
function usePrecios(moneda: string) {
  const [leidos, setLeidos] = useState<{ moneda: string; precios: Precios } | null>(null);
  const [enUsdc, setEnUsdc] = useState<Precios | null>(() => preciosGuardados(MONEDAS[0].id));
  const [fallo, setFallo] = useState("");
  const guardados = useMemo(() => preciosGuardados(moneda), [moneda]);
  useEffect(() => {
    let vivo = true;
    redLuego()
      .then((r) => r.preciosVigentes(moneda))
      .then((p) => {
        guardarPrecios(moneda, p);
        if (vivo) {
          setLeidos({ moneda, precios: p });
          setFallo("");
        }
      })
      .catch(() => vivo && setFallo(moneda));
    // If the reference cannot be read, only what is paid is shown.
    redLuego()
      .then((r) => r.preciosVigentes(MONEDAS[0].id))
      .then((p) => {
        guardarPrecios(MONEDAS[0].id, p);
        if (vivo) setEnUsdc(p);
      })
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [moneda]);
  const precios = leidos?.moneda === moneda ? leidos.precios : null;
  return { precios, conocidos: precios ?? guardados, enUsdc, error: fallo === moneda && !precios };
}

/** "5 USDC", or "5 USDC (50 en saldo de prueba)" if paying with another currency: first the price in USDC, then what leaves the account. */
function precioEnUsdc(pago: bigint, codigo: string, usdc?: bigint) {
  return codigo === "USDC" || usdc === undefined ? plata(pago, codigo) : `${plata(usdc, "USDC")} (${plata(pago, codigo)})`;
}

/** Cuts a text at the last whole word before `n` letters. */
const recorte = (t: string, n: number) => {
  const limpio = t.replace(/\s+/g, " ").trim();
  if (limpio.length <= n) return limpio;
  const corte = limpio.slice(0, n);
  return `${corte.slice(0, Math.max(corte.lastIndexOf(" "), n * 0.6)).replace(/[,.;:]$/, "")}…`;
};

/** How the payment to this work is split today, in %, read from the network. `null` while it loads or if it fails. */
/** `aporte`: a contribution does not go through the exhibition; it is always split like a stamp outside it. */
function useRepartoNumeros(obra: Huella, aporte = false) {
  const [r, setR] = useState<RepartoObra | null>(null);
  const sala = aporte ? null : obra.sala;
  useEffect(() => {
    let vivo = true;
    red()
      .then((u) => u.repartoDeObra(sala, obra.artista || obra.autor, obra.raiz ?? obra.id))
      .then((x) => vivo && setR(x))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [sala, obra.artista, obra.autor, obra.raiz, obra.id]);
  return r;
}

/** The split sentence for the payment form. While it is read from the network, the general sentence. */
function useRepartoDeObra(obra: Huella, aporte = false) {
  const r = useRepartoNumeros(obra, aporte);
  return r ? textoReparto(r) : "Una parte va directo a quien hizo la obra.";
}

/** What is used to pay. It goes in each payment form, not in the menu. */
function ElegirMoneda({ sesion }: { sesion: Sesion }) {
  if (esDelCelular(sesion.cuenta)) return null;
  return (
    <label className="campo moneda-pago">
      <span>Pagar con</span>
      <select value={sesion.moneda.id} onChange={(e) => sesion.cambiarMoneda(monedaDe(e.target.value))}>
        {MONEDAS.map((m) => (
          <option key={m.id} value={m.id}>{nombreMoneda(m.codigo)}</option>
        ))}
      </select>
    </label>
  );
}

function BotonEntrar({ sesion, texto, boton = "Entrar" }: { sesion: Sesion; texto: string; boton?: string }) {
  return (
    <div className="pedir-cuenta">
      <p>{texto}</p>
      <button className="btn lleno" onClick={() => sesion.entrar()}>
        {boton}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- Cielo

export function Cielo() {
  // No ordering by number of stamps: the number does not measure a work's value.
  const orden: Orden = ORDEN_INICIAL;
  const [lista, setLista] = useState<Huella[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let vivo = true;
    obrasPrimero(orden)
      .then((l) => vivo && (setLista(l), setError("")))
      .catch((e) => vivo && setError(mensajeError(e)));
    return () => {
      vivo = false;
    };
  }, [orden]);

  return (
    <section className="hoja">
      <p className="rotulo">La colección</p>
      <h1 className="titulo">Obras expuestas</h1>
      <p className="sub">Cada obra está en un UMBRAL ABIERTO, la exposición que arma un museo, una galería o la Bienal. Tocá una para verla y dejarle tu huella.</p>
      <p>
        <a className="btn" href="/umbral-abierto">Ver los UMBRAL ABIERTO</a>
      </p>
      {error && <p className="error">{error}</p>}
      {!lista && !error && <Cargando texto="Cargando las obras…" />}
      {lista?.length === 0 && (
        <div className="vacio">
          <p>Todavía no hay obras. La primera puede ser la tuya.</p>
          <button className="btn lleno" onClick={() => ir("/abrir")}>
            Subí lo tuyo
          </button>
        </div>
      )}
      <ul className="obras">
        {lista?.map((o, i) => (
          <li key={o.id}>
            <a href={`/obra/${o.id}`} className="tarjeta">
              {o.foto_ruta ? (
                <Movible>
                <img
                  src={urlTarjeta(o.id, o.foto_ruta)}
                  alt=""
                  loading={i < 2 ? "eager" : "lazy"}
                  fetchPriority={i < 2 ? "high" : "auto"}
                  onError={(e) => {
                    // If the thumbnail fails, fall back to the signed photo.
                    const firmada = urlFoto(o.foto_ruta ?? "");
                    if (e.currentTarget.src !== firmada) e.currentTarget.src = firmada;
                  }}
                />
                </Movible>
              ) : (
                <span className="sin-foto" aria-hidden="true">
                  <svg viewBox="-20 -20 40 40">
                    <circle r="7" />
                  </svg>
                </span>
              )}
              <span className="titulo">{o.titulo}</span>
              <span className="autor">{o.nombre}</span>
              <span className="huellas">
                {o.respuestas_publicadas} {o.respuestas_publicadas === 1 ? "huella" : "huellas"}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------- A work's page

export function Ficha({ id, sesion, desdePlaca, dejar }: { id: string; sesion: Sesion; desdePlaca?: { firma: string }; dejar?: boolean }) {
  // Arrival from the label: it is checked that whoever exhibited the work signed it.
  const [placaOk, setPlacaOk] = useState<boolean | null>(null);
  const [datos, setDatos] = useState<{ obra: Huella | null; huellas: Huella[] } | null>(null);
  const [error, setError] = useState("");
  const [elegida, setElegida] = useState(id);
  const [vuelta, setVuelta] = useState(0);
  const [publicada, setPublicada] = useState<string | null>(null); // "" = published with no link to the receipt
  const [sello, setSello] = useState<{ obra: string; museo: string } | null>(null);
  const salaObra = datos?.obra?.sala ?? null;
  const idObra = datos?.obra?.id ?? null;

  const autorObra = datos?.obra?.autor ?? null;
  const digestObra = datos?.obra?.digest ?? null;
  const firmaPlaca = desdePlaca?.firma ?? null;
  useEffect(() => {
    if (firmaPlaca === null || !idObra || !autorObra || !digestObra) return;
    let vivo = true;
    placaFirmada({ id: idObra, autor: autorObra, digest: digestObra }, firmaPlaca).then((ok) => vivo && setPlacaOk(ok));
    return () => {
      vivo = false;
    };
  }, [firmaPlaca, idObra, autorObra, digestObra]);

  // Presence seal: the work was opened by a room's invitation and its fund paid (read from the contract).
  useEffect(() => {
    if (!salaObra || !idObra) return;
    let vivo = true;
    redLuego()
      .then((r) => Promise.all([r.pagadaPorSala(idObra), r.museoDe(salaObra)]))
      .then(([pagada, museo]) => vivo && pagada && museo && setSello({ obra: idObra, museo }))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [salaObra, idObra]);

  useEffect(() => {
    let vivo = true;
    constelacionPrimero(id)
      .then((d) => vivo && (setDatos(d), setError("")))
      .catch((e) => vivo && setError(mensajeError(e)));
    return () => {
      vivo = false;
    };
  }, [id, vuelta]);

  // Arrival with ?dejar (the home page's "Dejar mi huella" button): it goes to the form and puts the cursor there.
  const cargada = !!datos?.obra;
  useEffect(() => {
    if (!dejar || !cargada) return;
    const campo = document.getElementById("lo-que-sentiste");
    campo?.closest("form")?.scrollIntoView({ block: "start" });
    campo?.focus({ preventScroll: true });
  }, [dejar, cargada]);

  // After paying, the confirmation has to be what is on screen: otherwise a phone is left showing an empty form.
  const confirmacion = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (publicada === null) return;
    confirmacion.current?.scrollIntoView({ block: "center" });
    confirmacion.current?.focus({ preventScroll: true });
  }, [publicada, elegida]);

  if (error) return <section className="hoja"><p className="error">{error}</p></section>;
  if (!datos) return <Cargando hoja texto="Buscando la obra…" />;
  const { obra, huellas } = datos;
  // Whoever scans the label is visiting: printing it is only for the account that exhibited the work.
  const puedeImprimir = !desdePlaca || sesion.cuenta === obra?.autor;
  if (!obra) {
    return (
      <section className="hoja">
        <p>Esa obra no está (o todavía no se publicó).</p>
        <button className="btn" onClick={() => ir("/obras")}>Volver a las obras</button>
      </section>
    );
  }
  const actual = [obra, ...huellas].find((h) => h.id === elegida) ?? obra;
  // The QR label goes beside a work that can be visited: a sculpture, a mural, a painting.
  const conPlaca = obra.estado !== "retirada" && esObraFisica(obra);

  // With a photo, the work opens full width with its title on top (and the heading below is hidden).
  const conPortada = !!obra.foto_ruta && obra.estado !== "retirada";
  const abierto = abiertoDe(obra.id);
  const irAlFormulario = () => {
    const destino = document.querySelector(".ficha-obra aside form") ?? document.querySelector(".ficha-obra aside");
    destino?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
    {conPortada && (
      <PortadaFoto
        foto={urlFoto(obra.foto_ruta!)}
        alterna={urlTarjeta(obra.id, obra.foto_ruta!)}
        volver={{ texto: "← Las obras", alTocar: () => ir("/obras") }}
        rotulo={abierto ? <a href="/umbral-abierto">UMBRAL ABIERTO · {abierto.lugar}</a> : "La obra"}
        titulo={obra.titulo}
        bajada={obra.nombre ? `de ${obra.nombre}` : undefined}
      >
        {enElCielo(obra) && (
          <button type="button" className="btn lleno" onClick={irAlFormulario}>
            Dejar mi huella <span aria-hidden="true">→</span>
          </button>
        )}
        <span className="pf-dato">
          {huellas.length === 0 ? "Todavía nadie dejó su huella" : <><b>{huellas.length}</b> {huellas.length === 1 ? "huella" : "huellas"}</>}
        </span>
      </PortadaFoto>
    )}
    <section className={`ficha-obra${conPortada ? " con-portada" : ""}`}>
      <div className="cielo-obra">
        {!conPortada && <button className="volver" onClick={() => ir("/obras")}>← Las obras</button>}
        {/* On a phone, the title and a thumbnail go on top: whoever scans the label sees right away that they reached the work. */}
        {!conPortada && <div className="obra-cabeza">
          {obra.foto_ruta && obra.estado !== "retirada" && (
            <button
              type="button"
              className="obra-mini"
              aria-label="Ver la obra"
              onClick={() => {
                setElegida(obra.id);
                document.querySelector(".ficha-obra aside")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <img
                src={urlTarjeta(obra.id, obra.foto_ruta)}
                alt=""
                width={76}
                height={76}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (obra.foto_ruta && !img.src.endsWith(obra.foto_ruta)) img.src = urlFoto(obra.foto_ruta);
                }}
              />
            </button>
          )}
          <div>
            {abiertoDe(obra.id) && (
              <p className="rotulo">
                <a href="/umbral-abierto">UMBRAL ABIERTO · {abiertoDe(obra.id)!.lugar}</a>
              </p>
            )}
            <h1 className="titulo">{obra.estado === "retirada" ? "Obra retirada" : obra.titulo}</h1>
            {obra.estado !== "retirada" && obra.nombre && <p className="obra-autoria">de {obra.nombre}</p>}
          </div>
        </div>}
        {desdePlaca && obra.estado !== "retirada" && <AvisoPlaca firmada={placaOk} obra={obra} />}
        <p className="sub">
          {huellas.length === 0
            ? "Todavía no tiene huellas. Dejá la primera y contá qué sentiste al verla."
            : `${huellas.length} ${huellas.length === 1 ? "huella" : "huellas"}. La obra está en el centro y cada huella sale de aquella a la que responde. Tocá cualquiera para leerla y dejarle tu huella.`}
        </p>
        {/* The thread sits on a plate: the work's photo, washed and blurred, is the background, like a sketch over its own image. */}
        <figure
          className={`hilo-lamina${obra.foto_ruta && obra.estado !== "retirada" ? " con-foto" : ""}`}
          style={obra.foto_ruta && obra.estado !== "retirada" ? ({ "--foto": `url("${urlTarjeta(obra.id, obra.foto_ruta)}")` } as CSSProperties) : undefined}
        >
          {/* Margin notes: phrases from the stamps, like pencil notes on the edge of the plate. */}
          <ul className="hilo-notas" aria-hidden="true">
            {huellas
              .filter((x) => x.estado !== "retirada" && x.texto)
              .slice(0, 4)
              .map((x) => (
                <li key={x.id}>
                  “{recorte(x.texto!, 70)}”{x.nombre && <small>{x.nombre}</small>}
                </li>
              ))}
          </ul>
          <Constelacion obra={obra} huellas={huellas} elegida={actual.id} elegir={setElegida} invitada={sello?.obra === obra.id} />
          <figcaption className="hilo-pie">
            <span>Hilo de huellas</span>
            <em>{obra.estado === "retirada" ? "Obra retirada" : obra.titulo}</em>
            <span>{huellas.length} {huellas.length === 1 ? "huella" : "huellas"}</span>
          </figcaption>
        </figure>
        {obra.estado !== "retirada" && <Acompanaron obra={obra} huellas={huellas} />}
        {obra.estado !== "retirada" && enElCielo(obra) && puedeImprimir && (
          <section className="ficha-cartela" aria-labelledby="ficha-cartela-titulo">
            <p className="rotulo">En la sala</p>
            <h2 id="ficha-cartela-titulo" className="h3">Etiqueta de obra</h2>
            <CartelaEnSala
              foto={obra.foto_ruta ? urlTarjeta(obra.id, obra.foto_ruta) : null}
              titulo={obra.titulo ?? ""}
              autor={obra.nombre}
              detalle={abierto?.lugar}
              // The QR opens the same site it is shown on: from the private one it must not jump to the public one.
              enlace={`${location.origin}/obra/${obra.id}?dejar`}
              codigo={codigoCorto(obra.id)}
              pie={SITIO.replace(/^https?:\/\//, "")}
            />
            <p className="ficha-cartela-imprimir"><a href={`/placa/${obra.id}`}>Imprimir la etiqueta de obra →</a> <span>Solo la cuenta que expuso la obra la firma e imprime.</span></p>
          </section>
        )}
      </div>
      <aside>
        {publicada !== null && (
          <p ref={confirmacion} tabIndex={-1} className="estado publicada" role="status">
            Listo, tu huella ya está en el hilo de esta obra.{" "}
            {publicada && <a href={publicada} target="_blank" rel="noopener noreferrer">Ver el comprobante ↗</a>} · {OPINAR}
          </p>
        )}
        <Lectura key={`l${actual.id}`} h={actual} esObra={actual.id === obra.id} sesion={sesion} alRetirar={() => setVuelta((v) => v + 1)} museo={sello?.obra === actual.id ? sello.museo : null} placa={conPlaca && puedeImprimir && actual.id === obra.id} />
        {enElCielo(obra) ? (
          <>
            <Continuar key={actual.id} obra={obra} padre={actual} sesion={sesion} alPublicar={(nueva, enlace) => { setElegida(nueva); setVuelta((v) => v + 1); setPublicada(enlace); }} />
            {!esDelCelular(sesion.cuenta) && <Apoyar obra={obra} sesion={sesion} />}
          </>
        ) : (
          // A work from an earlier contract. It stays on the network and can be looked at, but today's contract does not know it.
          <section className="caja aviso-anterior">
            <h2 className="h3">Una obra de una versión anterior</h2>
            <p>Esta obra quedó guardada de una versión anterior del museo. Se puede mirar, pero ya no recibe huellas.</p>
            <p><a href="/obras">Ver las obras de hoy</a></p>
          </section>
        )}
      </aside>
    </section>
    </>
  );
}

function Lectura({ h, esObra, sesion, alRetirar, museo, placa }: { h: Huella; esObra: boolean; sesion: Sesion; alRetirar: () => void; museo: string | null; placa: boolean }) {
  const fecha = new Date(h.creado).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="lectura">
      <div className="fila-arriba">
        <p className="rotulo">{esObra ? "La obra" : "Una huella"}</p>
        {!esDelCelular(sesion.cuenta) && <Favorito huella={h.id} sesion={sesion} />}
      </div>
      {museo && (
        <div className="sello" title="La sala registró a quien la hizo y su fondo pagó la obra. Se puede ver en el comprobante.">
          <SelloVivo chico className="sello-marca" />
          <span className="sello-raya" aria-hidden="true" />
          <p>
            <span className="sello-cero">UMBRAL ABIERTO</span>
            <span className="sello-uno">Estuve ahí</span>
            <span className="sello-modo">Presencial</span>
            <span className="sello-dos">
              registrada por{" "}
              <a href={`${RED.explorador}/account/${museo}`} target="_blank" rel="noopener noreferrer">
                la sala
              </a>
            </span>
          </p>
        </div>
      )}
      {h.estado === "retirada" ? (
        <>
          <h2 className="h3">{esObra ? "Obra retirada" : "Huella retirada"}</h2>
          <p className="sub">Quien la escribió la retiró. Su contenido se borró y el comprobante público sigue.</p>
        </>
      ) : esObra ? (
        <>
          {h.foto_ruta && (
            <Movible
              className="movible-foto"
              zoom
              grosor={16}
              dorso={
                <span className="dorso-cuadro">
                  <span className="etiqueta">
                    <span className="rotulo">UMBRAL · Museo vivo</span>
                    <strong>{h.titulo}</strong>
                    {h.nombre && <span>{h.nombre}</span>}
                    <span>Expuesta el {fecha}</span>
                  </span>
                </span>
              }
            >
              <img className="foto" src={urlFoto(h.foto_ruta)} alt={`Foto de la obra ${h.titulo ?? ""}`} />
            </Movible>
          )}
          {h.foto_ruta && <p className="pista-zoom">Arrastrala de costado para darle la vuelta y ver su dorso. Doble clic o doble toque para acercar.</p>}
          <h2 className="h3 obra-titulo-lectura">{h.titulo}</h2>
          {h.descripcion && <p className="obra-texto">{h.descripcion}</p>}
          {h.audio_ruta && <Reproductor src={urlAudio(h.audio_ruta)} />}
        </>
      ) : (
        <blockquote>{h.texto}</blockquote>
      )}
      <p className="meta">
        {h.nombre ? `${esObra ? "Obra de" : "Por"} ${h.nombre} · ` : ""}
        {fecha}
      </p>
      {h.tx_hash && (
        <p className="comprobante">
          <a className="btn" href={enlaceTx(h.tx_hash)} target="_blank" rel="noopener noreferrer">
            Ver el comprobante público ↗
          </a>
          <small>Un registro que nadie puede borrar ni cambiar.</small>
        </p>
      )}
      {esObra && h.estado === "publicada" && <Compartir id={h.id} titulo={h.titulo} />}
      {placa && (
        <p className="placa-oferta">
          ¿La hiciste vos? <a href={`/placa/${h.id}`}>Imprimí su etiqueta con QR para ponerla al lado de la obra</a>.
        </p>
      )}
      {esObra && h.estado !== "retirada" && <RepartoFicha obra={h} />}
      {h.estado === "publicada" && sesion.cuenta === h.autor && <Retirar h={h} cuenta={sesion.cuenta} alRetirar={alRetirar} />}
    </div>
  );
}

/** Shares the link /o/<id>: pasting it in WhatsApp or on a social site shows the work's photo and title.
 *  On a phone it opens the share menu; on a computer it copies the link. */
function Compartir({ id, titulo }: { id: string; titulo: string | null }) {
  const [aviso, setAviso] = useState("");
  const link = `${location.origin}/o/${id}`;
  const compartir = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo ?? "Una obra en UMBRAL", text: titulo ? `"${titulo}" en UMBRAL` : "Una obra en UMBRAL", url: link });
      } catch {
        // The person closed the menu: there is nothing to report.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
      setAviso("Link copiado. Pegalo donde quieras.");
    } catch {
      setAviso(`Copiá este link: ${link}`);
    }
  };
  return (
    <div className="compartir">
      <button type="button" className="btn" onClick={compartir}>
        Compartir la obra
      </button>
      <p className="compartir-aviso" role="status">
        {aviso}
      </p>
    </div>
  );
}

/** Where your stamp goes: the % the contract applies to this work today, read live. If the work is in an
 *  open exhibition its artist accepted, the split is between the artist, the institution and UMBRAL. */
function RepartoFicha({ obra }: { obra: Huella }) {
  const r = useRepartoNumeros(obra);
  if (!r) return null;
  const quien = obra.nombre || "quien hizo la obra";
  const pct = (n: number) => `${n.toLocaleString("es-AR")}%`;
  return (
    <div className="reparto-ficha">
      <p className="rotulo">A dónde va tu huella</p>
      {r.institucion > 0 ? (
        <>
          <p>
            <b>{pct(r.artista)}</b> para {quien}, <b>{pct(r.institucion)}</b> para la institución que la expone y <b>{pct(r.umbral)}</b> para sostener UMBRAL. Todo en el mismo pago, automático, nadie lo cambia a mano.
          </p>
          <p className="reparto-nota">Esta obra está en una exposición abierta. La institución y quien hizo la obra firmaron este reparto en el contrato.</p>
        </>
      ) : (
        <>
          <p>
            <b>{pct(r.artista)}</b> para {quien}, al momento. <b>{pct(r.umbral)}</b> para sostener UMBRAL. Es automático, nadie lo cambia a mano.
          </p>
          <p className="reparto-nota">Así se reparte hoy desde la web. Cuando un museo abre su exposición, cada huella se reparte 35% al artista, 35% al museo y 30% a UMBRAL.</p>
        </>
      )}
      <a href="/cuentas">Ver las cuentas claras</a>
    </div>
  );
}

function Retirar({ h, cuenta, alRetirar }: { h: Huella; cuenta: string; alRetirar: () => void }) {
  const [seguro, setSeguro] = useState(false);
  const a = useAccion();
  if (!seguro) {
    return (
      <button className="btn retirar" onClick={() => setSeguro(true)}>
        Retirar mi huella
      </button>
    );
  }
  return (
    <div className="caja aviso-retirar">
      <p>
        Vamos a borrar el contenido de tu huella de UMBRAL. <b>El comprobante público no se puede borrar</b>: va a seguir diciendo que
        dejaste una huella ese día, pero sin el texto. Esto no se deshace.
      </p>
      <div className="fila">
        <button
          className="btn lleno"
          disabled={a.ocupado}
          onClick={() =>
            a.correr(async (avance) => {
              avance("Confirmá en tu cuenta…");
              try {
                await (await red()).retirar(cuenta, firmar, h.id);
              } catch (e) {
                // If it was already withdrawn on the network (an earlier attempt that was cut off) or the network did not confirm,
                // the content is deleted anyway: borrarRetirada waits until the network confirms it.
                if (!(e instanceof PagoSinConfirmar) && mensajeError(e) !== "Esa huella fue retirada.") throw e;
              }
              avance("Borrando el contenido…");
              await borrarRetirada(h.id);
              alRetirar();
            })
          }
        >
          Firmar y retirar
        </button>
        <button className="btn" disabled={a.ocupado} onClick={() => setSeguro(false)}>
          Mejor no
        </button>
      </div>
      <Estado a={a} listo="" />
    </div>
  );
}

function Favorito({ huella, sesion }: { huella: string; sesion: Sesion }) {
  const [guardadas, setGuardadas] = useState<Set<string> | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const cuenta = sesion.cuenta;
  useEffect(() => {
    if (!cuenta) return;
    favoritosDe(cuenta).then(setGuardadas).catch(() => setGuardadas(new Set()));
  }, [cuenta]);
  if (!cuenta || !guardadas) return null;
  const esta = guardadas.has(huella);
  async function cambiar() {
    if (!cuenta) return;
    setOcupado(true);
    setError("");
    try {
      const accion = esta ? "quitar" : "guardar";
      const { fecha, firma } = await (await acciones()).firmaDeFavoritos(cuenta, accion, huella);
      await cambiarFavorito({ cuenta, huella_id: huella, accion, fecha, firma });
      const nuevas = new Set(guardadas);
      if (esta) nuevas.delete(huella);
      else nuevas.add(huella);
      setGuardadas(nuevas);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setOcupado(false);
    }
  }
  return (
    <span className="favorito">
      <button onClick={cambiar} disabled={ocupado} aria-pressed={esta} aria-label="Favorito" title={esta ? "Quitar de favoritos" : "Guardar en favoritos"}>
        {esta ? "★" : "☆"}
      </button>
      {error && <small className="error">{error}</small>}
    </span>
  );
}

/** The document is kept as long as what was written does not change: if signing fails and the person retries,
 *  the same draft is used instead of leaving another (the database accepts few drafts per hour). */
function useDocumento(clave: string, armar: () => Omit<Documento, "sal" | "creado">) {
  const ref = useRef<{ clave: string; doc: Documento } | null>(null);
  return () => {
    if (ref.current?.clave !== clave) ref.current = { clave, doc: { ...armar(), creado: new Date().toISOString(), sal: nuevaSal() } };
    return ref.current.doc;
  };
}

function Continuar({ obra, padre, sesion, alPublicar }: { obra: Huella; padre: Huella; sesion: Sesion; alPublicar: (id: string, enlace: string) => void }) {
  const [texto, setTexto] = useState("");
  const [nombre, setNombre] = useState("");
  const [permiso, setPermiso] = useState(false);
  const { precios, conocidos, enUsdc, error: sinPrecio } = usePrecios(sesion.moneda.id);
  const reparto = useRepartoDeObra(obra);
  const numeros = useRepartoNumeros(obra);
  const a = useAccion();
  const limpio = texto.trim();
  // The amount starts at the price and the person can type any higher amount, with no cap.
  // `null` until they touch it: that way it follows the price if the currency changes or the price read from the network arrives.
  const [montoTexto, setMontoTexto] = useState<string | null>(null);
  const doc = useDocumento(`${sesion.cuenta}|${sesion.moneda.id}|${padre.id}|${limpio}|${nombre.trim()}`, () => ({ texto: limpio, nombre: nombre.trim() }));
  const precio = precios?.continuar;
  const visto = precio ?? conocidos?.continuar;
  const campo = montoTexto ?? (visto !== undefined ? aTexto(visto) : "");
  const monto = precio !== undefined ? leerMonto(campo, precio, plata(precio, sesion.moneda.codigo)) : null;
  const elegido = monto?.ok ? monto.minimas : undefined;
  const listo = limpio.length >= 3 && limpio.length <= 300 && nombre.trim().length > 0 && permiso && elegido !== undefined && !a.ocupado;
  const partes = elegido !== undefined && numeros ? repartirMonto(elegido, numeros) : null;

  if (padre.estado === "retirada") return null;
  return (
    <form
      className="caja"
      onSubmit={(e) => {
        e.preventDefault();
        if (!sesion.cuenta || precio === undefined || elegido === undefined) return;
        const cuenta = sesion.cuenta;
        a.correr(async (avance) => {
          const r = await (await acciones()).continuarHuella(cuenta, obra, padre.id, doc(), precio, sesion.moneda.id, avance, elegido);
          setTexto("");
          setPermiso(false);
          setMontoTexto(null);
          alPublicar(r.id, r.enlace);
          return r;
        });
      }}
    >
      <p className="rotulo">{padre.id === obra.id ? "Dejá tu huella sobre esta obra" : "Dejá tu huella sobre esta"}</p>
      {!sesion.cuenta && <p className="sub">Para dejarla vas a entrar con tu cuenta de UMBRAL. Crearla es gratis.</p>}
      <label className="campo">
        <span>Lo que sentiste</span>
        <textarea id="lo-que-sentiste" value={texto} maxLength={300} onChange={(e) => setTexto(e.target.value)} placeholder="Solo texto, hasta 300 caracteres" />
        <small>{texto.length}/300</small>
      </label>
      <label className="campo">
        <span>Tu nombre o seudónimo</span>
        <input value={nombre} maxLength={80} onChange={(e) => setNombre(e.target.value)} />
      </label>
      <label className="check">
        <input type="checkbox" checked={permiso} onChange={(e) => setPermiso(e.target.checked)} />
        <span>Doy permiso para publicar este texto. Sé que cualquiera lo puede leer y que no incluye datos sensibles míos ni de otras personas.</span>
      </label>
      <ElegirMoneda sesion={sesion} />
      <p className="precio">
        Cuesta desde <b>{visto !== undefined ? precioEnUsdc(visto, sesion.moneda.codigo, enUsdc?.continuar) : sinPrecio ? "(no se pudo leer el precio)" : "(leyendo el precio)"}</b>. Si querés, podés dejar más. {reparto}
      </p>
      <label className="campo monto-huella">
        <span>Cuánto dejás ({sesion.moneda.codigo === "USDC" ? "en USDC" : "en saldo de prueba"})</span>
        <input
          inputMode="decimal"
          value={campo}
          disabled={precio === undefined}
          aria-invalid={monto !== null && !monto.ok}
          aria-describedby="monto-huella-ayuda"
          onChange={(e) => setMontoTexto(e.target.value)}
          onBlur={() => {
            // Less than the minimum, no: when leaving the field it returns to the minimum.
            if (monto && !monto.ok) setMontoTexto(null);
          }}
        />
        <small id="monto-huella-ayuda" className={monto && !monto.ok ? "error" : undefined}>
          {monto && !monto.ok
            ? monto.motivo
            : partes && elegido !== undefined
              ? partes.institucion > 0n
                ? `De ${plata(elegido, sesion.moneda.codigo)}: ${plata(partes.artista, sesion.moneda.codigo)} a quien hizo la obra, ${plata(partes.institucion, sesion.moneda.codigo)} a la institución y ${plata(partes.umbral, sesion.moneda.codigo)} a UMBRAL.`
                : `De ${plata(elegido, sesion.moneda.codigo)}: ${plata(partes.artista, sesion.moneda.codigo)} a quien hizo la obra y ${plata(partes.umbral, sesion.moneda.codigo)} a UMBRAL.`
              : "El mínimo es el precio de la huella. Podés escribir un monto mayor."}
        </small>
      </label>
      {sesion.cuenta ? (
        <button className="btn lleno" disabled={!listo}>
          Firmar y pagar {elegido !== undefined ? plata(elegido, sesion.moneda.codigo) : precio !== undefined ? plata(precio, sesion.moneda.codigo) : ""}
        </button>
      ) : (
        <BotonEntrar sesion={sesion} texto="Para dejar tu huella, entrá a UMBRAL." boton="Entrar y dejar mi huella" />
      )}
      {sesion.cuenta && !listo && !a.ocupado && precio !== undefined && elegido !== undefined && (
        <p className="sub">Para firmar, escribí al menos 3 letras, poné tu nombre y marcá el permiso.</p>
      )}
      <Estado a={a} listo="Listo, tu huella ya está en el hilo de esta obra." opinar />
    </form>
  );
}

function Apoyar({ obra, sesion }: { obra: Huella; sesion: Sesion }) {
  const [monto, setMonto] = useState("1");
  const reparto = useRepartoDeObra(obra, true);
  const a = useAccion();
  const n = Number(monto.replace(",", "."));
  const valido = Number.isFinite(n) && n >= 0.01 && n <= 10_000;
  return (
    <form
      className="caja"
      onSubmit={(e) => {
        e.preventDefault();
        if (!sesion.cuenta || !valido) return;
        const cuenta = sesion.cuenta;
        a.correr(async (avance) => {
          avance("Confirmá en tu cuenta…");
          return (await red()).apoyar(cuenta, firmar, obra.id, n, sesion.moneda.id);
        });
      }}
    >
      <p className="rotulo">Apoyar</p>
      <p className="sub">Sin escribir nada, elegí cuánto. {reparto}</p>
      <ElegirMoneda sesion={sesion} />
      <div className="fila">
        <label className="monto">
          <input inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value)} aria-label={`Monto en ${sesion.moneda.codigo === "USDC" ? "USDC" : "saldo de prueba"}`} />
          <span>{sesion.moneda.codigo === "USDC" ? "USDC" : "de prueba"}</span>
        </label>
        {sesion.cuenta ? (
          <button className="btn lleno" disabled={!valido || a.ocupado}>
            Firmar y apoyar
          </button>
        ) : (
          <button type="button" className="btn" onClick={() => sesion.entrar()}>
            Entrar y apoyar
          </button>
        )}
      </div>
      {!valido && monto.trim() !== "" && <p className="error" role="status">Poné un monto entre 0,01 y 10.000 {sesion.moneda.codigo}.</p>}
      <Estado a={a} listo="Gracias, tu apoyo llegó." />
    </form>
  );
}

// ---------------------------------------------------------------- Open a work

/** If the person arrived from a room: which museum it is and whether exhibiting there is free (in-person UMBRAL ABIERTO). */
function useSala(sala: string | undefined, cuenta: string | null) {
  const [datos, setDatos] = useState<{ museo: string | null; gratis: boolean } | null>(null);
  useEffect(() => {
    if (!sala) return;
    let vivo = true;
    redLuego()
      .then((r) =>
        Promise.all([
          r.museoDe(sala),
          cuenta ? r.exponeGratis(sala, cuenta) : Promise.resolve(false),
        ]),
      )
      .then(([museo, gratis]) => vivo && setDatos({ museo, gratis }))
      .catch(() => vivo && setDatos({ museo: null, gratis: false }));
    return () => {
      vivo = false;
    };
  }, [sala, cuenta]);
  return sala ? datos : null;
}

const OPCIONES_DERECHOS: [Derechos, string][] = [
  ["autoria", "Un recuerdo, una receta, una foto de la familia, o una obra que hice yo."],
  ["dominio_publico", "Es de dominio público, su autor murió hace más de 70 años."],
  ["autorizacion", "Tengo autorización de su autor o de quien tiene sus derechos."],
];
const NOMBRE_DERECHOS: Record<Derechos, string> = { autoria: "Es mío", dominio_publico: "Dominio público", autorizacion: "Con autorización" };

const peso = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toLocaleString("es-AR", { maximumFractionDigits: 1 })} MB`);
const minutos = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Paso({ n, titulo, children }: { n: number; titulo: string; children: ReactNode }) {
  return (
    <li className="paso">
      <div className="paso-cabeza">
        <span className="paso-n" aria-hidden="true">{n}</span>
        <h2 className="h3">{titulo}</h2>
      </div>
      <div className="paso-cuerpo">{children}</div>
    </li>
  );
}

const IconoFoto = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <rect x="6" y="10" width="36" height="28" />
    <circle cx="17" cy="20" r="3.5" className="acento" />
    <path d="M6 33 18 24l8 6 6-4 10 7" />
  </svg>
);
const IconoAudio = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M8 22v4M14 18v12M26 16v16M32 20v8M38 14v20M44 21v6" />
    <path d="M20 10v28" className="acento" />
  </svg>
);

/** Area for tapping or dropping a file. The input stays hidden from view, but it is used with the keyboard and a screen reader. */
function ZonaArchivo({ tipo, etiqueta, ayuda, accept, archivo, url, aviso, alElegir }: {
  tipo: "foto" | "audio";
  etiqueta: string;
  ayuda: string;
  accept: string;
  archivo: File | null;
  url: string | null;
  aviso: string;
  alElegir: (f: File | null) => boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [encima, setEncima] = useState(false);
  const [dura, setDura] = useState<{ url: string; seg: number } | null>(null);
  const idAviso = useId();
  const seg = url && dura?.url === url ? dura.seg : Number.NaN;
  const limpiar = () => {
    if (input.current) input.current.value = "";
  };
  return (
    <div className="archivo">
      <p className="archivo-rotulo">
        {etiqueta} <span>(opcional)</span>
      </p>
      {archivo && (
        <div className="archivo-elegido">
          {tipo === "foto" && url ? (
            <img className="archivo-mini" src={url} alt="" />
          ) : (
            <span className="archivo-mini icono">{tipo === "foto" ? <IconoFoto /> : <IconoAudio />}</span>
          )}
          <p className="archivo-datos">
            <b>{archivo.name}</b>
            <small>
              {tipo === "audio" && Number.isFinite(seg) ? `${minutos(seg)} · ` : ""}
              {peso(archivo.size)}
            </small>
          </p>
          <div className="archivo-botones">
            <button type="button" className="btn chico" onClick={() => input.current?.click()}>
              Cambiar<span className="solo-lector"> {tipo === "foto" ? "la foto" : "el audio"}</span>
            </button>
            <button
              type="button"
              className="btn chico"
              onClick={() => {
                alElegir(null);
                limpiar();
              }}
            >
              Quitar<span className="solo-lector"> {tipo === "foto" ? "la foto" : "el audio"}</span>
            </button>
          </div>
          {tipo === "audio" && url && (
            <audio src={url} preload="metadata" hidden onLoadedMetadata={(e) => setDura({ url, seg: e.currentTarget.duration })} />
          )}
        </div>
      )}
      <label
        className={`archivo-zona${encima ? " encima" : ""}${archivo ? " oculta" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={(e) => {
          e.preventDefault();
          setEncima(false);
          const f = e.dataTransfer.files?.[0];
          if (f) alElegir(f);
          limpiar();
        }}
      >
        <input
          ref={input}
          className="archivo-input"
          type="file"
          accept={accept}
          aria-label={`${etiqueta} (opcional, ${ayuda})`}
          aria-describedby={aviso ? idAviso : undefined}
          onChange={(e) => {
            if (!alElegir(e.target.files?.[0] ?? null)) e.target.value = "";
          }}
        />
        <span className="archivo-icono">{tipo === "foto" ? <IconoFoto /> : <IconoAudio />}</span>
        <span className="archivo-accion">
          <b>Tocá para elegir</b> o soltá el archivo acá
        </span>
        <small>{ayuda}</small>
      </label>
      {aviso && (
        <small id={idAviso} className="error archivo-aviso" role="alert">
          {aviso}
        </small>
      )}
    </div>
  );
}

export function Abrir({ sesion, sala }: { sesion: Sesion; sala?: string }) {
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [nombre, setNombre] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const [audio, setAudio] = useState<File | null>(null);
  const [aviso, setAviso] = useState("");
  const [avisoAudio, setAvisoAudio] = useState("");
  const inv = useSala(sala, sesion.cuenta);
  const [permiso, setPermiso] = useState(false);
  const [derechos, setDerechos] = useState<Derechos | null>(null);
  const { precios, conocidos, enUsdc, error: sinPrecio } = usePrecios(sesion.moneda.id);
  const a = useAccion();
  const [nueva, setNueva] = useState<string | null>(null);
  const vista = useMemo(() => (foto ? URL.createObjectURL(foto) : null), [foto]);
  useEffect(() => () => {
    if (vista) URL.revokeObjectURL(vista);
  }, [vista]);
  const oido = useMemo(() => (audio ? URL.createObjectURL(audio) : null), [audio]);
  useEffect(() => () => {
    if (oido) URL.revokeObjectURL(oido);
  }, [oido]);
  const nPalabras = palabras(titulo);
  const precio = precios?.huella;
  const doc = useDocumento(
    `${sesion.cuenta}|${sesion.moneda.id}|${titulo.trim()}|${descripcion.trim()}|${nombre.trim()}|${foto?.name}|${foto?.size}|${foto?.lastModified}|${audio?.name}|${audio?.size}|${audio?.lastModified}|${sala}|${derechos}`,
    () => ({ texto: "", titulo: titulo.trim(), descripcion: descripcion.trim(), nombre: nombre.trim(), derechos: derechos ?? undefined }),
  );
  const quienPaga = quienPagaExponer(!!inv?.gratis);
  const gratis = quienPaga === "nadie";
  const listo = (!sala || inv?.museo) && nPalabras >= 1 && nPalabras <= 20 && titulo.trim().length <= 200 && descripcion.length <= 400 && nombre.trim().length > 0 && derechos !== null && permiso && precio !== undefined && !a.ocupado;
  const faltan = [
    nPalabras < 1 && "el título",
    !nombre.trim() && "tu nombre",
    derechos === null && "de quién es",
    !permiso && "marcar el permiso",
  ].filter((x): x is string => !!x);
  const pista = faltan.length ? `Para firmar te falta ${faltan.join(", ")}.` : nPalabras > 20 ? "Acortá el título, hasta 20 palabras." : "";
  const visto = precio ?? conocidos?.huella;
  const textoPrecio = visto !== undefined ? precioEnUsdc(visto, sesion.moneda.codigo, enUsdc?.huella) : sinPrecio ? "(no se pudo leer el precio)" : "(leyendo el precio)";

  const elegirFoto = (f: File | null) => {
    if (f && !fotoValida(f)) {
      setAviso("Esa foto no sirve. Tiene que ser JPG, PNG o WEBP y pesar hasta 20 MB.");
      setFoto(null);
      return false;
    }
    setAviso("");
    setFoto(f);
    return true;
  };
  const elegirAudio = (f: File | null) => {
    if (f && !audioValido(f)) {
      setAvisoAudio("Ese audio no sirve. Tiene que ser MP3, M4A, WEBM u OGG y pesar hasta 5 MB.");
      setAudio(null);
      return false;
    }
    setAvisoAudio("");
    setAudio(f);
    return true;
  };

  // The preview is drawn in two places: beside the form on a computer and, on narrow screens,
  // just before signing, to see how the work looks before paying.
  const previa = (
    <>
      <p className="rotulo">Así se va a ver</p>
      <article className="ficha-museo">
        {vista ? (
          <img className="ficha-foto" src={vista} alt="Vista previa de la foto" />
        ) : (
          <div className="ficha-foto vacia" aria-hidden="true">
            <IconoFoto />
            <span>Sin foto</span>
          </div>
        )}
        <div className="ficha-texto">
          <h2 className={titulo.trim() ? "h3" : "h3 a-completar"}>{titulo.trim() || "Título"}</h2>
          <p className={`ficha-autor${nombre.trim() ? "" : " a-completar"}`}>{nombre.trim() || "Tu nombre"}</p>
          {descripcion.trim() && <p className="ficha-desc">{descripcion.trim()}</p>}
          {oido && <Reproductor src={oido} />}
          <dl className="ficha-datos">
            <div>
              <dt>Derechos</dt>
              <dd>{derechos ? NOMBRE_DERECHOS[derechos] : "Sin elegir"}</dd>
            </div>
            <div>
              <dt>Subirlo</dt>
              <dd>
                {gratis ? "Gratis" : textoPrecio}
                {!gratis && <small>va a UMBRAL</small>}
              </dd>
            </div>
          </dl>
        </div>
      </article>
      <p className="previa-nota">Después, cada huella y cada aporte te deja tu parte, nunca menos del 30%.</p>
    </>
  );

  return (
    <section className="hoja exponer">
      <div className="form-cabeza">
        <p className="rotulo">Exponer</p>
        <h1 className="titulo">Subí lo tuyo</h1>
        <p className="sub">Una obra o un recuerdo, con una foto o un audio y su título. Lo confirmás desde tu cuenta y queda en la colección a tu nombre. Cada vez que alguien le deje su huella o un aporte, te llega tu parte. Es el 65% de cada huella y de cada aporte, o el 35% de la huella si la obra está en la exposición de un museo.</p>
      </div>
      {sala && (
        <p className="invitacion">
          {!inv
            ? "Leyendo el registro de la sala…"
            : !inv.museo
              ? "Esa sala no existe. Podés subirla igual, sin sala, desde \"Subí lo tuyo\"."
              : `Llegaste desde una sala de exposición. ${gratis ? "Es un UMBRAL ABIERTO presencial: exponer tu obra acá es gratis." : sesion.cuenta ? "Para exponer gratis en la sala, el museo te tiene que sumar a su exposición. Si no, tu obra queda en la web y la pagás vos." : "Entrá para ver si podés exponer gratis en esta sala."}`}
        </p>
      )}
      <div className="exponer-grilla">
        <form
          className="form-pasos"
          onSubmit={(e) => {
            e.preventDefault();
            if (!sesion.cuenta || precio === undefined) return;
            const cuenta = sesion.cuenta;
            a.correr(async (avance) => {
              const r = await (await acciones()).abrirObra(cuenta, doc(), { foto, audio }, gratis ? 0n : precio, sesion.moneda.id, avance, salaParaElContrato(quienPaga, sala));
              setNueva(r.id);
              return r;
            });
          }}
        >
          <ol className="pasos">
            <Paso n={1} titulo="¿Qué subís?">
              <label className="campo">
                <span>Título</span>
                <input value={titulo} maxLength={200} onChange={(e) => setTitulo(e.target.value)} placeholder="Hasta 20 palabras" />
                <small className={nPalabras > 20 ? "error" : ""}>{nPalabras}/20 palabras</small>
              </label>
              <label className="campo">
                <span>Descripción (opcional)</span>
                <textarea value={descripcion} maxLength={400} onChange={(e) => setDescripcion(e.target.value)} placeholder="Qué es, de dónde viene, qué sentís al verlo" />
                <small>{descripcion.length}/400</small>
              </label>
              <label className="campo">
                <span>Tu nombre (o el de quien lo hizo)</span>
                <input value={nombre} maxLength={80} onChange={(e) => setNombre(e.target.value)} />
              </label>
            </Paso>
            <Paso n={2} titulo="Foto y audio">
              <ZonaArchivo
                tipo="foto"
                etiqueta="Foto"
                ayuda="JPG, PNG o WEBP, hasta 20 MB"
                accept="image/jpeg,image/png,image/webp"
                archivo={foto}
                url={vista}
                aviso={aviso}
                alElegir={elegirFoto}
              />
              <ZonaArchivo
                tipo="audio"
                etiqueta="Audio"
                ayuda="MP3, M4A, WEBM u OGG, hasta 5 MB"
                accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/webm,audio/ogg"
                archivo={audio}
                url={oido}
                aviso={avisoAudio}
                alElegir={elegirAudio}
              />
            </Paso>
            <Paso n={3} titulo="¿De quién es?">
              <fieldset className="derechos tarjetas-derechos">
                <legend>De quién es lo que subís (elegí una)</legend>
                {OPCIONES_DERECHOS.map(([valor, texto]) => (
                  <label key={valor} className="opcion-derecho">
                    <input type="radio" name="derechos" value={valor} checked={derechos === valor} onChange={() => setDerechos(valor)} required />
                    <span>
                      <b>{NOMBRE_DERECHOS[valor]}</b>
                      {texto}
                    </span>
                  </label>
                ))}
                <small>
                  Una foto tomada en la calle no alcanza. Una escultura o un mural en la vía pública sigue teniendo autor. Si aparecen personas que se reconocen, tienen que haber dado su consentimiento.{" "}
                  <a className="enlace-tocable" href="/terminos" target="_blank" rel="noopener noreferrer">Leer los términos</a>
                </small>
              </fieldset>
            </Paso>
            <Paso n={4} titulo="Firmar y publicar">
              <div className="previa previa-angosta" role="group" aria-label="Vista previa de la ficha de obra">
                {previa}
              </div>
              <label className="check permiso">
                <input type="checkbox" checked={permiso} onChange={(e) => setPermiso(e.target.checked)} />
                <span>Acepto que cualquiera lo vea y le deje su huella.</span>
              </label>
              <div className="resumen">
                <ElegirMoneda sesion={sesion} />
                <div className="resumen-fila" aria-hidden="true">
                  <span>Total</span>
                  <b>{gratis ? "Gratis" : textoPrecio}</b>
                </div>
                <p className="precio">
                  {gratis ? (
                    <>Exponerlo en esta sala <b>no cuesta nada</b>: es parte de un UMBRAL ABIERTO presencial. Solo se cobra por exponer en la web, fuera de una sala.</>
                  ) : (
                    <>
                      Subirlo cuesta <b>{textoPrecio}</b>, que van a UMBRAL.
                    </>
                  )}
                </p>
                {sesion.cuenta ? (
                  <button className="btn lleno grande" disabled={!listo}>
                    {gratis ? "Firmar (sin costo)" : `Firmar y pagar ${precio !== undefined ? plata(precio, sesion.moneda.codigo) : ""}`}
                  </button>
                ) : (
                  <BotonEntrar sesion={sesion} texto="Para subir lo tuyo, entrá a UMBRAL." />
                )}
                {sesion.cuenta && !listo && !a.ocupado && precio !== undefined && pista && <p className="sub">{pista}</p>}
              </div>
              <Estado a={a} listo="Listo, tu obra ya está en la colección." opinar />
              {nueva && (
                <button type="button" className="btn" onClick={() => ir(`/obra/${nueva}`)}>
                  Ver mi obra
                </button>
              )}
            </Paso>
          </ol>
        </form>
        <aside className="previa" aria-label="Vista previa de la ficha de obra">
          {previa}
        </aside>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Cobrar

const PASOS_COBRO: { titulo: string; texto: string; dibujo: ReactNode }[] = [
  {
    titulo: "Alguien deja su huella o un aporte en tu obra",
    texto: "Cada huella nueva y cada aporte suman a tu saldo.",
    dibujo: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M22 40 40 22M22 40l22 8" />
        <circle cx="22" cy="40" r="7" />
        <circle cx="42" cy="20" r="5" className="acento" />
        <circle cx="47" cy="49" r="4" />
      </svg>
    ),
  },
  {
    titulo: "Tu parte queda a tu nombre",
    texto: "Es tu parte de cada pago: el 65%, o el 35% si la obra está en una exposición, donde otra parte va a la institución. Ves tu saldo acá.",
    dibujo: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="20" className="suave" />
        <circle cx="32" cy="32" r="20" className="acento" strokeDasharray="88 126" transform="rotate(-90 32 32)" />
        <circle cx="32" cy="32" r="2.5" className="lleno" />
      </svg>
    ),
  },
  {
    titulo: "Lo retirás cuando quieras",
    texto: "Al retirar, el dinero va directo a tu cuenta.",
    dibujo: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect x="12" y="28" width="40" height="24" />
        <path d="M12 34h40M42 43h4" />
        <path d="M32 6v15M26 15l6 6 6-6" className="acento" />
      </svg>
    ),
  },
];

export function Cobrar({ sesion, parte }: { sesion: Sesion; parte?: boolean }) {
  const [saldos, setSaldos] = useState<Record<string, number> | null>(null);
  const [vuelta, setVuelta] = useState(0);
  const [sinSaldo, setSinSaldo] = useState(false);
  const a = useAccion();
  const cuenta = sesion.cuenta;
  useEffect(() => {
    if (!cuenta) return;
    let vivo = true;
    Promise.all(MONEDAS.map(async (m) => [m.id, await (await red()).saldoDe(cuenta, m.id)] as const))
      .then((l) => vivo && (setSaldos(Object.fromEntries(l)), setSinSaldo(false)))
      .catch(() => vivo && setSinSaldo(true));
    return () => {
      vivo = false;
    };
  }, [cuenta, vuelta]);

  const pasos = (
    <ol className="cobro-pasos" aria-label="Cómo funciona">
      {PASOS_COBRO.map((p, i) => (
        <li key={p.titulo}>
          <span className="cobro-dibujo">{p.dibujo}</span>
          <span className="cobro-n" aria-hidden="true">0{i + 1}</span>
          <h2 className="h3">{p.titulo}</h2>
          <p>{p.texto}</p>
        </li>
      ))}
    </ol>
  );

  return (
    <section className="hoja cobro">
      <div className="form-cabeza">
        <p className="rotulo">Mis cobros</p>
        {parte ? <h2 className="titulo">Lo que juntaron tus obras</h2> : <h1 className="titulo">Lo que juntaron tus obras</h1>}
        <p className="sub">Si expusiste una obra o abriste una exposición, acá ves lo que juntaste con cada huella y cada aporte. Lo retirás a tu cuenta cuando quieras.</p>
      </div>
      {!cuenta ? (
        <>
          {pasos}
          <div className="cobro-entrar">
            <BotonEntrar sesion={sesion} texto="Entrá para ver tu saldo." />
          </div>
        </>
      ) : (
        <>
          <p className="cobro-destino">
            Se retira a tu cuenta de UMBRAL. El dinero va directo ahí.
          </p>
          {sinSaldo ? (
            <p className="error">No pudimos leer tu saldo. Probá de nuevo en un rato.</p>
          ) : !saldos ? (
            <p className="cobro-leyendo">Leyendo tu saldo…</p>
          ) : (
            <ul className="saldos-tarjetas">
              {MONEDAS.map((m) => {
                const s = saldos[m.id] ?? 0;
                return (
                  <li key={m.id} className={`saldo${s > 0 ? " con-saldo" : ""}`}>
                    <p className="rotulo">{nombreMoneda(m.codigo)}</p>
                    <p className="cifra">{plata(BigInt(Math.round(s * Number(UNIDAD))), m.codigo)}</p>
                    <p className="saldo-nota">{s > 0 ? "Listo para retirar" : "Sin saldo por ahora"}</p>
                    <button
                      className="btn lleno"
                      disabled={s <= 0 || a.ocupado}
                      onClick={() =>
                        a.correr(async (avance) => {
                          avance("Confirmá en tu cuenta…");
                          const r = await (await red()).cobrar(cuenta, firmar, m.id);
                          setVuelta((v) => v + 1);
                          return r;
                        })
                      }
                    >
                      Retirar a mi cuenta<span className="solo-lector"> ({nombreMoneda(m.codigo)})</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {saldos && MONEDAS.every((m) => (saldos[m.id] ?? 0) <= 0) && <p className="sub">Todavía no hay nada para retirar. Aparece acá cuando alguien deje su huella o un aporte en una obra tuya.</p>}
          <div className="cobro-resultado">
            <Estado a={a} listo="Listo, el dinero ya está en tu cuenta." />
          </div>
          {!parte && (
            <>
              <p className="rotulo cobro-como">Cómo funciona</p>
              {pasos}
            </>
          )}
        </>
      )}
    </section>
  );
}
