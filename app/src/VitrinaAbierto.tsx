// La vitrina de la portada: los UMBRAL ABIERTO de ejemplo. Cada uno expone varias obras, de uno o de varios
// artistas (lo decide el museo), y tiene una sola moneda, la del museo.
// Es lo primero que se ve, así que no espera a la red: los datos están escritos acá (son las obras de cada
// ficha en #/umbral-abierto al 28/11) y las fotos son las miniaturas livianas de app/public/muestra.
// Son ejemplos pensados para estos museos, no exposiciones confirmadas.
import { identidad } from "./anfitriones";
import { Moneda } from "./Moneda";
import "./VitrinaAbierto.css";

type Obra = { id: string; de: string };
type Abierto = { tema: string; museo: string; titulo: string; obras: Obra[] };

/** Un UMBRAL ABIERTO por museo con sus obras. La primera es la que va grande en la vitrina. */
const ABIERTOS: Abierto[] = [
  {
    tema: "camara",
    museo: "Museo de Medios",
    titulo: "Cámaras y radio",
    obras: [
      { id: "8a17e13813e5605d81210217329ba4ec2df0d725adba22b4826db38b65541bad", de: "Hernán" },
      { id: "bbc4c0e86ca4c92640d8f391f4da4e8cec8d1f9faeeb93384d31bfd682dc72cd", de: "Marcela" },
      { id: "b613936c43920f627ca1ab8cc6fc632da475f6726f6005504222f545a5947e28", de: "Estela" },
      { id: "2338f11428e071452678cb81425a97e0f1038677a6f59edf1ae7be59f74d69bb", de: "Martín Ojeda" },
    ],
  },
  {
    tema: "cultura",
    museo: "Instituto de Cultura",
    titulo: "Puertas abiertas",
    obras: [
      { id: "a4b90b637d00f19b1a7cfc4d74285cba9dc61b595c3d587aaad5efd80c3c7e95", de: "Carla Méndez" },
      { id: "0efbeadfaca0492159f11b7b7a877070fe3d0eb3a45cc1af212cff6a75b179cd", de: "Marta Ríos" },
      { id: "55e4a1423a6e61f967359d880b941ebe79031d054b85421fe07ca29124c68b0d", de: "Victoria Acosta" },
    ],
  },
  {
    tema: "vasija",
    museo: "Museo del Hombre Chaqueño",
    titulo: "Manos del monte",
    obras: [
      { id: "673b6d8c445b20ac939ce10ad44a54e4fdac619876cd9c73930c8f61ef79d371", de: "Ana Galarza" },
      { id: "cdc454c10ad3be0d2568e4ec62ae8d11cfffa85354da1b6c9c97a605c01f9a89", de: "Inés Cabrera" },
      { id: "b4c66b59ec56fbeba57eecd4d7af28e17cb23c85c77c3ac8112343c4ab25fcd8", de: "Rosa Benítez" },
    ],
  },
  {
    tema: "pintura",
    museo: "MUBA",
    titulo: "Pintura chaqueña",
    obras: [
      { id: "18b0dd405826c5306e4e58c1dcaf49b4db361d885d4d79efcdec2e5223e8649e", de: "Pablo Gómez" },
      { id: "b7cc29fa73577c9674b0bcce8d086ac0f28e32b853c388b7bccab331ddc0626e", de: "Nicolás Vera" },
      { id: "97b8a4626f1687acd8d9a065505bc6eb663498865228df4c93543f29d5512f64", de: "Ramona" },
    ],
  },
  {
    tema: "historia",
    museo: "Museo Histórico Ichoalay",
    titulo: "Postales del Chaco",
    obras: [
      { id: "3abac9c4ea6dd175b70f64abbd220de05e11cf89448859e10e5125219dc67a3b", de: "Aldo" },
      { id: "64feb53715b24ceef5dd9b72b43e4653b783ddb02931cb924a6ce7551587dc11", de: "Graciela Ferreyra" },
      { id: "5f87ba7f0a4d2d43675ed60214cafd5afd4ded768abc605204f90d46e43f6acc", de: "Sofía Ledesma" },
    ],
  },
  {
    tema: "fosil",
    museo: "Museo de Ciencias Naturales",
    titulo: "El monte y sus sonidos",
    obras: [
      { id: "091c0f2605a9d491d9a24f5f1cb267db6d8d2f908b2e7bea6a26cd29873892d7", de: "Delia" },
      { id: "ebeaba2900afd9a6b772d87dd5810d43d2e08d98a19ef8d24af53a8e39a2bd14", de: "Valentina Sosa" },
      { id: "15aa392532c75debc079c073fe4e0bae7d54079bf6b848e08e975a276555f300", de: "Hugo Maidana" },
    ],
  },
];

/** "4 obras de 4 artistas", "3 obras de un artista". */
function cuantas(obras: Obra[]) {
  const artistas = new Set(obras.map((o) => o.de)).size;
  return `${obras.length} ${obras.length === 1 ? "obra" : "obras"} de ${artistas === 1 ? "un artista" : `${artistas} artistas`}`;
}

export function VitrinaAbierto() {
  return (
    <div className="vitrina" aria-labelledby="vitrina-titulo">
      <p className="vitrina-rotulo" id="vitrina-titulo">
        UMBRAL ABIERTO <span>Ejemplos pensados para los museos de Resistencia</span>
      </p>
      <ul className="vitrina-grilla">
        {ABIERTOS.map((a) => (
          <li key={a.tema}>
            <a className="vitrina-ficha" href="#/umbral-abierto">
              <span className="vitrina-arriba">
                {/* Varias obras de la exposición: una grande y dos chicas. */}
                <span className="vitrina-fotos">
                  {a.obras.slice(0, 3).map((o) => (
                    <img key={o.id} src={`/muestra/${o.id}.webp`} alt="" width="480" height="360" />
                  ))}
                </span>
                <span className="vitrina-moneda" aria-hidden="true">
                  <Moneda tema={a.tema} {...identidad(a.tema)} chico />
                </span>
              </span>
              <span className="vitrina-museo">{a.museo}</span>
              <span className="vitrina-titulo">{a.titulo}</span>
              <span className="vitrina-cuantas">{cuantas(a.obras)}</span>
            </a>
          </li>
        ))}
      </ul>
      <a className="vitrina-suenio" href="#/umbral-abierto">
        <span className="vitrina-suenio-moneda" aria-hidden="true">
          <Moneda tema="bienal" {...identidad("bienal")} chico />
        </span>
        <span>
          <b>El sueño es la Bienal.</b> Escultores tallando en vivo y la gente dejándoles su huella y una donación.
        </span>
        <span className="vitrina-flecha" aria-hidden="true">→</span>
      </a>
    </div>
  );
}
