// UMBRAL's label: the little card that goes beside the work in the room, with the logo, the work and the QR
// for leaving the stamp. It is printed paper, with no chip. The same piece is seen on the web (the work's page,
// Para instituciones) and is printed from /placa/<id>.
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Isotipo } from "./Isotipo";
import "./Cartela.css";

type Props = {
  titulo: string;
  autor?: string | null;
  /** Small line under the author: the technique, the year or the museum. */
  detalle?: string | null;
  /** Where the QR leads: the work's page with the form open. */
  enlace: string;
  /** Short code of the work (ABCD-1234), to check that the label belongs to this work. */
  codigo: string;
  /** Small footer text, to the right of the code. */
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
    <article className={`cartela${className ? ` ${className}` : ""}`} aria-label={`Etiqueta de obra: ${titulo}`}>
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
          <p className="cartela-letra">Unas palabras y 5 USDC. Le llegan al artista y al museo en segundos.</p>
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

/** The label resting on the wall, beside the work: how it looks in the room. */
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
        Así va la etiqueta de obra en la sala: una tarjeta con un QR que abre la ficha de obra en el celular. El museo la imprime en cartulina y la pega en la pared.
      </figcaption>
    </figure>
  );
}
