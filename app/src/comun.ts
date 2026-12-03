// Piezas que usan varias pantallas: monedas, rutas y formato.
import { useEffect, useState } from "react";
import { MONEDA_ID, RED, UNIDAD, XLM_ID } from "./config";

export type Moneda = { id: string; codigo: "USDC" | "XLM" };
export const MONEDAS: Moneda[] = [
  { id: MONEDA_ID, codigo: "USDC" },
  { id: XLM_ID, codigo: "XLM" },
];
export const monedaDe = (id: string) => MONEDAS.find((m) => m.id === id) ?? MONEDAS[0];
/** Cómo se llama cada moneda en pantalla, sin siglas técnicas. */
export const nombreMoneda = (codigo: string) => (codigo === "USDC" ? "Dólar digital" : "Saldo de prueba (gratis)");

/** Un monto en unidades mínimas, para leer: "1" o "2,50". */
export function plata(minimas: bigint, codigo: string) {
  const n = Number(minimas) / Number(UNIDAD);
  // En pantalla nunca van siglas técnicas: el USDC vale un dólar y el XLM es el saldo de prueba.
  const cifra = n.toLocaleString("es-AR", { maximumFractionDigits: 2 });
  return codigo === "USDC" ? `${cifra} USD` : `${cifra} en saldo de prueba`;
}

// Las uniones invisibles (U+2060) evitan que la cuenta se parta en dos renglones en el "…".
export const corta = (cuenta: string) => `${cuenta.slice(0, 4)}⁠…⁠${cuenta.slice(-4)}`;
export const enlaceTx = (hash: string) => `${RED.explorador}/tx/${hash}`;
export const mensajeError = (e: unknown) => (e instanceof Error ? e.message : "Algo salió mal. Probá de nuevo.");

/** Rutas como direcciones comunes (/exposiciones), así los buscadores leen cada página.
 *  Los enlaces viejos con "#/" (QR impresos, el token_uri de los sellos) siguen andando: se pasan a la nueva. */
export type Ruta =
  | { pantalla: "portada" }
  | { pantalla: "perdida" }
  | { pantalla: "cielo" }
  | { pantalla: "obra"; id: string; placa?: { firma: string }; dejar?: boolean }
  | { pantalla: "placa"; id: string }
  | { pantalla: "abrir"; sala?: string }
  | { pantalla: "cobrar" }
  | { pantalla: "cuentas" }
  | { pantalla: "que-es" }
  | { pantalla: "terminos" }
  | { pantalla: "privacidad" }
  | { pantalla: "opinion"; desde: "huella" | "pie" }
  | { pantalla: "codigo"; sala?: string }
  | { pantalla: "puerta"; sala: string }
  | { pantalla: "coleccion"; cuenta?: string }
  | { pantalla: "encuentros" }
  | { pantalla: "exposiciones"; ver?: string }
  | { pantalla: "instituciones" }
  | { pantalla: "entrar" }
  | { pantalla: "sello"; id: number };

/** Llegada desde la placa de una obra: #/obra/<id>?desde=placa&f=<firma>. */
function placaDe(consulta: string) {
  const q = new URLSearchParams(consulta);
  return q.get("desde") === "placa" ? { firma: (q.get("f") ?? "").toLowerCase() } : undefined;
}

/** La dirección de esta página, con su consulta. Si llegó un enlace viejo con "#/", vale lo de después del #. */
export function direccionActual() {
  return location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname + location.search;
}

function leerRuta(): Ruta {
  if (location.hash.startsWith("#/")) history.replaceState(null, "", direccionActual());
  return rutaDe(direccionActual());
}

