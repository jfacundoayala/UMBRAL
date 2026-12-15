// Cuentas claras: what each thing costs, who pays it and where it goes. Prices and the artist's share
// outside an exhibition are read live from the contract; until they arrive (or if the network does not answer)
// the values in force today are shown.
import { useEffect, useState } from "react";
import { obras } from "./base";
import { CONTRATO_ID, MONEDA_ID, RED, UNIDAD, XLM_ID } from "./config";
import { plata } from "./comun";
import { PRECIO_EXPONER_USD, PRECIO_HUELLA_USD, REPARTO_EJEMPLO as R } from "./reparto";
import { cambiosPendientes, encuentros, leerGobierno, preciosVigentes, repartoVigente, topesDeSalas } from "./umbral";
import { textoCambio, textoTope, type CambioPendiente } from "./avisos-red";
import "./Cuentas.css";

const AVISOS: { fecha: string; texto: string }[] = [
  { fecha: "7 de diciembre de 2026", texto: "El fondo con el que una sala invita a sus visitantes solo paga los precios que el museo vio. Si un precio sube, el fondo espera a que el museo lo acepte. Lo anunciamos el 6 de diciembre, con un día de aviso." },
  { fecha: "6 de diciembre de 2026", texto: "El museo elige qué artistas entran a su exposición, y la parte de UMBRAL pasa a una cuenta separada de la que administra. Lo anunciamos el 5 de diciembre, con un día de aviso." },
  { fecha: "5 de diciembre de 2026", texto: "Fuera de una exposición, el artista pasa a llevarse el 65% de cada huella y UMBRAL el 35%. Los aportes se reparten igual. Lo anunciamos el 4 de diciembre, con un día de aviso." },
  { fecha: "4 de diciembre de 2026", texto: "La huella pasa a 5 dólares y exponer una obra a 10. En la exposición de un museo, el museo y el artista se llevan el 35% cada uno." },
  { fecha: "28 de noviembre de 2026", texto: "Abrimos la Colección 001, con objetos, cartas y memorias que suenan, de Resistencia y alrededores." },
  { fecha: "27 de noviembre de 2026", texto: "Nueva identidad del museo, nueva placa con QR y nuevo sello UMBRAL ABIERTO." },
  { fecha: "Pendiente", texto: "Pasar de la demostración al uso real. Antes vamos a fijar el porcentaje de cada obra y pedir la firma de varias personas para cualquier cambio." },
];

/** Shown as "1 dólar", "1,75 dólares". */
const dolares = (x: number) =>
  `${x.toLocaleString("es-AR", { minimumFractionDigits: Number.isInteger(x) ? 0 : 2, maximumFractionDigits: 2 })} ${x === 1 ? "dólar" : "dólares"}`;
const aNumero = (minimas: bigint) => Number(minimas) / Number(UNIDAD);

/** Shown as "1 día", "7 días", "3 horas". */
const duracion = (segundos: number) => {
  if (segundos % 86_400 === 0) return `${segundos / 86_400} ${segundos === 86_400 ? "día" : "días"}`;
  const horas = Math.round(segundos / 3_600);
  return `${horas} ${horas === 1 ? "hora" : "horas"}`;
};

