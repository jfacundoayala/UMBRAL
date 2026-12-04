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
    prueba: ["Se abre una exposición", TX("201f0c004a28f055b1eae54c92acc1ffb6f855cfe82d49fa89345c462a018e08")],
  },
  {
    titulo: "Quien llega se lleva la moneda",
    texto: "En la puerta, el museo escanea el código de la persona y le entrega su moneda Estuve ahí: única, numerada y gratis.",
    ver: ["Ver la moneda Nº 1", "/sello/1"],
    prueba: ["La sala entrega la primera moneda", TX("ea9bb875bafa255d3d6758c88e79080e9414d7a23c3f1e02d938a2c64e30960e")],
  },
  {
    titulo: "Frente a la obra, deja su huella",
    texto: `Unas palabras sobre lo que sintió y ${PRECIO_HUELLA_USD} dólares, que se reparten en el mismo pago. En la exposición de un museo: ${R.artista}% al artista, ${R.institucion}% al museo y ${R.umbral}% a UMBRAL. Fuera de una exposición, la mayor parte es del artista.`,
    ver: ["Ver una obra y su hilo de huellas", OBRA],
    prueba: ["Una huella repartida en el mismo pago", TX("63e11a6634b0a6f2f8900169181bf7c24c1578d228ac08a74bffff69145294f8")],
  },
  {
    titulo: "El artista cobra cuando quiere",
    texto: "Su parte queda a su nombre desde el primer segundo. La retira él solo, sin pedirle permiso a nadie.",
    ver: ["Ver Cuentas claras", "/cuentas"],
    prueba: ["El artista cobra", TX("6c09fa0516a570510a35f1c941924d55e2d4edeaba6723d8a193237165575a33")],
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