/** Lee una ruta de una dirección ("/obra/<id>", o la vieja "#/obra/<id>"). Los datos que no son válidos se descartan. */
export function rutaDe(direccion: string): Ruta {
  const [camino, consulta = ""] = direccion.replace(/^#?\/?/, "").split("?");
  const partes = camino.split("/");
  if (partes[0] === "obras" || partes[0] === "cielo") return { pantalla: "cielo" };
  if (partes[0] === "obra" && partes[1]) {
    // #/obra/<id>?dejar: llega directo al formulario para dejar una huella.
    const dejar = new URLSearchParams(consulta).has("dejar") ? true : undefined;
    return { pantalla: "obra", id: partes[1], placa: placaDe(consulta), dejar };
  }
  if (partes[0] === "placa" && partes[1]) return { pantalla: "placa", id: partes[1] };
  if (partes[0] === "abrir") {
    // Invitación de una sala: #/abrir?sala=<id de la sala>
    const sala = new URLSearchParams(consulta).get("sala")?.toLowerCase();
    return { pantalla: "abrir", sala: sala && /^[0-9a-f]{64}$/.test(sala) ? sala : undefined };
  }
  if (partes[0] === "cobrar") return { pantalla: "cobrar" };
  if (partes[0] === "cuentas") return { pantalla: "cuentas" };
  if (partes[0] === "que-es") return { pantalla: "que-es" };
  if (partes[0] === "codigo") {
    const sala = new URLSearchParams(consulta).get("sala")?.toLowerCase();
    return { pantalla: "codigo", sala: sala && /^[0-9a-f]{64}$/.test(sala) ? sala : undefined };
  }
  if (partes[0] === "puerta" && /^[0-9a-f]{64}$/i.test(partes[1] ?? "")) return { pantalla: "puerta", sala: partes[1].toLowerCase() };
  if (partes[0] === "coleccion") return { pantalla: "coleccion", cuenta: /^G[A-Z2-7]{55}$/.test(partes[1] ?? "") ? partes[1] : undefined };
  if (partes[0] === "encuentros" || partes[0] === "umbral-abierto") return { pantalla: "encuentros" };
  if (partes[0] === "exposiciones") {
    const ver = new URLSearchParams(consulta).get("ver") ?? "";
    return { pantalla: "exposiciones", ver: /^[a-z]{2,20}$/.test(ver) ? ver : undefined };
  }
  if (partes[0] === "instituciones") return { pantalla: "instituciones" };
  if (partes[0] === "entrar") return { pantalla: "entrar" };
  if (partes[0] === "sello" && /^[1-9][0-9]{0,8}$/.test(partes[1] ?? "")) return { pantalla: "sello", id: Number(partes[1]) };
  if (partes[0] === "terminos") return { pantalla: "terminos" };
  if (partes[0] === "privacidad") return { pantalla: "privacidad" };
  if (partes[0] === "opinion") return { pantalla: "opinion", desde: new URLSearchParams(consulta).get("desde") === "huella" ? "huella" : "pie" };
  return partes[0] ? { pantalla: "perdida" } : { pantalla: "portada" };
}

/** Aviso interno de que la dirección cambió sin recargar la página. */
const CAMBIO = "umbral:ruta";

/** Archivos y servicios que no son pantallas de la app: esos enlaces se abren como siempre. */
const NO_ES_PANTALLA = /^\/(api|o|assets|muestra|noche|monedas|para-quien|portada|fuentes)\/|\.[a-z0-9]{2,5}$/i;

export function useRuta(): Ruta {
  const [ruta, setRuta] = useState(leerRuta);
  useEffect(() => {
    const cambio = () => {
      setRuta(leerRuta());
      window.scrollTo(0, 0);
    };
    // Un enlace viejo escrito a mano con "#/" en la misma pestaña.
    const conNumeral = () => {
      if (location.hash.startsWith("#/")) cambio();
    };
    // Los enlaces de la app cambian de pantalla sin recargar.
    const clic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const href = a.getAttribute("href") ?? "";
      if (!href.startsWith("/") || href.startsWith("//")) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || NO_ES_PANTALLA.test(url.pathname)) return;
      e.preventDefault();
      ir(url.pathname + url.search);
    };
    window.addEventListener("popstate", cambio);
    window.addEventListener("hashchange", conNumeral);
    window.addEventListener(CAMBIO, cambio);
    document.addEventListener("click", clic);
    return () => {
      window.removeEventListener("popstate", cambio);
      window.removeEventListener("hashchange", conNumeral);
      window.removeEventListener(CAMBIO, cambio);
      document.removeEventListener("click", clic);
    };
  }, []);
  return ruta;
}

/** Va a otra pantalla de la app: "/obras", "/obra/<id>". */
export const ir = (destino: string) => {
  const d = destino.startsWith("/") ? destino : `/${destino}`;
  if (d !== location.pathname + location.search) history.pushState(null, "", d);
  window.dispatchEvent(new Event(CAMBIO));
};

/** Las tres fotos de la Noche de los Museos vienen en tres anchos: el navegador baja la que le alcanza. */
export const srcsetNoche = (n: 1 | 2 | 3) => `/noche/noche-${n}-480.webp 480w, /noche/noche-${n}-800.webp 800w, /noche/noche-${n}.webp 1200w`;

/** Cuenta palabras como lo hace la base (separadas por espacios). */
export const palabras = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** "Entre raíces": la obra de la portada y el ejemplo de placa con QR (una talla en algarrobo, existe en el mundo). */
export const OBRA_PORTADA = "f23f895aa98d356b2870ec370e2b17d47ef7558592d2d7bc7a1ba13d9958b420";