export function Cuentas() {
  const [autor, setAutor] = useState(80);
  const [tesoro, setTesoro] = useState<string | null>(null);
  const [precio, setPrecio] = useState({ huella: PRECIO_HUELLA_USD, exponer: PRECIO_EXPONER_USD });
  const [prueba, setPrueba] = useState<{ huella: bigint; exponer: bigint } | null>(null);
  const [numeros, setNumeros] = useState<{ obras: number; huellas: number } | null>(null);
  const [error, setError] = useState(false);
  const [gobierno, setGobierno] = useState<{ plazo: number; firmas: number | null } | null>(null);
  const [cambios, setCambios] = useState<CambioPendiente[] | null>(null);
  const [topes, setTopes] = useState<{ nombre: string; texto: string }[] | null>(null);

  useEffect(() => {
    repartoVigente()
      .then((r) => {
        setAutor(r.autor);
        setTesoro(r.tesoro);
      })
      .catch(() => setError(true));
    preciosVigentes(MONEDA_ID)
      .then((p) => setPrecio({ huella: aNumero(p.continuar), exponer: aNumero(p.huella) }))
      .catch(() => setError(true));
    preciosVigentes(XLM_ID)
      .then((p) => setPrueba({ huella: p.continuar, exponer: p.huella }))
      .catch(() => undefined);
    leerGobierno()
      .then(setGobierno)
      .catch(() => undefined);
    cambiosPendientes()
      .then(setCambios)
      .catch(() => setError(true));
    encuentros()
      .then(async (lista) => {
        const t = await topesDeSalas(lista.map((e) => e.sala), MONEDA_ID);
        setTopes(lista.map((e, i) => ({ nombre: e.nombre, texto: textoTope(t[i].tope, t[i].fondo, (m) => plata(m, "USDC")) })));
      })
      .catch(() => undefined);
    obras("nuevas")
      .then((o) => setNumeros({ obras: o.length, huellas: o.reduce((s, h) => s + (h.respuestas_publicadas ?? 0), 0) }))
      .catch(() => setError(true));
  }, []);

  const h = precio.huella;
  const enMuestra = [
    { quien: "el museo", pct: R.institucion },
    { quien: "el artista", pct: R.artista },
    { quien: "UMBRAL", pct: R.umbral },
  ];
  const enColeccion = [
    { quien: "quien hizo la obra", pct: autor },
    { quien: "UMBRAL", pct: 100 - autor },
  ];

  return (
    <section className="hoja cuentas">
      <p className="rotulo">Cuentas claras</p>
      <h1 className="titulo">Cuánto cuesta y a dónde va</h1>
      <p className="sub">
        En UMBRAL se paga con dólares digitales: cada uno vale un dólar. Cada pago queda en un registro público que
        cualquiera puede revisar, y los precios de esta página se leen en vivo de ese registro.
      </p>
      {error && <p className="aviso-error" role="alert">No pudimos leer todo del registro. Te mostramos los valores de hoy; probá de nuevo en un rato.</p>}

      <h2 className="h3">Quién paga qué</h2>
      <ul className="cuentas-roles">
        <li>
          <p className="cuentas-rol">Si sos artista</p>
          <b className="cuentas-cifra">{dolares(precio.exponer)}</b>
          <p>Para exponer una obra, una sola vez. Guarda tu obra con su registro público y su placa con QR.</p>
          <p className="cuentas-chico">Si un museo te invita a su exposición, lo paga el museo.</p>
        </li>
        <li>
          <p className="cuentas-rol">Si vas a mirar</p>
          <b className="cuentas-cifra">Gratis</b>
          <p>Entrar, mirar y llevarte la moneda Estuve ahí.</p>
          <p className="cuentas-chico">Si una obra te mueve algo, dejás tu huella: unas palabras y {dolares(h)}.</p>
        </li>
        <li>
          <p className="cuentas-rol">Si sos un museo</p>
          <b className="cuentas-cifra">Gratis</b>
          <p>Sumarte no cuesta nada.</p>
          <p className="cuentas-chico">Te llevás el {R.institucion}% de cada huella que dejan en tu exposición. Si invitás a un artista, pagás vos sus {dolares(PRECIO_EXPONER_USD)} para exponer.</p>
        </li>
      </ul>

      <h2 className="h3">A dónde van los {dolares(h)} de cada huella</h2>
      <div className="cuentas-caso">
        <h3>En la exposición de un museo</h3>
        <div className="cuentas-barra" role="img" aria-label={enMuestra.map((p) => `${p.pct}% para ${p.quien}`).join(", ")}>
          {enMuestra.map((p) => (
            <span key={p.quien} style={{ flexGrow: p.pct }}>
              <b>{p.pct}%</b>
              <span>{dolares((h * p.pct) / 100)} para {p.quien}</span>
            </span>
          ))}
        </div>
        <p className="cuentas-chico">El museo pone la sala y trae a la gente, por eso se lleva lo mismo que el artista. Solo pasa si el artista acepta la exposición con su firma.</p>
      </div>
      <div className="cuentas-caso">
        <h3>En la colección, fuera de una exposición</h3>
        <div className="cuentas-barra" role="img" aria-label={enColeccion.map((p) => `${p.pct}% para ${p.quien}`).join(", ")}>
          {enColeccion.map((p) => (
            <span key={p.quien} style={{ flexGrow: p.pct }}>
              <b>{p.pct}%</b>
              <span>{dolares((h * p.pct) / 100)} para {p.quien}</span>
            </span>
          ))}
        </div>
        <p className="cuentas-chico">Cuando alguien deja su huella en tu obra desde la web, sin exposición de por medio.</p>
      </div>
      <p className="cuentas-chico">
        Los {dolares(precio.exponer)} de exponer una obra van completos a UMBRAL: sostienen la web, el registro y la moneda que se regala a cada visitante.
      </p>

      {prueba && (
        <p className="cuentas-prueba">
          Esto es una demostración: también podés pagar con saldo de prueba, que es gratis. Exponer una obra cuesta {plata(prueba.exponer, "XLM")} y dejar una huella {plata(prueba.huella, "XLM")}.
        </p>
      )}

      {numeros && (
        <p>Hoy hay <b>{numeros.obras}</b> obras en la colección y <b>{numeros.huellas}</b> huellas publicadas.</p>
      )}
      <p className="cuentas-enlaces">
        <a href={`${RED.explorador}/contract/${CONTRATO_ID}`} target="_blank" rel="noopener noreferrer">Ver el registro público ↗</a>
        {tesoro && (
          <a href={`${RED.explorador}/account/${tesoro}`} target="_blank" rel="noopener noreferrer">Ver la cuenta de UMBRAL ↗</a>
        )}
      </p>

      <h2 className="h3">Reglas que se cumplen solas</h2>
      <ul className="cuentas-reglas">
        <li>Lo que junta un artista solo lo retira el artista, con su firma.</li>
        <li>El fondo de una sala solo lo retira su museo.</li>
        <li>Nadie puede meter una obra en una exposición sin que el artista acepte.</li>
        <li>La parte del artista nunca baja del 30%.</li>
      </ul>

      <h2 className="h3">Lo que todavía puede cambiar</h2>
      <p>
        Hoy UMBRAL puede cambiar la parte del artista fuera de una exposición, siempre entre 30% y 100%, y mejorar el sistema.{" "}
        {gobierno === null
          ? "Esos cambios se avisan antes de aplicarse."
          : gobierno.plazo === 0
            ? "En esta demostración, en la red de pruebas, esos cambios se pueden aplicar apenas se anuncian, para probarlos sin esperar. En la red real van a tener 7 días de aviso."
            : `Esos cambios se avisan antes y recién se aplican ${duracion(gobierno.plazo)} después.`}{" "}
        Los precios se pueden cambiar en el momento y siempre se anuncian acá abajo.{" "}
        {gobierno?.firmas == null
          ? ""
          : gobierno.firmas > 1
            ? `Cualquier cambio necesita la firma de ${gobierno.firmas} personas del equipo.`
            : "Por ahora los cambios los firma una sola persona. Antes del uso real van a hacer falta varias firmas."}
      </p>

      <h2 className="h3">Cambios anunciados</h2>
      {cambios === null ? (
        <p className="cuentas-chico">Leyendo el registro…</p>
      ) : cambios.length === 0 ? (
        <p className="cuentas-chico">Hoy no hay ningún cambio anunciado.</p>
      ) : (
        <ul className="cuentas-avisos">
          {cambios.map((c) => (
            <li key={`${c.contrato}-${c.tipo}`}>{textoCambio(c)}</li>
          ))}
        </ul>
      )}

      {topes && topes.length > 0 && (
        <>
          <h2 className="h3">El fondo de cada sala</h2>
          <p className="cuentas-chico">
            Un museo puede cargar un fondo para pagar las huellas de quienes invita. Lo máximo que paga por huella lo decide el museo:
            si un precio sube, el fondo espera a que el museo lo acepte. Si alguien deja más, la diferencia la pone esa persona.
          </p>
          <ul className="cuentas-avisos">
            {topes.map((t) => (
              <li key={t.nombre}><span>{t.nombre}</span>{t.texto}</li>
            ))}
          </ul>
        </>
      )}

      <h2 className="h3">Avisos</h2>
      <ul className="cuentas-avisos">
        {AVISOS.map((a) => (
          <li key={a.texto}><span>{a.fecha}</span>{a.texto}</li>
        ))}
      </ul>
    </section>
  );
}
