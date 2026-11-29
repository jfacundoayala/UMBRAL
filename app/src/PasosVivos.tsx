// "Cómo funciona" con vida: cada paso tiene su ilustración animada en los colores de la identidad,
// y los pasos entran en movimiento cuando aparecen en pantalla.
import { useEffect, useRef, useState } from "react";
import { Movible } from "./Movible";

/** Paso 1: mirar. Un ojo frente a un cuadro colgado en la pared. */
function Mirar() {
  return (
    <svg viewBox="-100 -70 200 140" aria-hidden="true">
      <rect x="-30" y="-58" width="84" height="66" fill="#F7F2E8" stroke="currentColor" strokeWidth="1.6" />
      <rect x="-22" y="-50" width="68" height="50" fill="none" stroke="currentColor" strokeWidth=".8" opacity=".45" />
      <path d="M-14 -8 C0 -30 14 -14 22 -30 S38 -20 38 -12" fill="none" stroke="#2F5D5A" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-90 30 C-72 10 -48 10 -30 30 C-48 50 -72 50 -90 30Z" fill="#F7F2E8" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="-60" cy="30" r="9" className="pv-iris" />
      <circle cx="-60" cy="30" r="4" fill="#1E1B18" className="pv-pupila" />
      <path d="M-90 62 H90" stroke="currentColor" strokeWidth="1" opacity=".35" />
    </svg>
  );
}

/** Paso 2: dejar una huella. Debajo de la obra se escribe una cartela nueva, renglón por renglón. */
function Huella() {
  return (
    <svg viewBox="-100 -70 200 140" aria-hidden="true">
      <rect x="-80" y="-58" width="70" height="88" fill="#F7F2E8" stroke="currentColor" strokeWidth="1.6" />
      <rect x="-72" y="-50" width="54" height="72" fill="#2F5D5A" opacity=".18" />
      <g stroke="currentColor" strokeWidth="1.2" opacity=".45">
        <rect x="4" y="-50" width="76" height="22" fill="none" />
        <rect x="4" y="-20" width="76" height="22" fill="none" />
      </g>
      <rect x="4" y="10" width="76" height="34" fill="#F7F2E8" stroke="#2F5D5A" strokeWidth="1.6" />
      <path className="pv-trazo-nuevo" d="M12 22 H70 M12 32 H52" fill="none" stroke="#2F5D5A" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** Paso 3: el reparto. Un anillo que se llena hasta el 80%, con el número que cuenta. */
function Reparto({ visible }: { visible: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!visible) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(80);
      return;
    }
    let cuadro = 0;
    const inicio = performance.now();
    const paso = (t: number) => {
      const k = Math.min(1, (t - inicio) / 1400);
      setN(Math.round(80 * (1 - Math.pow(1 - k, 3))));
      if (k < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [visible]);
  const largo = 2 * Math.PI * 48;
  return (
    <svg viewBox="-100 -70 200 140" aria-hidden="true">
      <circle r="48" fill="none" stroke="#D9CBB2" strokeWidth="12" />
      <circle
        r="48"
        fill="none"
        stroke="#B8683E"
        strokeWidth="12"
        strokeLinecap="round"
        transform="rotate(-90)"
        strokeDasharray={`${(largo * n) / 100} ${largo}`}
      />
      <text y="9" textAnchor="middle" className="pv-numero">{n}%</text>
    </svg>
  );
}

type Paso = readonly [string, string];

export function PasosVivos({ pasos }: { pasos: readonly Paso[] }) {
  const lista = useRef<HTMLOListElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = lista.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const o = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          o.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    o.observe(el);
    return () => o.disconnect();
  }, []);

  const ilus = [<Mirar key="m" />, <Huella key="h" />, <Reparto key="r" visible={visible} />];
  return (
    <ol className={`pmas-pasos pasos-vivos ${visible ? "a-la-vista" : ""}`} ref={lista}>
      {pasos.map(([t, d], i) => (
        <li key={t} className={`pv-paso pv-paso-${i}`} style={{ transitionDelay: `${i * 140}ms` }}>
          <Movible className="pv-ilus">{ilus[i]}</Movible>
          <span className="pmas-n" aria-hidden="true">{i + 1}</span>
          <h3>{t}</h3>
          <p>{d}</p>
        </li>
      ))}
    </ol>
  );
}
