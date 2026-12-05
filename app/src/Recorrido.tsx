// El recorrido en dos minutos: lo que conviene tocar para entender UMBRAL y, al lado de cada paso,
// su comprobante público en la red de pruebas. Pensado para quien evalúa el proyecto.
import { CONTRATO_ID, SELLOS_ID } from "./config";
import { PRECIO_HUELLA_USD, REPARTO_EJEMPLO as R } from "./reparto";
import "./Recorrido.css";

const TX = (h: string) => `https://stellar.expert/explorer/testnet/tx/${h}`;
const CONTRATO = (c: string) => `https://stellar.expert/explorer/testnet/contract/${c}`;
const OBRA = "/obra/26f86b5afed31f2c262a0ec9257cdb4885eec337fcbc797616034ef3e4eb1ad3";

const PASOS: { titulo: string; texto: string; ver: [string, string]; prueba: [string, string] }[] = [
  {
    titulo: "Un museo abre su exposición",
    texto: "Cada museo, galería o la Bienal arma su UMBRAL ABIERTO, con sus obras y su propia moneda. Entrar y mirar es gratis.",
    ver: ["Ver los UMBRAL ABIERTO", "/umbral-abierto"],
    prueba: ["Se abre una exposición", TX("2771629a365a0afa120431d5d1bc885609632a9b0044f0452d20d17391684403")],
  },
  {
    titulo: "Quien llega se lleva la moneda",
    texto: "En la puerta, el museo escanea el código de la persona y le entrega su moneda Estuve ahí: única, numerada y gratis.",
    ver: ["Ver la moneda Nº 1", "/sello/1"],
    prueba: ["La sala entrega la primera moneda", TX("d33618b0f465f7a5030af7ac84d01293af80a6cf509de35ff8c38048748cb0ae")],
  },
  {
    titulo: "Frente a la obra, deja su huella",
    texto: `Unas palabras sobre lo que sintió y ${PRECIO_HUELLA_USD} dólares, que se reparten en el mismo pago. En la exposición de un museo: ${R.artista}% al artista, ${R.institucion}% al museo y ${R.umbral}% a UMBRAL. Fuera de una exposición: 65% al artista y 35% a UMBRAL.`,
    ver: ["Ver una obra y su hilo de huellas", OBRA],
    prueba: ["Una huella en la exposición de un museo, repartida 35/35/30", TX("a890895a31404dbdbafe3e9efcd2e178347096e165a73ab0d599c1378a15d833")],
  },
  {
    titulo: "El artista y el museo cobran cuando quieren",
    texto: "Cada parte queda a nombre de su dueño desde el primer segundo. Cada uno la retira solo, sin pedirle permiso a nadie.",
    ver: ["Ver Cuentas claras", "/cuentas"],
    prueba: ["El artista cobra su parte de la exposición", TX("faad68eba5ce00cae9db74b1da5feee958a45945a7f7840cdb34e2323b6a6429")],
  },
];

export function Recorrido() {
  return (
    <section className="hoja recorrido">
      <p className="rotulo">Recorrido en 2 minutos</p>
      <h1 className="titulo">
        Así funciona UMBRAL, <em>paso a paso.</em>
      </h1>
      <p className="sub">
        Cuatro pasos para ver todo el circuito: del museo que abre su exposición al artista que cobra. Cada paso tiene su
        comprobante público, que cualquiera puede revisar. Todo corre en la red de pruebas de Stellar, sin dinero real.
      </p>
      <ol className="recorrido-pasos">
        {PASOS.map((p, i) => (
          <li key={p.titulo}>
            <span className="recorrido-n">0{i + 1}</span>
            <div>
              <h2>{p.titulo}</h2>
              <p>{p.texto}</p>
              <p className="recorrido-enlaces">
                <a className="btn" href={p.ver[1]}>
                  {p.ver[0]}
                </a>
                <a className="recorrido-prueba" href={p.prueba[1]} target="_blank" rel="noopener noreferrer">
                  Comprobante: {p.prueba[0]} <span aria-hidden="true">↗</span>
                </a>
              </p>
            </div>
          </li>
        ))}
      </ol>
      <div className="recorrido-cierre">
        <h2 className="h3">Pruébalo tú</h2>
        <p>
          Entra con una cuenta nueva, carga saldo de prueba gratis con un toque y deja tu huella en cualquier obra. Tu nombre
          aparece junto a la obra y el pago se reparte en el momento.
        </p>
        <p className="recorrido-enlaces">
          <a className="btn lleno" href="/entrar">
            Entrar y probar
          </a>
          <a className="btn" href="/obras">
            Ver todas las obras
          </a>
        </p>
        <p className="sub">
          Los contratos:{" "}
          <a href={CONTRATO(CONTRATO_ID)} target="_blank" rel="noopener noreferrer">
            UMBRAL
          </a>{" "}
          y{" "}
          <a href={CONTRATO(SELLOS_ID)} target="_blank" rel="noopener noreferrer">
            monedas Estuve ahí
          </a>
          . El código es abierto y se puede{" "}
          <a href="https://github.com/jfacundoayala/umbral" target="_blank" rel="noopener noreferrer">
            ver en GitHub
          </a>
          .
        </p>
      </div>
    </section>
  );
}
