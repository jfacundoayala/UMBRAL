// La cartela de UMBRAL: el cartoncito que va al lado de la obra en la sala, con el logo, la obra y el QR
// para dejar la huella. Es papel impreso, sin chip. La misma pieza se ve en la web (ficha de la obra,
// Para instituciones) y se imprime desde /placa/<id>.
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Isotipo } from "./Isotipo";
import "./Cartela.css";

type Props = {
  titulo: string;
  autor?: string | null;
  /** Línea chica bajo el autor: la técnica, el año o el museo. */
  detalle?: string | null;
  /** A dónde lleva el QR: la ficha de la obra con el formulario abierto. */
  enlace: string;
  /** Código corto de la obra (ABCD-1234), para comprobar que la cartela es de esta obra. */
  codigo: string;
  /** Texto chico del pie, a la derecha del código. */
  pie?: string;
  className?: string;
};

export function Cartela({ titulo, autor, detalle, enlace, codigo, pie, className }: Props) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    let vivo = true;
    QRCode.toString(enlace, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#2B2C1E", light: "#00000000" } })
      .then((s) => vivo && setQr(s))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [enlace]);

  return (
    <article className={`cartela${className ? ` ${className}` : ""}`} aria-label={`Cartela de ${titulo}`}>
      <div className="cartela-hoja">
      <div className="cartela-marca">
        <Isotipo className="cartela-iso" grosor={1.8} />
        <span>UMBRAL</span>
      </div>
      <div className="cartela-cuerpo">
        <div className="cartela-obra">
          <p className="cartela-titulo">{titulo}</p>
          {autor && <p className="cartela-autor">{autor}</p>}
          {detalle && <p className="cartela-detalle">{detalle}</p>}
          <p className="cartela-llamado">
            Si esta obra te movió algo,
            <br />
            <b>escaneá y dejá tu huella.</b>
          </p>
          <p className="cartela-letra">Unas palabras y 5 dólares. Le llegan al artista y al museo en segundos.</p>
        </div>
        <div className="cartela-qr">
          <div className="cartela-qr-codigo" role="img" aria-label="Código QR para dejar tu huella en esta obra" dangerouslySetInnerHTML={{ __html: qr }} />
          <span>Escaneá con la cámara</span>
        </div>
      </div>
      <div className="cartela-pie">
        <span>Mirar es libre</span>
        <span>
          Obra {codigo}
          {pie ? ` · ${pie}` : ""}
        </span>
      </div>
      </div>
    </article>
  );
}

/** La cartela apoyada en la pared, al lado de la obra: así se ve en la sala. */
export function CartelaEnSala({ foto, ...cartela }: Props & { foto?: string | null }) {
  return (
    <figure className="cartela-sala">
      <div className="cartela-pared">
        {foto && (
          <span className="cartela-cuadro">
            <img src={foto} alt="" loading="lazy" />
          </span>
        )}
        <Cartela {...cartela} />
      </div>
      <figcaption>
        Así va la cartela al lado de la obra. El museo la imprime en cartulina y la pega en la pared: sin placas ni chips.
      </figcaption>
    </figure>
  );
}
