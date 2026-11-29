// Isotipo de UMBRAL. Los tres contornos originales de Lucía, abiertos abajo a la izquierda, en el color del texto
// que lo rodea (currentColor), y al centro la estrella orgánica (opción 03): seis puntas irregulares y redondeadas,
// en el verde del acento. SelloVivo.tsx usa los mismos contornos y la misma estrella.

import { LOGO_ALTO, LOGO_ANCHO, LOGO_CLARO, LOGO_COLOR_CLARO, LOGO_COLOR_OSCURO, LOGO_OSCURO } from "./logo";

export const CONTORNOS = [
  "M-27.1 -56.1L-21.8 -58.5L-16.4 -60.5L-10.8 -62.1L-5.2 -63.2L0.3 -63.9L5.9 -64.1L11.3 -63.7L16.5 -62.8L21.6 -61.4L26.4 -59.3L30.9 -56.6L35.0 -53.3L38.8 -49.4L42.0 -44.7L44.2 -40.6L46.2 -36.9L48.3 -32.8L50.4 -28.6L52.5 -24.1L54.6 -19.5L56.5 -14.8L58.3 -9.9L59.9 -5.0L61.2 -0.0L62.3 5.0L63.0 9.9L63.2 14.9L63.0 19.7L62.3 24.5L61.1 29.1L59.2 33.6L56.7 37.9L53.5 42.0L49.5 45.8L44.6 49.7L39.4 53.1L34.0 55.6L28.4 57.3L22.6 58.3L16.8 58.6L11.0 58.3L5.2 57.3L-0.6 55.8L-6.4 53.7L-12.0 51.1L-17.4 48.0L-22.6 44.6L-27.6 40.7L-32.3 36.5L-36.7 32.0L-40.8 27.3L-44.4 22.3L-47.5 17.1L-50.2 11.8L-52.1 8.0L-53.6 5.2L-55.0 2.5L-56.2 -0.0L-57.3 -2.4L-58.2 -4.8L-59.0 -7.0L-59.7 -9.2L-60.1 -11.3L-60.4 -13.4L-60.5 -14.8",
  "M-45.4 -44.2L-40.6 -46.4L-35.5 -48.3L-30.2 -49.8L-24.8 -51.1L-19.3 -52.1L-13.7 -52.7L-8.2 -53.0L-2.8 -53.0L2.5 -52.6L7.6 -51.8L12.5 -50.6L17.0 -49.0L20.2 -47.4L23.3 -45.5L26.3 -43.2L29.1 -40.6L31.7 -37.7L34.2 -34.5L36.5 -31.1L38.7 -27.5L40.7 -23.8L42.5 -19.9L44.1 -15.9L45.6 -11.8L46.8 -7.8L47.9 -3.7L48.8 0.4L49.4 4.3L49.9 8.2L50.2 12.0L50.2 15.6L50.0 19.0L49.4 22.8L48.3 26.2L46.9 29.4L45.2 32.3L43.1 34.9L40.7 37.2L38.0 39.1L35.1 40.8L31.9 42.2L28.5 43.3L24.9 44.0L21.1 44.4L17.1 44.5L12.9 44.3L8.7 43.8L4.3 42.9L-0.2 41.7L-4.8 40.1L-9.4 38.2L-14.0 36.0L-18.1 34.0L-22.2 32.0L-26.3 30.0L-30.4 27.9L-34.4 25.7L-38.3 23.5L-42.1 21.2L-45.8 18.8L-49.2 16.3L-52.5 13.8L-55.5 11.1L-58.3 8.3L-60.0 6.4",
  "M-14.1 -35.2L-10.7 -35.3L-7.3 -35.0L-3.9 -34.4L-0.5 -33.5L2.9 -32.2L6.2 -30.6L9.5 -28.7L12.6 -26.6L15.7 -24.1L18.6 -21.4L21.5 -18.4L24.1 -15.1L26.7 -11.7L29.1 -8.4L31.2 -5.2L33.1 -2.2L34.6 0.8L35.9 3.6L36.8 6.3L37.5 8.9L37.9 11.4L37.9 13.7L37.7 16.0L37.1 18.1L36.3 20.1L35.1 21.9L33.6 23.7L31.8 25.3L29.6 26.8L27.1 28.2L24.3 29.5L21.1 30.6L17.5 31.5L13.6 31.9L9.6 31.8L5.6 31.3L1.5 30.5L-2.6 29.3L-6.6 27.9L-10.6 26.2L-14.5 24.2L-18.3 22.0L-21.9 19.7L-25.4 17.2L-28.7 14.6L-31.7 11.9L-34.5 9.1L-37.1 6.4L-39.3 3.6L-41.1 0.9L-42.6 -1.7",
];

// Puntas de la estrella: ángulo en grados (0 = derecha, -90 = arriba) y largo. Irregulares a propósito.
const PUNTAS: [number, number][] = [
  [-92, 19],
  [-31, 15],
  [21, 18],
  [86, 14],
  [148, 17.5],
  [207, 14.5],
];
const VALLE = 5.4;
const R = (n: number) => Math.round(n * 10) / 10;
const pol = (grados: number, r: number) => {
  const a = (grados * Math.PI) / 180;
  return [R(Math.cos(a) * r), R(Math.sin(a) * r)];
};

// Curvas suaves: cada punta se redondea con una curva que pasa cerca de su extremo, y cada valle también.
function estrella() {
  const n = PUNTAS.length;
  const valles = PUNTAS.map(([g], i) => {
    const sig = PUNTAS[(i + 1) % n][0] + (i === n - 1 ? 360 : 0);
    return pol((g + sig) / 2, VALLE);
  });
  const cerca = (a: number[], b: number[], t: number) => [R(a[0] + (b[0] - a[0]) * t), R(a[1] + (b[1] - a[1]) * t)];
  const tramos = PUNTAS.map(([g, r], i) => {
    const punta = pol(g, r);
    return { punta, antes: cerca(punta, valles[(i + n - 1) % n], 0.16), despues: cerca(punta, valles[i], 0.16) };
  });
  let d = `M${tramos[0].antes.join(" ")}`;
  tramos.forEach((t, i) => {
    d += `Q${t.punta.join(" ")} ${t.despues.join(" ")}`;
    d += `Q${valles[i].join(" ")} ${tramos[(i + 1) % n].antes.join(" ")}`;
  });
  return d + "Z";
}
export const ESTRELLA = estrella();

/** El logo de UMBRAL: dos cintas que se enlazan (logo.ts). `grosor` y `estrella` quedan por compatibilidad. */
export function Isotipo({
  className,
  titulo,
}: {
  className?: string;
  grosor?: number;
  titulo?: string;
  estrella?: string;
}) {
  return (
    <svg className={className} viewBox={`0 0 ${LOGO_ANCHO} ${LOGO_ALTO}`} role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <path d={LOGO_CLARO} fill={LOGO_COLOR_CLARO} fillRule="evenodd" />
      <path d={LOGO_OSCURO} fill={`var(--petroleo, ${LOGO_COLOR_OSCURO})`} fillRule="evenodd" />
    </svg>
  );
}
