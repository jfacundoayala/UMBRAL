import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { corta, monedaDe, useRuta, type Moneda } from "./comun";
import type { Sesion } from "./Pantallas";
import Fondos from "./Fondos";
import Portada from "./Portada";
import { Instituciones } from "./Instituciones";
import { MONEDA_ID } from "./config";
import "./App.css";
import "./Celular.css";
import "./Renovada.css";
import { Isotipo } from "./Isotipo";
import { StellarMarca } from "./StellarMarca";
import { FondoTaller } from "./FondoTaller";
import { aplicarTitulo } from "./titulos";
import { Cargando } from "./Cargando";

const CLAVE_MONEDA = "umbral-moneda";

// La portada se dibuja sin esperar a la billetera ni a Stellar: esas partes se bajan recién cuando hacen falta.
const billetera = () => import("./billetera");
const pantalla = <K extends "Cielo" | "Ficha" | "Abrir" | "Cobrar">(k: K) => lazy(() => import("./Pantallas").then((m) => ({ default: m[k] })));
const Cielo = pantalla("Cielo");
const Ficha = pantalla("Ficha");
const Abrir = pantalla("Abrir");
const Cobrar = pantalla("Cobrar");
const Placa = lazy(() => import("./Placa").then((m) => ({ default: m.Placa })));
const Cuentas = lazy(() => import("./Cuentas").then((m) => ({ default: m.Cuentas })));
const QueEs = lazy(() => import("./QueEs").then((m) => ({ default: m.QueEs })));
const Legal = lazy(() => import("./Legal").then((m) => ({ default: m.Legal })));
const Recorrido = lazy(() => import("./Recorrido").then((m) => ({ default: m.Recorrido })));
const Opinion = lazy(() => import("./Opinion").then((m) => ({ default: m.Opinion })));
const MiCodigo = lazy(() => import("./Encuentro").then((m) => ({ default: m.MiCodigo })));
const Puerta = lazy(() => import("./Encuentro").then((m) => ({ default: m.Puerta })));
const Coleccion = lazy(() => import("./Coleccion").then((m) => ({ default: m.Coleccion })));
const SelloPagina = lazy(() => import("./Coleccion").then((m) => ({ default: m.SelloPagina })));
const Encuentros = lazy(() => import("./Coleccion").then((m) => ({ default: m.Encuentros })));
// Instituciones va con la portada: es la página para los museos y no tiene que esperar otra descarga.
const Exposiciones = lazy(() => import("./Exposiciones").then((m) => ({ default: m.Exposiciones })));
const Entrar = lazy(() => import("./Entrar").then((m) => ({ default: m.Entrar })));

// Con ?prueba (solo en desarrollo) entra el firmante de prueba: no hay billetera que elegir.
const EN_PRUEBA = import.meta.env.DEV && new URLSearchParams(location.search).has("prueba");

/** Antes de la lista de billeteras: qué es una billetera y cuál le conviene a quien nunca usó una. */
function PasoBilletera({ alElegir, alCerrar }: { alElegir: (cual?: "albedo") => void; alCerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} className="paso-billetera" aria-labelledby="pb-titulo" onClose={alCerrar} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <h2 id="pb-titulo" className="h3">Entrar a UMBRAL</h2>
      <p>Entras con tu billetera de Stellar. Elige la que ya usas.</p>
      <div className="pb-botones">
        <button className="btn lleno" onClick={() => alElegir()}>Elegir mi billetera</button>
      </div>
      <p className="pb-nota">
        ¿No tienes ninguna?{" "}
        <button className="pb-enlace" onClick={() => alElegir("albedo")}>Crea una con Albedo</button>. Es gratis, toma un minuto y no hay que instalar nada.
      </p>
      <p className="pb-nota">Si tu cuenta es nueva, te cargamos saldo de prueba gratis. Apenas entras aparece el botón arriba.</p>
      <button className="pb-cerrar" aria-label="Cerrar" onClick={() => ref.current?.close()}>×</button>
    </dialog>
  );
}

