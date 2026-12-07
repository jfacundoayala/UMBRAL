// Portada (05/12, rehecha): una frase, la moneda en el centro y dos puertas, una para quien va
// y otra para el museo. Después, tres pasos, la demo, las monedas, lo que queda en un museo y en la Bienal, y el cierre.
// El reparto y la Bienal se cuentan en "Qué es". Nada de esta pantalla espera a la red.
// Los estilos están en Portada.css.
import { identidad } from "./anfitriones";
import { EjemploBienal, EjemploMuseo } from "./Ejemplos";
import { LasMonedas } from "./LasMonedas";
import { MonedaGiratoria as Moneda } from "./MonedaGiratoria";
import { PRECIO_HUELLA_USD, REPARTO_EJEMPLO as R } from "./reparto";
import { StellarMarca } from "./StellarMarca";
import "./Portada.css";

/** La obra de la demo: está en la exposición de ejemplo del Museo de Medios, abierta en la red de pruebas
 *  con 35% para la institución (muestra Nº 1, hasta el 4/6/2027). Una huella ahí se reparte 35/35/30. */
const OBRA_DEMO = "/obra/e383fbc62b9aa8c53edf9c5117de77c056b1a7abf8de945f958255e50ad546b4";

const DEMO = [
  "Abrí la obra y tocá “Entrar y dejar mi huella”. Si no tenés billetera, elegí Albedo: anda en el navegador.",
  "Si tu cuenta es nueva, tocá “Cargar saldo gratis”. Después elegí “Saldo de prueba (gratis)”, escribí lo que sentiste y confirmá.",
  "Tocá “Ver el comprobante público”: el pago quedó repartido en Stellar, 35% a quien hizo la obra, 35% al museo y 30% a UMBRAL.",
] as const;

const PASOS = [
  ["Vas", "Entrás gratis a la exposición de un museo o una galería."],
  ["Te llevás la moneda", "La sala te la da en la puerta. Prueba que estuviste."],
  ["Dejás tu huella", `Escaneás el QR de la obra que te movió: ${PRECIO_HUELLA_USD} dólares, y el artista cobra al instante.`],
] as const;

/**
 * La prueba del piloto con gente real: una foto y una frase de alguien que estuvo.
 * Vacío hasta que haya piloto: no se muestra nada inventado.
 */
const PRUEBA_REAL: { foto: string; alt: string; frase: string; quien: string } | null = null;

export default function Portada() {
  return (
    <div className="lp lp2">
      <section className="lp2-hero">
        <div className="lp2-hero-texto">
          <h1>
            Andá al museo.
            <br />
            Dejá tu huella.
            <br />
            <span className="lp2-acento">El artista cobra.</span>
          </h1>
          <p className="lp2-bajada">Exposiciones con entrada libre y una moneda para quien fue.</p>
        </div>
        <div className="lp2-hero-moneda" aria-hidden="true">
          <Moneda tema="pintura" {...identidad("pintura")} />
        </div>
      </section>

      <section className="lp2-puertas" aria-label="Por dónde entrar">
        <a className="lp2-puerta" href="/exposiciones">
          <span className="lp2-puerta-ceja">Voy a visitar</span>
          <b>Entrá gratis y llevate la moneda.</b>
          <span className="lp2-puerta-ir">
            Ver exposiciones <span aria-hidden="true">→</span>
          </span>
        </a>
        <a className="lp2-puerta lp2-puerta-oscura" href="/instituciones">
          <span className="lp2-puerta-ceja">Tengo un museo o una galería</span>
          <b>Sumarse no cuesta nada. Te llevás el {R.institucion}% de cada huella.</b>
          <span className="lp2-puerta-ir">
            Quiero abrir mi exposición <span aria-hidden="true">→</span>
          </span>
        </a>
      </section>

      <section className="lp2-bloque lp-sube" aria-labelledby="lp2-como">
        <h2 id="lp2-como" className="lp2-h2">Cómo funciona</h2>
        <ol className="lp2-pasos">
          {PASOS.map(([t, x], i) => (
            <li key={t}>
              <span className="lp2-n">{i + 1}</span>
              <b>{t}</b>
              <span>{x}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="lp2-bloque lp2-demo lp-sube" aria-labelledby="lp2-demo">
        <p className="lp2-puerta-ceja">Red de pruebas · sin dinero real</p>
        <h2 id="lp2-demo" className="lp2-h2">Probá la demo en un minuto</h2>
        <ol className="lp2-pasos">
          {DEMO.map((x, i) => (
            <li key={i}>
              <span className="lp2-n">{i + 1}</span>
              <span>{x}</span>
            </li>
          ))}
        </ol>
        <a className="btn lleno lp-btn" href={OBRA_DEMO}>
          Probá la demo <span aria-hidden="true">→</span>
        </a>
      </section>

      {PRUEBA_REAL && (
        <section className="lp2-bloque lp2-prueba lp-sube" aria-label="Así fue el piloto">
          <img src={PRUEBA_REAL.foto} alt={PRUEBA_REAL.alt} loading="lazy" />
          <blockquote>
            <p>{PRUEBA_REAL.frase}</p>
            <footer>{PRUEBA_REAL.quien}</footer>
          </blockquote>
        </section>
      )}

      <LasMonedas />

      <EjemploMuseo>
        <a className="btn lleno lp-btn" href="/instituciones">
          Quiero abrir mi exposición <span aria-hidden="true">→</span>
        </a>
      </EjemploMuseo>
      <EjemploBienal />

      <section className="lp2-cierre lp-sube" aria-labelledby="lp2-cierre">
        <h2 id="lp2-cierre">Sumarse no cuesta nada.</h2>
        <p>Tu sala, tus artistas y tu público. UMBRAL pone la moneda, el cobro y las cuentas claras.</p>
        <a className="btn lleno lp-btn" href="/instituciones">
          Quiero abrir mi exposición <span aria-hidden="true">→</span>
        </a>
        <a className="lp2-mas" href="/que-es">
          Cómo se reparte cada huella <span aria-hidden="true">→</span>
        </a>
        <StellarMarca className="grande lp-stellar" />
      </section>
    </div>
  );
}
