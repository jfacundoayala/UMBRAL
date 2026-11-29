// "Para la Bienal y los museos": una franja corta en la portada, después de "Cómo funciona", que lleva a #/que-es.
// La foto es real, de Wikimedia Commons con licencia CC BY-SA, y lleva su crédito. La cifra sale de la prensa de la Bienal.
import "./FranjaBienal.css";

const PRENSA = "https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/";
const FOTO = "https://commons.wikimedia.org/wiki/File:Bienal_2012_01.jpg";

export function FranjaBienal() {
  return (
    <section className="franja-bienal" aria-labelledby="pmas-bienal">
      <figure className="fb-foto">
        <img src="/para-quien/artistas.webp" alt="Un escultor talla un bloque de piedra en la Bienal del Chaco" width="960" height="720" loading="lazy" />
        <figcaption>
          Bienal 2012. Foto{" "}
          <a href={FOTO} target="_blank" rel="noopener noreferrer">
            Sergio Andrés Segovia
          </a>
          , CC BY-SA 3.0
        </figcaption>
      </figure>
      <div className="fb-texto">
        <p className="rotulo">Para la Bienal y los museos</p>
        <h2 id="pmas-bienal">
          <span className="fb-cifra">+1,6 millones</span>
          <span className="fb-de">de personas en la Bienal 2026</span>
        </h2>
        <a className="fb-fuente" href={PRENSA} target="_blank" rel="noopener noreferrer">
          Prensa de la Bienal <span aria-hidden="true">↗</span>
        </a>
        <p className="fb-frase">Hoy miran y se van. Con UMBRAL cada visita deja una huella y le paga al escultor.</p>
        <a className="btn fb-boton" href="#/que-es">
          Lo que le ofrecemos <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}
