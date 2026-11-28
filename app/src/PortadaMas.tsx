// Lo que sigue a la portada: cómo funciona, obras del cielo con números en vivo, para quién es y los encuentros.
// Solo lee la base con fetch: no baja billetera ni stellar-sdk.
import { useEffect, useState } from "react";
import { obras, urlFoto, urlTarjeta, type Huella } from "./base";
import { ir } from "./comun";
import { CieloVivo } from "./CieloVivo";
import { citables, OBRA_DE_EJEMPLO, OBRAS_DE_PORTADA, type EnVivo } from "./portadaObras";
import { CierreCielo } from "./ParaVivos";
import { PARA, ParaQuien } from "./ParaQuien";
import type { PreciosVivos } from "./preciosVivos";

const pasos = (p: PreciosVivos) =>
  [
    ["El museo", "El museo arma su exposición", "Sube las obras de sus artistas y abre un encuentro presencial y abierto, en la sala y en el celular."],
    ["La gente", "La gente va y deja su huella", "Unas palabras sobre la obra. El museo paga su participación, y quien fue se lleva la moneda del encuentro y su nombre junto a la obra."],
    ["El artista", "El artista cobra", `El ${p.parte.toLocaleString("es-AR")}% de cada huella va a quien hizo la obra, en el momento. Quien no puede ir apoya desde el celular. Exponer una obra suelta cuesta ${p.exponer} de prueba.`],
  ] as const;

/** El ejemplo de "Cómo funciona": una obra real con las primeras huellas que le dejaron. */
function Ejemplo({ vivo }: { vivo: EnVivo | undefined }) {
  if (!vivo) return <div className="hilo hilo-vacio" aria-hidden="true" />;
  const { obra } = vivo;
  const local = OBRAS_DE_PORTADA.find((o) => o.titulo === OBRA_DE_EJEMPLO)?.imagen;
  const foto = local ?? (obra.foto_ruta ? urlTarjeta(obra.id, obra.foto_ruta) : undefined);
  return (
    <div className="hilo">
      <div className="hilo-cab">
        {foto && <img src={foto} alt="" width="232" height="232" loading="lazy" />}
        <div>
          <h3>{obra.titulo}</h3>
          <p>Subida por {obra.nombre}</p>
        </div>
      </div>
      {citables(vivo).slice(0, 3).map((h) => (
        <p className="rec-resp" key={h.id}>
          “{h.texto}”<small>{h.nombre}</small>
        </p>
      ))}
      <div className="hilo-pie">
        <span>
          {obra.respuestas_publicadas} {obra.respuestas_publicadas === 1 ? "huella" : "huellas"} · el 80% para quien la hizo
        </span>
        <a className="hilo-boton" href={`#/obra/${obra.id}?dejar`}>Dejar mi huella</a>
      </div>
    </div>
  );
}

function useCielo() {
  const [lista, setLista] = useState<Huella[] | null>(null);
  useEffect(() => {
    let vivo = true;
    obras("nuevas")
      .then((l) => vivo && setLista(l))
      .catch(() => vivo && setLista([]));
    return () => {
      vivo = false;
    };
  }, []);
  return lista;
}

