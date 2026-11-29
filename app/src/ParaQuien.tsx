// "Para quién es" de la portada. Archivo propio para que el diseño se cambie sin tocar el resto.
// Las fotos son reales, de Wikimedia Commons con licencia CC BY-SA, y llevan su crédito debajo.
import { OBRA_CON_SELLO } from "./base";
import "./ParaQuien.css";

export const PARA = [
  {
    quien: "Museos y la Bienal",
    texto: "Arman su exposición en la sala y en el celular. Pagan la participación de quien va a sus encuentros, que son presenciales y abiertos, y ven cuánta gente fue y qué sintió frente a cada obra.",
    accion: "Ver las exposiciones",
    destino: "/exposiciones",
    obra: "",
    rotulo: "Bienal de Escultura",
    foto: "/para-quien/artistas.webp",
    encuadre: "50% 50%",
    credito: { autor: "Sergio Andrés Segovia", licencia: "CC BY-SA 3.0", fuente: "https://commons.wikimedia.org/wiki/File:Bienal_2012_01.jpg" },
  },
  {
    quien: "Galerías de arte",
    texto: "Una galería suma público a su muestra y carga el fondo de un encuentro para que más gente participe. Lo que se aporta sostiene a los artistas.",
    accion: "Ver una obra con sello",
    destino: `/obra/${OBRA_CON_SELLO}`,
    obra: "",
    rotulo: "Una noche en la sala",
    foto: "/para-quien/salas.webp",
    encuadre: "50% 60%",
    credito: { autor: "Secretaría de Cultura de la Nación", licencia: "CC BY-SA 2.0", fuente: "https://commons.wikimedia.org/wiki/File:%22Mir%C3%B3_La_experiencia_de_mirar_%22_en_el_MNBA_(37859118806).jpg" },
  },
  {
    quien: "Artistas y público",
    texto: "El artista cobra el 80% de cada huella, directo a su billetera. Quien no puede ir apoya desde el celular, deja su huella y su nombre queda junto a la obra.",
    accion: "Ver las obras",
    destino: "/obras",
    // Las fotos no son obras de la colección: no hay obra que sacar de "destacadas".
    obra: "",
    rotulo: "Salir a sacar fotos",
    foto: "/para-quien/publico.webp",
    encuadre: "58% 50%",
    credito: { autor: "Johnattan Rupire", licencia: "CC BY-SA 4.0", fuente: "https://commons.wikimedia.org/wiki/File:Caminata_Reto_naturalista_urbano_2025_en_Cusco_(66164).jpg" },
  },
] as const;

/** "Para quién es": tres tarjetas iguales sobre el fondo grafito, cada una con una foto real grande. */
export function ParaQuien() {
  return (
    <div className="para-quien">
      <ul className="para-fotos">
        {PARA.map((p) => (
          <li key={p.quien}>
            <figure className="para-foto">
              <img src={p.foto} alt="" loading="lazy" style={{ objectPosition: p.encuadre }} />
              <span>{p.rotulo}</span>
            </figure>
            <div className="para-texto">
              <h3>{p.quien}</h3>
              <p>{p.texto}</p>
              <a className="para-enlace" href={`#${p.destino}`}>
                {p.accion} <span aria-hidden="true">→</span>
              </a>
              <small className="para-credito">
                Foto{" "}
                <a href={p.credito.fuente} target="_blank" rel="noopener noreferrer">
                  {p.credito.autor}
                </a>
                , {p.credito.licencia}
              </small>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
