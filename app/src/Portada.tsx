// Portada (28/11, noche): el cliente es la institución (museo, galería o la Bienal), no la persona suelta.
// Primero los UMBRAL ABIERTO con sus obras y sus monedas, al lado de la invitación. Abajo, cada UMBRAL ABIERTO
// con sus obras adentro. Mirar es libre y no pide cuenta.
import { useEffect, useState } from "react";
import { ir } from "./comun";
import { PortadaMas } from "./PortadaMas";
import { SalasAbiertas, VitrinaAbierto } from "./VitrinaAbierto";
import { usePreciosVivos } from "./preciosVivos";
import { obrasDePortadaEnVivo, type EnVivo } from "./portadaObras";

/** Las obras en vivo que usa "Cómo funciona" para su ejemplo. */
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

export default function Portada() {
  const vivas = useObrasDePortada();
  const precios = usePreciosVivos();
  const parte = precios.parte.toLocaleString("es-AR");
  return (
    <>
      {/* Lo primero que se ve: la invitación a la izquierda y los UMBRAL ABIERTO, con sus obras y sus monedas, a la derecha. */}
      <section className="portada-abierta">
        <p className="rotulo portada-rotulo pa-rotulo">Más allá de lo tangible</p>
        <h1 className="pa-titulo">
          Andá al museo. <em>Dejá tu huella en el arte.</em>
        </h1>
        <p className="bajada pa-bajada">
          <b>UMBRAL ABIERTO es una exposición de un museo o una galería con UMBRAL, en la sala y en tu celular.</b> Si vas te llevás la
          moneda del lugar y tu nombre queda junto a la obra. El {parte}% de cada huella va al artista. Y soñamos con llevarlo a la Bienal.
        </p>
        <div className="portada-elegir pa-elegir">
          <button className="elegir elegir-mirar" onClick={() => ir("/obras")}>
            <span className="elegir-titulo">Vengo a mirar <span aria-hidden="true">→</span></span>
            <span className="elegir-sub">Gratis, sin crear una cuenta.</span>
          </button>
          <button className="elegir elegir-exponer" onClick={() => ir("/que-es")}>
            <span className="elegir-titulo">Tengo un museo o una galería <span aria-hidden="true">→</span></span>
            <span className="elegir-sub">Armá tu UMBRAL ABIERTO. Mirá lo que te ofrecemos.</span>
          </button>
        </div>
        <VitrinaAbierto />
      </section>
      <section className="portada portada-centrada portada-c portada-lemas">
        <p className="portada-lema">El museo donde el arte no termina en la obra.</p>
        <p className="portada-donde">Empezamos en Resistencia, Chaco, la ciudad de las esculturas.</p>
      </section>
      <SalasAbiertas />
      <PortadaMas vivas={vivas} precios={precios} />
    </>
  );
}
