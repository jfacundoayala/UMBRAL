// Label to stick beside the physical work (sculpture, mural, work in a room).
// The QR leads to the work's page: whoever is standing in front of it leaves their stamp from their phone.
import { useEffect, useState } from "react";
import { constelacion, type Huella } from "./base";
import { firmarMensaje } from "./billetera";
import { corta, ir, mensajeError } from "./comun";
import type { Sesion } from "./Pantallas";
import { codigoCorto, firmaEnHex, mensajePlaca } from "./placa-firma";
import { Cartela } from "./Cartela";
import { abiertoDe, lugarEnFicha } from "./VitrinaAbierto";
import "./Placa.css";
import { Cargando } from "./Cargando";

const enlacePlaca = (id: string, firma: string) => `${location.origin}/obra/${id}?desde=placa&f=${firma}`;

export function Placa({ id, sesion }: { id: string; sesion: Sesion }) {
  const [obra, setObra] = useState<Huella | null | undefined>(undefined);
  const [firma, setFirma] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    let vivo = true;
    constelacion(id)
      .then((d) => {
        if (!vivo) return;
        setObra(d.obra);
      })
      .catch(() => vivo && setObra(null));
    return () => {
      vivo = false;
    };
  }, [id]);


  async function firmarPlaca(cuenta: string) {
    setError("");
    setOcupado(true);
    try {
      setFirma(firmaEnHex(await firmarMensaje(mensajePlaca(obra!), cuenta)));
    } catch (e) {
      setError(/clos|cancel|reject|denied|dismiss/i.test(mensajeError(e)) ? "Cancelaste la firma." : `No se pudo firmar: ${mensajeError(e)}`);
    } finally {
      setOcupado(false);
    }
  }

  if (obra === undefined) return <Cargando hoja />;
  if (!obra || obra.estado === "retirada") {
    return (
      <section className="hoja">
        <p>Esa obra no está publicada.</p>
        <button className="btn" onClick={() => ir("/obras")}>Volver a las obras</button>
      </section>
    );
  }

  const esSuya = sesion.cuenta === obra.autor;
  const abierto = abiertoDe(id);
  if (!firma) {
    return (
      <section className="hoja placa-pedido">
        <button className="volver" onClick={() => ir(`/obra/${id}`)}>← Volver a la obra</button>
        <h1 className="titulo">Etiqueta de obra: “{obra.titulo}”</h1>
        <p>
          La etiqueta de obra va al lado de la obra física: en la calle, en una plaza o en una sala. Quien la tiene enfrente escanea el código y deja su huella desde el celular.
        </p>
        <p className="sub">
          Solo la cuenta que expuso la obra puede crear su etiqueta, y la confirma desde su cuenta (gratis, no es un pago). La firma sirve solo para esta obra: al escanearla, UMBRAL muestra si la firmó esa cuenta y el código de la obra, que tiene que coincidir con el de la etiqueta. Igual, lo que se paga siempre va a la cuenta de la obra registrada en el contrato.
        </p>
        {!sesion.cuenta ? (
          <button className="btn lleno" onClick={() => sesion.entrar()}>Entrar con la cuenta de la obra</button>
        ) : esSuya ? (
          <button className="btn lleno" disabled={ocupado} onClick={() => firmarPlaca(sesion.cuenta!)}>{ocupado ? "Confirmá en tu cuenta…" : "Crear la etiqueta"}</button>
        ) : (
          <p className="error">Esta obra la expuso otra cuenta ({corta(obra.autor)}). Entrá con esa cuenta para crear su etiqueta.</p>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </section>
    );
  }

  return (
    <section className="placa-pantalla">
      <div className="placa-acciones no-imprimir">
        <button className="volver" onClick={() => ir(`/obra/${id}`)}>← Volver a la obra</button>
        <p className="sub">
          Imprimila en cartulina (15 × 10 cm) y pegala al lado de la obra. Quien la tiene enfrente escanea el código y deja su huella desde el celular.
        </p>
        <button className="btn lleno" onClick={() => window.print()}>Imprimir la etiqueta</button>
      </div>

      <div className="placa-marco">
        <Cartela
          className="cartela-papel"
          titulo={obra.titulo ?? ""}
          autor={obra.nombre}
          detalle={abierto && lugarEnFicha(abierto)}
          enlace={enlacePlaca(id, firma)}
          codigo={codigoCorto(id)}
          pie={`firmada por ${corta(obra.autor)}`}
        />
      </div>
    </section>
  );
}
