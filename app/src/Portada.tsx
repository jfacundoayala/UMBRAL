// Portada (28/11, noche): primero los UMBRAL ABIERTO con sus obras y sus monedas, al lado de la invitación.
// Después, obras reales de la colección con una huella real de cada una. Mirar es libre y no pide cuenta.
import { useEffect, useState } from "react";
import { OBRA_CON_SELLO, urlFoto, urlTarjeta } from "./base";
import { ir } from "./comun";
import { PortadaMas } from "./PortadaMas";
import { VitrinaAbierto } from "./VitrinaAbierto";
import { usePreciosVivos } from "./preciosVivos";
import { citables, OBRAS_DE_PORTADA, obrasDePortadaEnVivo, type EnVivo, type ObraDePortada } from "./portadaObras";

function useObrasDePortada() {
  const [vivas, setVivas] = useState<Map<string, EnVivo> | null>(null);
  useEffect(() => {
    let vivo = true;
    obrasDePortadaEnVivo().then((m) => vivo && setVivas(m));
    return () => {
      vivo = false;
    };
  }, []);
  return vivas;
}

const cuantas = (n: number) => `${n} ${n === 1 ? "huella" : "huellas"}`;

/** Una obra real de la colección: su foto, qué es, su título, una huella que le dejaron y cuántas tiene. */
function Tarjeta({ o, vivo, primera }: { o: ObraDePortada; vivo: EnVivo | undefined; primera: boolean }) {
  const huella = vivo ? citables(vivo)[0] : undefined;
  // El id de hoy lo da la base (la obra se busca por título), el escrito vale mientras tanto.
  const id = vivo?.obra.id ?? o.id;
  const foto = o.imagen ?? (vivo?.obra.foto_ruta ? urlTarjeta(vivo.obra.id, vivo.obra.foto_ruta) : undefined);
  return (
    <li>
      <a className="rec" href={id ? `#/obra/${id}` : "#/obras"}>
        <span className="rec-foto">
          {foto && (
            <img
              src={foto}
              alt=""
              width="480"
              height="480"
              loading={primera ? "eager" : "lazy"}
              fetchPriority={primera ? "high" : undefined}
              onError={(e) => {
                const firmada = vivo?.obra.foto_ruta ? urlFoto(vivo.obra.foto_ruta) : "";
                if (firmada && e.currentTarget.src !== firmada) e.currentTarget.src = firmada;
              }}
            />
          )}
          <span className="rec-tipo">{o.disciplina}</span>
          {vivo?.obra.audio_ruta && <span className="rec-audio">Se escucha</span>}
        </span>
        <span className="rec-titulo">{vivo?.obra.titulo ?? o.titulo}</span>
        <span className="rec-de">{vivo?.obra.nombre ? `de ${vivo.obra.nombre}` : " "}</span>
        {huella && (
          <span className="rec-resp">
            “{huella.texto}”<small>{huella.nombre}</small>
          </span>
        )}
        {vivo && <span className="rec-cuenta">{cuantas(vivo.obra.respuestas_publicadas)}</span>}
      </a>
    </li>
  );
}

/** Las tarjetas de la tira. Mientras la base no contesta, las elegidas. Después, las elegidas que están
 *  publicadas y, si falta alguna, las obras de la colección que ocupan su lugar. */
function tarjetasDe(vivas: Map<string, EnVivo> | null): ObraDePortada[] {
  if (!vivas) return OBRAS_DE_PORTADA;
  const elegidas = OBRAS_DE_PORTADA.filter((o) => vivas.has(o.titulo));
  const otras = [...vivas]
    .filter(([titulo]) => !OBRAS_DE_PORTADA.some((o) => o.titulo === titulo))
    .map(([titulo, v]) => ({ titulo, id: v.obra.id, disciplina: v.obra.audio_ruta ? "Sonido" : "Obra" }));
  return [...elegidas, ...otras];
}

export default function Portada() {
  const vivas = useObrasDePortada();
  const precios = usePreciosVivos();
  return (
    <>
      {/* Lo primero que se ve: la invitación a la izquierda y los UMBRAL ABIERTO, con sus obras y sus monedas, a la derecha. */}
      <section className="portada-abierta">
        <p className="rotulo portada-rotulo pa-rotulo">Más allá de lo tangible</p>
        <h1 className="pa-titulo">
          Andá al museo. <em>Dejá tu huella en el arte.</em>
        </h1>
        <p className="bajada pa-bajada">
          <b>UMBRAL ABIERTO son exposiciones en los museos de Resistencia, en la sala y en tu celular.</b> Si vas te llevás una moneda única
          del museo y tu nombre queda junto a la obra. Si sos artista, el {precios.parte.toLocaleString("es-AR")}% de cada huella que recibe tu obra
          es tuyo. Y soñamos con llevarlo a la Bienal.
        </p>
        <div className="portada-elegir pa-elegir">
          <button className="elegir elegir-mirar" onClick={() => ir("/obras")}>
            <span className="elegir-titulo">Vengo a mirar <span aria-hidden="true">→</span></span>
            <span className="elegir-sub">Gratis, sin crear una cuenta.</span>
          </button>
          <button className="elegir elegir-exponer" onClick={() => ir("/abrir")}>
            <span className="elegir-titulo">Quiero exponer mi obra <span aria-hidden="true">→</span></span>
            <span className="elegir-sub">
              Cuesta {precios.exponer}. El {precios.parte.toLocaleString("es-AR")}% de cada huella que reciba es tuyo.
            </span>
          </button>
        </div>
        <VitrinaAbierto />
      </section>
      <section className="portada portada-centrada portada-c">
        <p className="portada-lema">El museo donde el arte no termina en la obra.</p>
        <p className="portada-donde">Empezamos en Resistencia, Chaco, la ciudad de las esculturas.</p>
        <ul className="muro" aria-label="Obras de la colección">
          <li>
            <a className="rec rec-tuyo" href="#/abrir">
              <span className="rec-mas" aria-hidden="true">+</span>
              <span>
                <span className="rec-titulo">Tu obra va acá</span>
                <span className="rec-de">Subís la foto de tu obra, queda firmada a tu nombre y cobrás el {precios.parte.toLocaleString("es-AR")}% de cada huella que reciba.</span>
              </span>
            </a>
          </li>
          {/* Cuando la base contestó, una obra que no está publicada no deja una tarjeta vacía. */}
          {tarjetasDe(vivas).map((o, i) => (
            <Tarjeta key={o.titulo} o={o} vivo={vivas?.get(o.titulo)} primera={i === 0} />
          ))}
        </ul>
        <p className="libre">
          <a className="enlace-tocable" href="#/umbral-abierto">Ver los UMBRAL ABIERTO y sus monedas</a> o <a className="enlace-tocable" href={`#/obra/${OBRA_CON_SELLO}`}>una obra con el sello Estuve ahí</a>.
          ¿Tenés un museo? Sos el anfitrión y armás tu UMBRAL ABIERTO. <a className="enlace-tocable" href="#/que-es">Mirá lo que le ofrecemos a los museos y a la Bienal</a>.
        </p>
      </section>
      <PortadaMas vivas={vivas} precios={precios} />
    </>
  );
}
