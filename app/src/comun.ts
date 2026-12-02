// Piezas que usan varias pantallas: monedas, rutas y formato.
import { useEffect, useState } from "react";
import { MONEDA_ID, RED, UNIDAD, XLM_ID } from "./config";

export type Moneda = { id: string; codigo: "USDC" | "XLM" };
export const MONEDAS: Moneda[] = [
  { id: MONEDA_ID, codigo: "USDC" },
  { id: XLM_ID, codigo: "XLM" },
];
export const monedaDe = (id: string) => MONEDAS.find((m) => m.id === id) ?? MONEDAS[0];

/** Un monto en unidades mínimas, para leer: "1" o "2,50". */
export function plata(minimas: bigint, codigo: string) {
  const n = Number(minimas) / Number(UNIDAD);
  // En pantalla se dice "USD", sin siglas técnicas: el USDC vale un dólar.
  return `${n.toLocaleString("es-AR", { maximumFractionDigits: 2 })} ${codigo === "USDC" ? "USD" : codigo}`;
}

// Las uniones invisibles (U+2060) evitan que la cuenta se parta en dos renglones en el "…".
export const corta = (cuenta: string) => `${cuenta.slice(0, 4)}⁠…⁠${cuenta.slice(-4)}`;
export const enlaceTx = (hash: string) => `${RED.explorador}/tx/${hash}`;
export const mensajeError = (e: unknown) => (e instanceof Error ? e.message : "Algo salió mal. Probá de nuevo.");

/** Rutas con "#", así anda en cualquier hosting estático sin configurar nada. */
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

function leerRuta(): Ruta {
  return rutaDe(location.hash);
}

/** Lee una ruta de la parte del enlace que va después del #. Los datos que no son válidos se descartan. */
export function rutaDe(hash: string): Ruta {
  const [camino, consulta = ""] = hash.replace(/^#\/?/, "").split("?");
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

export function useRuta(): Ruta {
  const [ruta, setRuta] = useState(leerRuta);
  useEffect(() => {
    const cambio = () => {
      setRuta(leerRuta());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", cambio);
    return () => window.removeEventListener("hashchange", cambio);
  }, []);
  return ruta;
}

export const ir = (destino: string) => {
  location.hash = destino;
};

/** Cuenta palabras como lo hace la base (separadas por espacios). */
export const palabras = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** "Entre raíces": la obra de la portada y el ejemplo de placa con QR (una talla en algarrobo, existe en el mundo). */
export const OBRA_PORTADA = "f23f895aa98d356b2870ec370e2b17d47ef7558592d2d7bc7a1ba13d9958b420";