export default function App() {
  const ruta = useRuta();
  useEffect(() => aplicarTitulo(ruta), [ruta]);
  const [cuenta, setCuenta] = useState<string | null>(null);
  const [moneda, setMoneda] = useState<Moneda>(() => monedaDe(localStorage.getItem(CLAVE_MONEDA) ?? MONEDA_ID));
  const [aviso, setAviso] = useState("");
  // El paso propio de billetera, abierto: quien pidió entrar espera la cuenta (o null si se cierra).
  const [paso, setPaso] = useState<{ resolver: (c: string | null) => void } | null>(null);

  useEffect(() => {
    // La billetera (y stellar-sdk) se baja solo si alguien ya había entrado; si no, al tocar "Entrar".
    // En desarrollo, con ?prueba, se carga igual: ahí vive el firmante de prueba.
    if (localStorage.getItem("@StellarWalletsKit/activeAddress") || (import.meta.env.DEV && new URLSearchParams(location.search).has("prueba")))
      billetera()
        .then((b) => b.cuentaGuardada())
        .then(setCuenta)
        .catch(() => setCuenta(null));
    // Huellas que se pagaron y no llegaron a publicarse: se publican ahora, sin volver a pagar.
    import("./pendientes")
      .then((p) => p.reintentarPendientes())
      .then((n) => {
        if (n > 0) setAviso(n === 1 ? "Publicamos una huella tuya que había quedado pagada y sin publicar." : `Publicamos ${n} huellas tuyas que habían quedado pagadas y sin publicar.`);
      })
      .catch(() => {});
  }, []);

  async function conectar(cual?: "albedo") {
    try {
      const c = await (await billetera()).entrar(cual);
      setCuenta(c);
      return c;
    } catch (e) {
      // Cerrar la ventana de billeteras no es un error.
      const texto = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
      if (!/clos|cancel|reject|denied|dismiss/i.test(texto)) {
        setAviso("No se pudo entrar. Prueba de nuevo. Si usas Freighter, revisa que esté en Testnet.");
      }
      return null;
    }
  }

  function alEntrar(): Promise<string | null> {
    setAviso("");
    if (EN_PRUEBA) return conectar();
    // Se baja ya, así al elegir no hay espera (Albedo abre una ventana y el navegador la bloquea si se demora).
    billetera().catch(() => undefined);
    return new Promise((resolver) => {
      paso?.resolver(null);
      setPaso({ resolver });
    });
  }
  function elegirBilletera(cual?: "albedo") {
    const p = paso;
    setPaso(null);
    conectar(cual).then((c) => p?.resolver(c));
  }
  function cerrarPaso() {
    paso?.resolver(null);
    setPaso(null);
  }

  function cambiarMoneda(m: Moneda) {
    setMoneda(m);
    localStorage.setItem(CLAVE_MONEDA, m.id);
  }

  const sesion: Sesion = { cuenta, moneda, cambiarMoneda, entrar: alEntrar };
  const activa = (p: string) => (ruta.pantalla === p ? "page" : undefined);

  return (
    <>
      <aside className="aviso" aria-label="Aviso">Es una demostración. No se usa dinero real.</aside>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      {ruta.pantalla === "portada" && <FondoTaller />}
      <header>
        <a className="marca" href="/" aria-label="UMBRAL, inicio">
          <Isotipo className="marca-iso" grosor={1.4} />
          <span>UMBRAL</span>
        </a>
        <nav>
          <a href="/exposiciones" aria-current={ruta.pantalla === "exposiciones" || ruta.pantalla === "encuentros" ? "page" : undefined}>Exposiciones</a>
          <a href="/instituciones" aria-current={activa("instituciones")}>Para instituciones</a>
          <a href="/entrar" aria-current={ruta.pantalla === "entrar" || ruta.pantalla === "cobrar" || (ruta.pantalla === "coleccion" && !ruta.cuenta) ? "page" : undefined}>{cuenta ? "Mi UMBRAL" : "Entrar"}</a>
        </nav>
        <span className="hueco" />
        {cuenta ? (
          <span className="cuenta">
            <code title={cuenta}>{corta(cuenta)}</code>
            <button className="btn" onClick={() => billetera().then((b) => b.salir()).then(() => setCuenta(null))}>Salir</button>
          </span>
        ) : (
          <a className="btn lleno" href="/instituciones">Abre tu exposición</a>
        )}
      </header>
      {paso && <PasoBilletera alElegir={elegirBilletera} alCerrar={cerrarPaso} />}
      {aviso && <p className="aviso-error" role="alert">{aviso}</p>}
      {cuenta && <Fondos key={cuenta} cuenta={cuenta} moneda={moneda} cambiarMoneda={cambiarMoneda} />}
      <main id="contenido" tabIndex={-1}>
        <Suspense fallback={<Cargando hoja />}>
        {ruta.pantalla === "portada" && <Portada />}
        {ruta.pantalla === "cielo" && <Cielo />}
        {ruta.pantalla === "obra" && <Ficha key={ruta.id} id={ruta.id} sesion={sesion} desdePlaca={ruta.placa} dejar={ruta.dejar} />}
        {ruta.pantalla === "placa" && <Placa key={ruta.id} id={ruta.id} sesion={sesion} />}
        {ruta.pantalla === "abrir" && <Abrir key={ruta.sala ?? ""} sesion={sesion} sala={ruta.sala} />}
        {ruta.pantalla === "cobrar" && <Cobrar sesion={sesion} />}
        {ruta.pantalla === "cuentas" && <Cuentas />}
        {ruta.pantalla === "que-es" && <QueEs />}
        {(ruta.pantalla === "terminos" || ruta.pantalla === "privacidad") && <Legal cual={ruta.pantalla} />}
        {ruta.pantalla === "opinion" && <Opinion key={ruta.desde} desde={ruta.desde} />}
        {ruta.pantalla === "codigo" && <MiCodigo sesion={sesion} sala={ruta.sala} />}
        {ruta.pantalla === "puerta" && <Puerta key={ruta.sala} sesion={sesion} sala={ruta.sala} />}
        {ruta.pantalla === "coleccion" && <Coleccion key={ruta.cuenta ?? ""} sesion={sesion} cuenta={ruta.cuenta} />}
        {ruta.pantalla === "encuentros" && <Encuentros />}
        {ruta.pantalla === "exposiciones" && <Exposiciones key={ruta.ver ?? ""} ver={ruta.ver} />}
        {ruta.pantalla === "instituciones" && <Instituciones />}
        {ruta.pantalla === "entrar" && <Entrar key={cuenta ?? ""} sesion={sesion} />}
        {ruta.pantalla === "sello" && <SelloPagina key={ruta.id} id={ruta.id} />}
        {ruta.pantalla === "recorrido" && <Recorrido />}
        </Suspense>
      </main>
      <footer className="pie">
        <span>UMBRAL · Resistencia, Chaco</span>
        <a href="/que-es">Qué es UMBRAL</a>
        <a href="/recorrido">Recorrido en 2 minutos</a>
        <a href="/obras">Todas las obras</a>
        <a href="/cuentas">Cuentas claras</a>
        <a href="/terminos">Términos</a>
        <a href="/privacidad">Privacidad</a>
        <a href="/opinion">Cuéntanos qué te pareció</a>
        <StellarMarca />
      </footer>
    </>
  );
}
