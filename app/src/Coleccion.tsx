// My collection, Exposiciones and each NFT's page.
// Each in-person event has its seal, with a design of the place (sculpture, camera, fossil, painting...).
// Everything comes from the network and the database. Sample exhibitions take their list of works from the showcase.
import { PedirCuenta } from "./piezas";
import { useEffect, useState } from "react";
import { acompanadasPor, comentariosDe, nombresDe, obrasDeSala, urlTarjeta, type Huella } from "./base";
import { usePreciosVivos } from "./preciosVivos";
import { REPARTO_EJEMPLO } from "./reparto";
import { RED, SELLOS_ID } from "./config";
import { MonedaGiratoria as Moneda } from "./MonedaGiratoria";
import "./profundidad.css";
import { identidad } from "./anfitriones";
import { ABIERTOS } from "./VitrinaAbierto";
import type { Sesion } from "./Pantallas";
import type { DatosEncuentro, SelloNft } from "./umbral";
import "./Formularios.css";
import { Cargando } from "./Cargando";

const red = () => import("./umbral");


/** One comment per work, so each exhibition shows voices from different works. */
const unoPorObra = (l: Huella[], cuantos: number) => l.filter((h, i) => l.findIndex((x) => x.padre === h.padre) === i).slice(0, cuantos);

const fecha = (segundos: number) =>
  new Date(segundos * 1000).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });

/** The enabled events, by room. */
function useEncuentros() {
  const [lista, setLista] = useState<DatosEncuentro[] | null>(null);
  useEffect(() => {
    let vivo = true;
    red()
      .then((u) => (u.haySellos() ? u.encuentros() : []))
      .then((l) => vivo && setLista(l))
      .catch(() => vivo && setLista([]));
    return () => {
      vivo = false;
    };
  }, []);
  return lista;
}

function Figurita({ s, e }: { s: SelloNft; e?: DatosEncuentro }) {
  return (
    <li className="figurita">
      <a href={`/sello/${s.id}`} draggable={false} aria-label={`Moneda Estuve ahí número ${s.id}${e ? `, ${nombreDe(e.nombre)}` : ""}`}>
        <Moneda tema={e?.tema ?? ""} {...identidad(e?.tema)} {...{ numero: s.id }} className="figurita-sello" chico />
        <span className="figurita-num">Nº {s.id}</span>
        <span className="figurita-titulo">{e ? nombreDe(e.nombre) : "Estuve ahí"}</span>
        <span className="figurita-dato">{fecha(s.momento)}</span>
      </a>
    </li>
  );
}

