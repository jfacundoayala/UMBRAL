// Cuentas claras: el reparto y las reglas, leídos en vivo de la red, y los avisos fechados.
import { useEffect, useState } from "react";
import { obras } from "./base";
import { CONTRATO_ID, RED } from "./config";
import { MONEDAS, nombreMoneda, plata } from "./comun";
import { preciosVigentes, repartoVigente } from "./umbral";

type Precio = { codigo: string; huella: bigint; continuar: bigint };

const AVISOS: { fecha: string; texto: string }[] = [
  { fecha: "28 de noviembre de 2026", texto: "Abrimos la Colección 001, con objetos, cartas y memorias que suenan, de Resistencia y alrededores." },
  { fecha: "27 de noviembre de 2026", texto: "Nueva identidad del museo, nueva placa con QR y nuevo sello UMBRAL ABIERTO." },
  { fecha: "Pendiente", texto: "Pasar de la demostración al uso real. Antes vamos a fijar el porcentaje de cada obra y pedir la firma de varias personas para cualquier cambio." },
];

export function Cuentas() {
  const [reparto, setReparto] = useState<{ autor: number; tesoro: string } | null>(null);
  const [precios, setPrecios] = useState<Precio[]>([]);
  const [numeros, setNumeros] = useState<{ obras: number; huellas: number } | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    repartoVigente().then(setReparto).catch(() => setError(true));
    Promise.all(MONEDAS.map((m) => preciosVigentes(m.id).then((p) => ({ codigo: m.codigo, ...p }))))
      .then(setPrecios)
      .catch(() => setError(true));
    obras("nuevas")
      .then((o) => setNumeros({ obras: o.length, huellas: o.reduce((s, h) => s + (h.respuestas_publicadas ?? 0), 0) }))
      .catch(() => setError(true));
  }, []);

  const umbral = reparto ? `${(100 - reparto.autor).toLocaleString("es-AR")}%` : "…";

  return (
    <section className="hoja angosta cuentas">
      <p className="rotulo">Cuentas claras</p>
      <h1 className="titulo">A dónde va cada huella</h1>
      <p className="sub">Todo lo que se paga en UMBRAL queda escrito en un registro público. Esto no lo escribimos a mano, se lee en vivo de ese registro.</p>
      {error && <p className="aviso-error" role="alert">No pudimos leer todo de la red. Probá de nuevo en un rato.</p>}

      <h2 className="h3">En la exposición de una institución</h2>
      <div className="cuentas-reparto">
        <div><b>20%</b><span>para sostener UMBRAL</span></div>
        <div><b>Hasta 40%</b><span>para la institución, lo que se acuerde</span></div>
        <div><b>El resto</b><span>para quien hizo la obra, nunca menos del 30%</span></div>
      </div>
      <p>Pasa solo si el artista acepta la exposición con su firma. Mirar es gratis. Por ejemplo: 50% el artista, 30% la institución y 20% UMBRAL.</p>
      <p><b>Por qué el 20%.</b> UMBRAL pone la plataforma, el registro público, la moneda de cada exposición con su diseño, los códigos de cada obra, el panel de la institución y el acompañamiento el día del evento.</p>
      <h2 className="h3">Una obra fuera de una exposición</h2>
      <div className="cuentas-reparto">
        <div><b>{umbral}</b><span>para sostener UMBRAL</span></div>
        <div><b>El resto</b><span>para quien hizo la obra</span></div>
      </div>

      {precios.length > 0 && (
        <ul className="cuentas-lista">
          {precios.map((p) => (
            <li key={p.codigo}>
              {nombreMoneda(p.codigo)} · exponer una obra <b>{plata(p.huella, p.codigo)}</b> · dejar una huella <b>{plata(p.continuar, p.codigo)}</b>
            </li>
          ))}
        </ul>
      )}
      {numeros && (
        <p>Hoy hay <b>{numeros.obras}</b> obras en la colección y <b>{numeros.huellas}</b> huellas publicadas.</p>
      )}
      <p className="cuentas-enlaces">
        <a href={`${RED.explorador}/contract/${CONTRATO_ID}`} target="_blank" rel="noopener noreferrer">Ver el registro público ↗</a>
        {reparto && (
          <a href={`${RED.explorador}/account/${reparto.tesoro}`} target="_blank" rel="noopener noreferrer">Ver la cuenta de UMBRAL ↗</a>
        )}
      </p>

      <h2 className="h3">Quién paga qué</h2>
      <ul>
        <li><b>El público</b> mira gratis. Si una obra lo toca, deja su huella o le da un aporte.</li>
        <li><b>Las salas</b> organizan encuentros en persona, abiertos a quien quiera ir. Al llegar, la sala registra tu visita y tu huella lleva el sello Estuve ahí.</li>
        <li><b>Cada obra</b> puede tener su placa con QR, con el sello de quien la expuso, para poner al lado de la pieza. Conecta el objeto con su registro público.</li>
      </ul>

      <h2 className="h3">Reglas que se cumplen solas</h2>
      <ul>
        <li>Lo que junta un artista solo lo retira el artista, con su firma.</li>
        <li>El fondo de una sala solo lo retira su museo.</li>
        <li>Nadie puede meter una obra en una muestra sin que el artista acepte.</li>
        <li>La parte del artista nunca baja del 30%.</li>
      </ul>

      <h2 className="h3">Lo que todavía puede cambiar (y cómo lo vamos a cerrar)</h2>
      <p>Hoy UMBRAL puede cambiar la parte general del artista, siempre entre 30% y 100%, y mejorar el sistema. Cada uno de esos cambios se avisa antes y recién se puede aplicar un día después. Los precios y la moderación no tienen plazo. Lo contamos acá para que no haya sorpresas. Por ahora los cambios los firma una sola persona. Antes del uso real van a hacer falta varias firmas, y el porcentaje va a quedar fijo en cada obra desde que se expone.</p>

      <h2 className="h3">Avisos</h2>
      <ul className="cuentas-avisos">
        {AVISOS.map((a) => (
          <li key={a.texto}><span>{a.fecha}</span>{a.texto}</li>
        ))}
      </ul>
    </section>
  );
}
