// Mi colección, Encuentros y la página de cada NFT.
// Cada encuentro presencial tiene su moneda, con un diseño del lugar (escultura, cámara, fósil, pintura...).
// Todo sale de la red y de la base. Acá no se escribe nada.
import { useEffect, useState } from "react";
import { acompanadasPor, obrasDeSala, type Huella } from "./base";
import { corta } from "./comun";
import { RED, SELLOS_ID } from "./config";
import { Moneda } from "./Moneda";
import type { Sesion } from "./Pantallas";
import type { DatosEncuentro, SelloNft } from "./umbral";
import "./Formularios.css";

const red = () => import("./umbral");

const fecha = (segundos: number) =>
  new Date(segundos * 1000).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });

/** Los encuentros habilitados, por sala. */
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
      <a href={`#/sello/${s.id}`} aria-label={`NFT Estuve ahí número ${s.id}${e ? `, ${e.nombre}` : ""}`}>
        <Moneda tema={e?.tema ?? ""} className="figurita-sello" chico />
        <span className="figurita-num">Nº {s.id}</span>
        <span className="figurita-titulo">{e?.nombre ?? "Estuve ahí"}</span>
        <span className="figurita-dato">{fecha(s.momento)}</span>
      </a>
    </li>
  );
}

export function Coleccion({ sesion }: { sesion: Sesion }) {
  const [sellos, setSellos] = useState<SelloNft[] | null>(null);
  const [obras, setObras] = useState<{ huella: Huella; obra: Huella | null }[] | null>(null);
  const [error, setError] = useState("");
  const encuentros = useEncuentros();

  useEffect(() => {
    if (!sesion.cuenta) return;
    let vivo = true;
    const cuenta = sesion.cuenta;
    red()
      .then((u) => (u.haySellos() ? u.sellosDe(cuenta) : []))
      .then((l) => vivo && setSellos(l))
      .catch(() => vivo && (setSellos([]), setError("No pudimos leer tus NFT de la red. Probá de nuevo en un rato.")));
    acompanadasPor(cuenta)
      .then((l) => vivo && setObras(l))
      .catch(() => vivo && setObras([]));
    return () => {
      vivo = false;
    };
  }, [sesion.cuenta]);

  return (
    <section className="hoja coleccion">
      <div className="form-cabeza">
        <p className="rotulo">Mi colección</p>
        <h1 className="titulo">Los lugares donde estuviste y las obras que acompañaste</h1>
        <p className="sub">
          Cada encuentro presencial te deja una moneda única, un NFT a tu nombre con el diseño de ese lugar. No se vende ni se transfiere: prueba que estuviste ahí. Y
          cada obra a la que le dejaste tu huella te nombra en su ficha y en su placa.
        </p>
      </div>

      {!sesion.cuenta ? (
        <div className="entrar-para">
          <p className="sub">Tu colección está guardada en tu cuenta. Entrá con tu billetera para verla.</p>
          <button className="btn lleno" onClick={sesion.entrar}>Entrar con billetera</button>
          <p className="sub"><a href="#/encuentros">Ver los encuentros y sus monedas</a></p>
        </div>
      ) : (
        <>
          <h2 className="h3">Estuve ahí</h2>
          {sellos === null ? (
            <p>Cargando…</p>
          ) : sellos.length === 0 ? (
            <p className="sub">
              Todavía no tenés ninguna. Andá a un encuentro, mostrá <a href="#/codigo">tu código</a> al llegar y la sala te emite la moneda.{" "}
              <a href="#/encuentros">Ver los encuentros</a>.
            </p>
          ) : (
            <ul className="album">
              {sellos.map((s) => (
                <Figurita key={s.id} s={s} e={encuentros?.find((e) => e.sala === s.sala)} />
              ))}
            </ul>
          )}
          {error && <p className="error">{error}</p>}

          <h2 className="h3">Obras que acompañaste</h2>
          {obras === null ? (
            <p>Cargando…</p>
          ) : obras.length === 0 ? (
            <p className="sub">
              Todavía no dejaste ninguna huella. <a href="#/cielo">Mirá las obras</a> y dejale la tuya a la que te toque.
            </p>
          ) : (
            <ul className="acompane">
              {obras.map(({ huella, obra }) => (
                <li key={huella.id}>
                  <a href={`#/obra/${huella.raiz ?? huella.id}`}>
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

/** #/encuentros: el historial. Cada encuentro con su moneda, cuánta gente fue, qué obras se expusieron y qué NFT se emitieron. */
export function Encuentros() {
  const lista = useEncuentros();
  const [sellos, setSellos] = useState<(SelloNft & { cuenta: string })[] | null>(null);
  const [obras, setObras] = useState<Record<string, Huella[]>>({});

  useEffect(() => {
    let vivo = true;
    red()
      .then((u) => (u.haySellos() ? u.todosLosSellos() : []))
      .then((l) => vivo && setSellos(l))
      .catch(() => vivo && setSellos([]));
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    if (!lista) return;
    let vivo = true;
    Promise.all(lista.map(async (e) => [e.sala, await obrasDeSala(e.sala).catch(() => [])] as const)).then((pares) => vivo && setObras(Object.fromEntries(pares)));
    return () => {
      vivo = false;
    };
  }, [lista]);

  return (
    <section className="hoja encuentros">
      <div className="form-cabeza">
        <p className="rotulo">Encuentros</p>
        <h1 className="titulo">Cada encuentro tiene su moneda</h1>
        <p className="sub">
          Los museos y las salas organizan encuentros presenciales y abiertos. Quien va recibe una moneda única con el diseño del lugar, un NFT registrado en Stellar. No se vende ni se transfiere, y cada encuentro lo habilita UMBRAL.
          Estos son ejemplos de la red de pruebas. Ningún museo usa UMBRAL todavía.
        </p>
      </div>
      {lista === null ? (
        <p>Cargando…</p>
      ) : lista.length === 0 ? (
        <p className="sub">Todavía no hay encuentros.</p>
      ) : (
        <ul className="lista-encuentros">
          {lista.map((e) => {
            const emitidos = (sellos ?? []).filter((s) => s.sala === e.sala);
            const expuestas = obras[e.sala] ?? [];
            return (
              <li key={e.sala} className="encuentro-ficha">
                <Moneda tema={e.tema} className="encuentro-moneda" />
                <div>
                  <h2 className="h3">{e.nombre}</h2>
                  <p className="encuentro-cifras">
                    <b>{e.asistentes}</b> {e.asistentes === 1 ? "persona fue" : "personas fueron"} · <b>{e.asistentes}</b> {e.asistentes === 1 ? "moneda emitida" : "monedas emitidas"}
                    {emitidos[0] && <> · desde el {fecha(emitidos[0].momento)}</>}
                  </p>
                  {emitidos.length > 0 && (
                    <p className="encuentro-nft">
                      NFT:{" "}
                      {emitidos.map((s, i) => (
                        <span key={s.id}>
                          {i > 0 && " "}
                          <a href={`#/sello/${s.id}`}>#{s.id}</a>
                        </span>
                      ))}
                    </p>
                  )}
                  <p className="encuentro-obras">
                    {expuestas.length === 0
                      ? "Todavía sin obras expuestas en este encuentro."
                      : <>Obras expuestas: {expuestas.map((o, i) => <span key={o.id}>{i > 0 && ", "}<a href={`#/obra/${o.id}`}>{o.titulo}</a></span>)}</>}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="sub">
        <a href={`${RED.explorador}/contract/${SELLOS_ID}`} target="_blank" rel="noopener noreferrer">Ver el contrato de las monedas en la red ↗</a>
      </p>
    </section>
  );
}

/** #/sello/<n>: la página pública de un NFT. Es la dirección que el contrato da como token_uri. */
export function SelloPagina({ id }: { id: number }) {
  const [s, setS] = useState<(SelloNft & { cuenta: string }) | null | undefined>(undefined);
  const [e, setE] = useState<DatosEncuentro | null>(null);

  useEffect(() => {
    let vivo = true;
    red()
      .then(async (u) => {
        const r = u.haySellos() ? await u.selloNft(id) : null;
        if (!vivo) return;
        setS(r);
        if (r) {
          const datos = await u.encuentro(r.sala);
          if (vivo) setE(datos);
        }
      })
      .catch(() => vivo && setS(null));
    return () => {
      vivo = false;
    };
  }, [id]);

  if (s === undefined) return <section className="hoja"><p>Cargando…</p></section>;
  if (s === null) {
    return (
      <section className="hoja">
        <h1 className="titulo">Ese NFT no existe</h1>
        <p><a href="#/encuentros">Ver los encuentros</a></p>
      </section>
    );
  }
  return (
    <section className="hoja sello-pagina">
      <Moneda tema={e?.tema ?? ""} className="sello-pagina-medalla" />
      <p className="rotulo">NFT Estuve ahí · Nº {s.id}</p>
      <h1 className="titulo">{e?.nombre ?? "Un encuentro de UMBRAL"}</h1>
      <p className="sub">
        La sala {corta(s.museo)} lo emitió el {fecha(s.momento)} a nombre de {corta(s.cuenta)}. Es único para esta persona y este encuentro, y no se transfiere.
        {e && <> Fueron {e.asistentes} {e.asistentes === 1 ? "persona" : "personas"}.</>}
      </p>
      <p>
        <a className="btn" href={`${RED.explorador}/contract/${SELLOS_ID}`} target="_blank" rel="noopener noreferrer">
          Ver el contrato en la red ↗
        </a>{" "}
        <a className="btn" href="#/encuentros">Ver los encuentros</a>
      </p>
    </section>
  );
}