/** "La regla": una frase y tres compromisos que el contrato cumple. */
function Regla({ precios }: { precios: PreciosVivos }) {
  const parte = precios.parte;
  const compromisos = [
    ["Mirar, gratis y sin cuenta", "Recorrés todo el museo sin registrarte."],
    [`El ${parte.toLocaleString("es-AR")}% para quien hizo la obra`, "Cada huella que le dejan le paga al artista, en el momento."],
    ["Tu nombre queda junto a la obra", "Como al pie de una escultura, a la vista de todos y con su comprobante público."],
  ];
  return (
    <section className="regla" aria-labelledby="pmas-regla">
      <p className="rotulo">La regla</p>
      <h2 id="pmas-regla">Mirar es gratis. Lo que se paga es para quien lo hizo.</h2>
      <p className="regla-frase">
        Dejar una huella cuesta {precios.huella} de prueba, y el {parte.toLocaleString("es-AR")}% va a quien hizo la obra.
      </p>
      <ul className="regla-lista">
        {compromisos.map(([titulo, texto]) => (
          <li key={texto}>
            <span className="regla-tilde" aria-hidden="true">✓</span>
            <b>{titulo}</b>
            <span>{texto}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PortadaMas({ vivas, precios }: { vivas: Map<string, EnVivo> | null; precios: PreciosVivos }) {
  const lista = useCielo();
  // Las de la tira de arriba no se repiten acá.
  const enLaTira = new Set([...OBRAS_DE_PORTADA.flatMap((o) => [o.id, o.titulo]), ...PARA.flatMap((p) => [p.obra, p.rotulo])].filter(Boolean));
  const destacadas = (lista ?? []).filter((o) => o.foto_ruta && !enLaTira.has(o.id) && !enLaTira.has(o.titulo ?? "")).slice(0, 6);
  const nObras = lista?.length ?? 0;
  const nHuellas = (lista ?? []).reduce((s, o) => s + o.respuestas_publicadas, 0);

  return (
    <div className="pmas">
      <section className="como" aria-labelledby="pmas-como">
        <div>
          <p className="rotulo">Cómo funciona</p>
          <h2 id="pmas-como">El museo la arma. <span className="gesto">La gente la vive.</span></h2>
          <ol className="como-pasos">
            {pasos(precios).map(([etiqueta, titulo, texto], i) => (
              <li key={titulo}>
                <span className="como-etiqueta" aria-hidden="true">
                  0{i + 1} / {etiqueta}
                </span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
        <Ejemplo vivo={vivas?.get(OBRA_DE_EJEMPLO)} />
      </section>

      <Regla precios={precios} />

      <section className="pmas-bloque" aria-labelledby="pmas-cielo">
        <div className="pmas-cabeza">
          <div>
            <p className="rotulo">En el cielo ahora</p>
            <h2 id="pmas-cielo">Lo último que llegó <span className="gesto">al museo</span></h2>
          </div>
          {lista && nObras > 0 && (
            <dl className="pmas-numeros" aria-live="polite">
              <div>
                <dt>obras</dt>
                <dd>{nObras}</dd>
              </div>
              <div>
                <dt>huellas</dt>
                <dd>{nHuellas}</dd>
              </div>
            </dl>
          )}
        </div>
        {lista === null ? (
          <p className="sub">Mirando el cielo…</p>
        ) : (
          <ul className="obras pmas-obras">
            {destacadas.map((o) => (
              <li key={o.id}>
                <a href={`#/obra/${o.id}`} className="tarjeta">
                  <img
                    src={urlTarjeta(o.id, o.foto_ruta ?? "")}
                    alt=""
                    loading="lazy"
                    onError={(e) => {
                      const firmada = urlFoto(o.foto_ruta ?? "");
                      if (e.currentTarget.src !== firmada) e.currentTarget.src = firmada;
                    }}
                  />
                  <span className="titulo">{o.titulo}</span>
                  <span className="autor">{o.nombre}</span>
                  <span className="huellas">
                    {o.respuestas_publicadas} {o.respuestas_publicadas === 1 ? "huella" : "huellas"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <p>
          <button className="btn" onClick={() => ir("/cielo")}>Ver todo el cielo</button>
        </p>
      </section>

      <section className="pmas-bloque" aria-labelledby="pmas-para">
        <p className="rotulo">Para quién es</p>
        <h2 id="pmas-para">Un museo que se arma entre todos</h2>
        <p className="sub">Pensado para los museos de Resistencia, el Museo de las Esculturas Urbanas del Mundo (MUSEUM) y la Bienal, y para galerías de arte. El artista cobra, y quien participa es parte de la obra.</p>
        <ParaQuien />
      </section>

      <section className="pmas-cierre" aria-label="El cielo en vivo">
        {lista && lista.length ? <CieloVivo obras={lista} /> : <CierreCielo />}
        <p className="cv-datos">
          {nObras > 0 ? `${nObras} obras y ${nHuellas} huellas, ahora mismo. ` : ""}Tocá una estrella y entrá a verla.
        </p>
        <button className="cv-boton" onClick={() => ir("/cielo")}>
          Entrar al cielo <span aria-hidden="true">→</span>
        </button>
      </section>
    </div>
  );
}