export function Coleccion({ sesion, cuenta: deOtra }: { sesion: Sesion; cuenta?: string }) {
  const ajena = !!deOtra && deOtra !== sesion.cuenta;
  const quien = deOtra ?? sesion.cuenta;
  const [nombre, setNombre] = useState<string | null>(null);
  const [sellos, setSellos] = useState<SelloNft[] | null>(null);
  const [obras, setObras] = useState<{ huella: Huella; obra: Huella | null }[] | null>(null);
  const [error, setError] = useState("");
  const encuentros = useEncuentros();

  useEffect(() => {
    if (!quien) return;
    let vivo = true;
    const cuenta = quien;
    if (ajena) nombresDe([cuenta]).then((n) => vivo && setNombre(n[cuenta] ?? null)).catch(() => {});
    red()
      .then((u) => (u.haySellos() ? u.sellosDe(cuenta) : []))
      .then((l) => vivo && setSellos(l))
      .catch(() => vivo && (setSellos([]), setError("No pudimos leer tus monedas. Probá de nuevo en un rato.")));
    acompanadasPor(cuenta)
      .then((l) => vivo && setObras(l))
      .catch(() => vivo && setObras([]));
    return () => {
      vivo = false;
    };
  }, [quien, ajena]);

  return (
    <section className="hoja coleccion">
      <div className="form-cabeza">
        <p className="rotulo">{ajena ? "Colección" : "Mi UMBRAL"}</p>
        <h1 className="titulo">
          {ajena ? `Dónde estuvo ${nombre ?? "esta persona"} y qué obras acompañó` : "Los lugares donde estuviste y las obras que acompañaste"}
        </h1>
        <p className="sub">
          {ajena
            ? "Cada moneda es un UMBRAL ABIERTO al que fue esta cuenta, con el diseño de ese museo o galería. No se vende ni se pasa a otro. Y cada obra a la que le dejó su huella la nombra en su ficha de obra."
            : "Cada UMBRAL ABIERTO al que vas te deja una moneda única a tu nombre, con el diseño de ese museo o galería. No se vende ni se pasa a otro, prueba que estuviste ahí. Y cada obra a la que le dejaste tu huella te nombra en su ficha de obra."}
        </p>
      </div>

      {!quien ? (
        <PedirCuenta hoja sesion={sesion} texto="Tu colección está guardada en tu cuenta. Entrá para verla.">
          <p className="sub"><a href="/umbral-abierto">Ver los UMBRAL ABIERTO y sus monedas</a></p>
        </PedirCuenta>
      ) : (
        <>
          <h2 className="h3">Estuve ahí</h2>
          {sellos === null ? (
            <Cargando />
          ) : sellos.length === 0 ? (
            <p className="sub">
              {ajena ? "Todavía no tiene ninguna." : "Todavía no tenés ninguna."} Andá a un UMBRAL ABIERTO, mostrá <a href="/codigo">tu código</a> al llegar y el museo te da la moneda.{" "}
              <a href="/umbral-abierto">Ver los UMBRAL ABIERTO</a>.
            </p>
          ) : (
            <ul className="album">
              {sellos.map((s) => (
                <Figurita key={s.id} s={s} e={encuentros?.find((e) => e.sala === s.sala)} />
              ))}
            </ul>
          )}
          {error && <p className="error">{error}</p>}

          <h2 className="h3">{ajena ? "Obras que acompañó" : "Obras que acompañaste"}</h2>
          {obras === null ? (
            <Cargando />
          ) : obras.length === 0 ? (
            <p className="sub">
              {ajena ? (
                <>Todavía no dejó ninguna huella. <a className="enlace-tocable" href="/obras">Ver las obras</a></>
              ) : (
                <>Todavía no dejaste ninguna huella. <a className="enlace-tocable" href="/obras">Mirá las obras</a> y dejale la tuya a la que te toque.</>
              )}
            </p>
          ) : (
            <ul className="acompane">
              {obras.map(({ huella, obra }) => (
                <li key={huella.id}>
                  <a href={`/obra/${huella.raiz ?? huella.id}`}>
                    <b>{obra?.titulo ?? "Una obra"}</b>
                    {obra?.nombre && <span> de {obra.nombre}</span>}
                  </a>
                  {huella.texto && <q>{huella.texto}</q>}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

/** The name written on the network ("Ejemplo pensado para el Museo de Medios: Cámaras y radio"),
 *  without the "Ejemplo pensado para…" or the colon: on the site only the title goes. */
/** Who went: the people who gave a name, each with their seal, and the rest as a count that opens their seals. */
function QuienesFueron({ emitidos, nombres }: { emitidos: { id: number; cuenta: string }[]; nombres: Record<string, string> }) {
  const conNombre = emitidos.filter((s) => nombres[s.cuenta]);
  const sinNombre = emitidos.filter((s) => !nombres[s.cuenta]);
  const cuantas = (n: number) => (n === 1 ? "1 persona" : `${n} personas`);
  return (
    <>
      {conNombre.length > 0 && (
        <ul>
          {conNombre.map((s) => (
            <li key={s.id}>
              <a href={`/sello/${s.id}`}>
                <b>#{s.id}</b> {nombres[s.cuenta]}
              </a>
            </li>
          ))}
        </ul>
      )}
      {sinNombre.length > 0 && (
        <details className="encuentro-sin-nombre">
          <summary>{conNombre.length > 0 ? `y ${cuantas(sinNombre.length)} más` : cuantas(sinNombre.length)}</summary>
          <ul>
            {sinNombre.map((s) => (
              <li key={s.id}>
                <a href={`/sello/${s.id}`} aria-label={`Moneda #${s.id}`}>
                  <b>#{s.id}</b>
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

/** The works a sample exhibition shows on the site, so this page lists the same ones as the exhibitions page. */
const curadasDe = (e: { nombre: string; tema: string }) =>
  /^Ejemplo pensado para /i.test(e.nombre) ? (ABIERTOS.find((a) => a.tema === e.tema && !a.fotos)?.obras.map((o) => o.id) ?? []) : [];

export const nombreDe = (n: string) =>
  n
    .replace(/^Ejemplo pensado para [^:]+:\s*/i, "")
    .replace(/:\s*/g, ". ")
    .replace(/^\p{Ll}/u, (c) => c.toUpperCase());

/** What each sample exhibition was about, by theme. They are proposals, not exhibitions that took place in those places. */
const DE_QUE_TRATO: Record<string, string> = {
  archivo: "Puertas abiertas en el Archivo Histórico. Cartas y documentos que vuelven a leerse en voz alta, y cartas nuevas a quienes todavía no llegaron.",
  bienal: "Así soñamos la Bienal con UMBRAL. Escultores tallando en vivo frente al público. La gente mira cómo el tronco y la piedra cambian de forma y le deja a cada escultor su huella.",
  camara: "Cámaras antiguas y radios a válvula. La gente trae fotos de familia y charla sobre cómo se guardaba la memoria.",
  fosil: "El paisaje del norte, el monte y sus sonidos, junto a la colección de ciencias naturales.",
  pintura: "Pintura y obra sobre papel en la sala, con artistas mostrando su proceso frente al público.",
  vasija: "Cestería, tejido y telar del Chaco. Las manos que trabajan la palma y el algodón cuentan cómo aprendieron el oficio.",
  historia: "La historia del Chaco en grabados, del quebracho a las postales. Se imprime a mano frente al público y cada estampa lleva la firma de su autor.",
};

/** #/encuentros (and #/exposiciones): each exhibition with its seal, how many people went to the event, its works and the NFTs issued. */
export function Encuentros() {
  const lista = useEncuentros();
  const [sellos, setSellos] = useState<(SelloNft & { cuenta: string })[] | null>(null);
  const [obras, setObras] = useState<Record<string, Huella[]>>({});
  // null while the names are on their way, so nobody shows up as nameless for a moment.
  const [nombres, setNombres] = useState<Record<string, string> | null>(null);
  const [dichos, setDichos] = useState<Record<string, Huella[]>>({});
  const precios = usePreciosVivos();
  const porHuella = Number.parseFloat(precios.huella) || 0;
  const unidad = precios.huella.replace(/^[0-9.,\s]+/, "") || "USDC";

  useEffect(() => {
    let vivo = true;
    red()
      .then((u) => (u.haySellos() ? u.todosLosSellos() : []))
      .then((l) => {
        if (!vivo) return;
        setSellos(l);
        nombresDe(l.map((s) => s.cuenta)).then((n) => vivo && setNombres(n)).catch(() => vivo && setNombres({}));
      })
      .catch(() => vivo && setSellos([]));
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    if (!lista) return;
    let vivo = true;
    Promise.all(lista.map(async (e) => [e.sala, await obrasDeSala(e.sala, curadasDe(e)).catch(() => [])] as const)).then((pares) => {
      if (!vivo) return;
      setObras(Object.fromEntries(pares));
      Promise.all(pares.map(async ([sala, l]) => [sala, unoPorObra(await comentariosDe(l.map((o) => o.id), 15).catch(() => []), 3)] as const)).then(
        (c) => vivo && setDichos(Object.fromEntries(c)),
      );
    });
    return () => {
      vivo = false;
    };
  }, [lista]);

  return (
    <section className="hoja encuentros">
      <div className="form-cabeza">
        <p className="rotulo">UMBRAL ABIERTO</p>
        <h1 className="titulo">Una visita al museo que sigue en tu celular</h1>
        <p className="sub">
          Así se ve un UMBRAL ABIERTO. Cada exposición de ejemplo tiene su moneda, y la gente que aparece es de prueba. Si no podés ir,
          mirá las obras desde acá y dejales tu huella. Al final está nuestro sueño, la Bienal. Son ejemplos pensados para estos lugares, todavía sin confirmar.
        </p>
      </div>
      {lista === null ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <p className="sub">Todavía no hay exposiciones.</p>
      ) : (
        <ul className="lista-encuentros">
          {[...lista].sort((a, b) => Number(a.tema === "bienal") - Number(b.tema === "bienal")).map((e) => {
            const emitidos = (sellos ?? []).filter((s) => s.sala === e.sala);
            const expuestas = obras[e.sala] ?? [];
            return (
              <li key={e.sala} className="encuentro-ficha">
                <div className="encuentro-cabeza">
                  <Moneda tema={e.tema} {...identidad(e.tema)} className="encuentro-moneda" />
                  <div>
                    <p className="rotulo">{e.tema === "bienal" ? "El sueño · UMBRAL × Bienal" : "UMBRAL ABIERTO"}</p>
                    <h2 className="h3">{nombreDe(e.nombre)}</h2>
                    <p className="encuentro-cifras">
                      <b>{e.asistentes}</b> {e.asistentes === 1 ? "persona fue" : "personas fueron"} · <b>{e.asistentes}</b>{" "}
                      {e.asistentes === 1 ? "moneda entregada" : "monedas entregadas"}
                      {emitidos[0] && <> · desde el {fecha(emitidos[0].momento)}</>}
                    </p>
                  </div>
                </div>
                {DE_QUE_TRATO[e.tema] && <p className="encuentro-trato">{DE_QUE_TRATO[e.tema]}</p>}
                {emitidos.length > 0 && (
                  <div className="encuentro-quienes">
                    <p className="encuentro-dato-titulo">Quiénes fueron y su moneda</p>
                    {nombres && <QuienesFueron emitidos={emitidos} nombres={nombres} />}
                  </div>
                )}
                {expuestas.length > 0 && (() => {
                  const huellas = expuestas.reduce((n, o) => n + (o.respuestas_publicadas ?? 0), 0);
                  const total = huellas * porHuella;
                  const num = (x: number) => x.toLocaleString("es-AR", { maximumFractionDigits: 2 });
                  return (
                    <p className="encuentro-recaudado">
                      <b>{num(total)} {unidad}</b> juntados en {huellas} {huellas === 1 ? "huella" : "huellas"} a estas obras ·{" "}
                      <b>{num((total * REPARTO_EJEMPLO.artista) / 100)} {unidad}</b> para sus artistas y{" "}
                      <b>{num((total * REPARTO_EJEMPLO.institucion) / 100)} {unidad}</b> para el museo
                    </p>
                  );
                })()}
                {(dichos[e.sala] ?? []).length > 0 && (
                  <div className="encuentro-dichos">
                    <p className="encuentro-dato-titulo">Lo que dejó la gente</p>
                    <ul>
                      {(dichos[e.sala] ?? []).map((h) => {
                        const obra = expuestas.find((o) => o.id === h.padre);
                        return (
                          <li key={h.id}>
                            <a href={`/obra/${h.padre}`}>
                              <q>{h.texto}</q>
                              <span>
                                {h.nombre && h.nombre !== "—" ? h.nombre : "Alguien que fue"}
                                {obra?.titulo && <>, sobre <i>{obra.titulo}</i></>}
                              </span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                {expuestas.length === 0 ? (
                  <p className="encuentro-obras">Todavía sin obras.</p>
                ) : (
                  <ul className="encuentro-galeria" aria-label={`Obras de ${nombreDe(e.nombre)}`}>
                    {expuestas.map((o) => (
                      <li key={o.id}>
                        <a href={`/obra/${o.id}`}>
                          {o.foto_ruta ? <img src={urlTarjeta(o.id, o.foto_ruta)} alt="" loading="lazy" /> : <span className="encuentro-sinfoto" aria-hidden="true" />}
                          <span className="encuentro-obra-titulo">{o.titulo}</span>
                          {o.nombre && <span className="encuentro-obra-de">{o.nombre}</span>}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="sub">
        <a className="enlace-tocable" href={`${RED.explorador}/contract/${SELLOS_ID}`} target="_blank" rel="noopener noreferrer">Ver el comprobante público de las monedas ↗</a>
      </p>
    </section>
  );
}

/** #/sello/<n>: an NFT's public page. It is the address the contract gives as token_uri. */
export function SelloPagina({ id }: { id: number }) {
  const [s, setS] = useState<(SelloNft & { cuenta: string }) | null | undefined>(undefined);
  const [e, setE] = useState<DatosEncuentro | null>(null);
  const [quien, setQuien] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    red()
      .then(async (u) => {
        const r = u.haySellos() ? await u.selloNft(id) : null;
        if (!vivo) return;
        setS(r);
        if (r) {
          nombresDe([r.cuenta]).then((n) => vivo && setQuien(n[r.cuenta] ?? null)).catch(() => {});
          const datos = await u.encuentro(r.sala);
          if (vivo) setE(datos);
        }
      })
      .catch(() => vivo && setS(null));
    return () => {
      vivo = false;
    };
  }, [id]);

  if (s === undefined) return <Cargando hoja />;
  if (s === null) {
    return (
      <section className="hoja">
        <h1 className="titulo">Esa moneda no existe</h1>
        <p><a href="/umbral-abierto">Ver los UMBRAL ABIERTO</a></p>
      </section>
    );
  }
  return (
    <section className="hoja sello-pagina">
      <Moneda tema={e?.tema ?? ""} {...identidad(e?.tema)} {...{ numero: s.id }} className="sello-pagina-medalla" />
      <p className="rotulo">Moneda Estuve ahí · Nº {s.id}</p>
      <h1 className="titulo">{e ? nombreDe(e.nombre) : "Un UMBRAL ABIERTO"}</h1>
      <p className="sub">
        {e && /^Ejemplo pensado para /i.test(e.nombre) ? (
          <>Es la moneda de una exposición de ejemplo. Se entregó el {fecha(s.momento)} en una visita de demostración. Es única para esta persona y no se pasa a otro.</>
        ) : (
          <>{e ? "El museo anfitrión" : "La sala"} la entregó el {fecha(s.momento)} a quien fue. Es única para esta persona y este museo o galería, y no se pasa a otro.</>
        )}
        {e && <> Fueron {e.asistentes} {e.asistentes === 1 ? "persona" : "personas"}.</>}
      </p>
      {quien && <p className="sello-de-quien">La recibió <b>{quien}</b>.</p>}
      <p className="sello-botones">
        <a className="btn" href={`${RED.explorador}/contract/${SELLOS_ID}`} target="_blank" rel="noopener noreferrer">
          Ver el comprobante público ↗
        </a>{" "}
        <a className="btn" href={`/coleccion/${s.cuenta}`}>Ver su colección</a>{" "}
        <a className="btn" href="/umbral-abierto">Ver los UMBRAL ABIERTO</a>
      </p>
    </section>
  );
}
