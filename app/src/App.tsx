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
import "./Catalogo.css";
import { Isotipo } from "./Isotipo";
import { StellarMarca } from "./StellarMarca";
import { aplicarTitulo } from "./titulos";
import { Cargando } from "./Cargando";
import { anotarEnCamino } from "./cuenta-en-camino";
import { CLAVE_PASSKEY, esDelCelular, estadoPasskey, PASSKEYS_ACTIVAS } from "./passkey-disponible";

const CLAVE_MONEDA = "umbral-moneda";

// The home page is drawn without waiting for the wallet or Stellar: those parts download only when they are needed.
const billetera = () => import("./billetera");
const passkey = () => import("./passkey");
/** How to sign in: with the wallet list, with Albedo, or with the phone's fingerprint or face (new or existing account). */
type Modo = "albedo" | "crear" | "celular";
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
// Instituciones ships with the home page: it is the page for museums and must not wait for another download.
const Exposiciones = lazy(() => import("./Exposiciones").then((m) => ({ default: m.Exposiciones })));
const Entrar = lazy(() => import("./Entrar").then((m) => ({ default: m.Entrar })));

// With ?prueba (development only) the test signer is used: there is no wallet to choose.
const EN_PRUEBA = import.meta.env.DEV && new URLSearchParams(location.search).has("prueba");

/** Before signing in: with the phone if it can, and with a wallet for whoever already uses one. */
function PasoBilletera({ alElegir, alCerrar }: { alElegir: (cual?: Modo) => void; alCerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [celular, setCelular] = useState<Awaited<ReturnType<typeof estadoPasskey>> | null>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  useEffect(() => {
    if (PASSKEYS_ACTIVAS) void estadoPasskey().then(setCelular);
  }, []);
  return (
    <dialog ref={ref} className="paso-billetera" aria-labelledby="pb-titulo" onClose={alCerrar} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <h2 id="pb-titulo" className="h3">Entrar a UMBRAL</h2>
      {celular === "lista" ? (
        <>
          <p>Entrás como desbloqueás tu celular: con el dedo o con la cara. Es gratis y no hay que instalar nada.</p>
          <div className="pb-botones">
            <button className="btn lleno" onClick={() => alElegir("crear")}>Crear mi cuenta</button>
            <button className="btn" onClick={() => alElegir("celular")}>Ya tengo cuenta</button>
          </div>
          <p className="pb-nota">UMBRAL nunca ve tu huella ni tu cara: quedan en tu celular.</p>
          <p className="pb-nota">
            ¿Usás una billetera de Stellar? <button className="pb-enlace" onClick={() => alElegir()}>Entrá con ella</button>.
          </p>
        </>
      ) : (
        <>
          {celular === "bloqueo" && (
            <>
              <p>Para entrar con el dedo o la cara, tu celular tiene que tener activado el bloqueo de pantalla: huella, cara o código.</p>
              <div className="pb-botones">
                <button className="btn lleno" onClick={() => alElegir("crear")}>Crear mi cuenta</button>
                <button className="btn" onClick={() => alElegir("celular")}>Ya tengo cuenta</button>
              </div>
            </>
          )}
          {celular === "navegador" && <p>Para entrar con el dedo o la cara, abrí esta página en Chrome o en Safari. Desde WhatsApp o Instagram no se puede.</p>}
          <p>{celular ? "También podés entrar con una billetera de Stellar." : "Entrás con tu billetera de Stellar. Elegí la que ya usás."}</p>
          <div className="pb-botones">
            <button className={celular === "bloqueo" ? "btn" : "btn lleno"} onClick={() => alElegir()}>Elegir mi billetera</button>
          </div>
          <p className="pb-nota">
            ¿No tenés ninguna?{" "}
            <button className="pb-enlace" onClick={() => alElegir("albedo")}>Creá una con Albedo</button>. Es gratis, toma un minuto y no hay que instalar nada.
          </p>
          <p className="pb-nota">Si tu cuenta es nueva, te cargamos saldo de prueba gratis. Apenas entrás aparece el botón arriba.</p>
        </>
      )}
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
  /** Something in progress: it is not an error and does not look like one. */
  const [progreso, setProgreso] = useState("");
  // The wallet's own step, open: whoever asked to sign in waits for the account (or null if it is closed).
  const [paso, setPaso] = useState<{ resolver: (c: string | null) => void } | null>(null);

  useEffect(() => {
// Same for the account opened with the phone: its kit downloads only if there was a session.
    if (PASSKEYS_ACTIVAS && localStorage.getItem(CLAVE_PASSKEY))
      passkey()
        .then((p) => p.cuentaDePasskey())
        .then(setCuenta)
        .catch(() => setCuenta(null));
// The wallet (and stellar-sdk) downloads only if someone had already signed in; otherwise, when "Entrar" is tapped.
// In development, with ?prueba, it loads anyway: the test signer lives there.
    else if (localStorage.getItem("@StellarWalletsKit/activeAddress") || (import.meta.env.DEV && new URLSearchParams(location.search).has("prueba")))
      billetera()
        .then((b) => b.cuentaGuardada())
        .then(setCuenta)
        .catch(() => setCuenta(null));
    // Stamps that were paid and never got published: they are published now, without paying again.
    import("./pendientes")
      .then((p) => p.reintentarPendientes())
      .then((n) => {
        if (n > 0) setAviso(n === 1 ? "Publicamos una huella tuya que había quedado pagada y sin publicar." : `Publicamos ${n} huellas tuyas que habían quedado pagadas y sin publicar.`);
      })
      .catch(() => {});
  }, []);

  async function conectarConCelular(cual: "crear" | "celular") {
    setAviso("");
    const p = await passkey();
    const fallo = (e: unknown) => {
      setCuenta(null);
      setAviso(e instanceof p.Cancelada ? "" : p.enPalabrasPasskey(e).message);
      return null;
    };
    if (cual === "celular") return p.entrarConPasskey().then((c) => (setCuenta(c), c), fallo);
    // The visit goes on right after the fingerprint. The network finishes creating the account meanwhile.
    return new Promise<string | null>((seguir) => {
      let avisada = false;
      const creacion = p.crearCuenta(undefined, (c) => {
        avisada = true;
        setCuenta(c);
        setProgreso("Ya podés seguir. Estamos terminando de crear tu cuenta.");
        seguir(c);
      });
      anotarEnCamino(creacion);
      creacion
        // Whoever signed out during the wait stays out.
        .then((c) => (avisada || setCuenta(c), seguir(c)), (e) => seguir(fallo(e)))
        .finally(() => setProgreso(""));
    });
  }

  async function conectar(cual?: Modo) {
    if (cual === "crear" || cual === "celular") return conectarConCelular(cual).catch(() => (setAviso("No se pudo entrar. Revisá tu conexión y probá de nuevo."), null));
    try {
      const c = await (await billetera()).entrar(cual);
      setCuenta(c);
      return c;
    } catch (e) {
      // Closing the wallet window is not an error.
      const texto = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
      if (!/clos|cancel|reject|denied|dismiss/i.test(texto)) {
        setAviso("No se pudo entrar. Probá de nuevo. Si usás Freighter, revisá que esté en Testnet.");
      }
      return null;
    }
  }

  function alEntrar(): Promise<string | null> {
    setAviso("");
    if (EN_PRUEBA) return conectar();
    // It downloads now, so choosing does not wait (Albedo opens a window and the browser blocks it if there is a delay).
    billetera().catch(() => undefined);
    if (PASSKEYS_ACTIVAS) passkey().then((p) => p.despertarServidor()).catch(() => undefined);
    return new Promise((resolver) => {
      paso?.resolver(null);
      setPaso({ resolver });
    });
  }
  function elegirBilletera(cual?: Modo) {
    const p = paso;
    setPaso(null);
    conectar(cual).then((c) => p?.resolver(c));
  }
  /** The kit that opened the session is the one that closes it. */
  async function salir() {
    if (localStorage.getItem(CLAVE_PASSKEY)) await (await passkey()).salirDePasskey();
    else await (await billetera()).salir();
    setCuenta(null);
  }
  function cerrarPaso() {
    paso?.resolver(null);
    setPaso(null);
  }

  function cambiarMoneda(m: Moneda) {
    setMoneda(m);
    localStorage.setItem(CLAVE_MONEDA, m.id);
  }

  // With the phone it is always paid in dollars: the account holds nothing else, and the server only accepts that.
  const sesion: Sesion = { cuenta, moneda: esDelCelular(cuenta) ? monedaDe(MONEDA_ID) : moneda, cambiarMoneda, entrar: alEntrar };
  const activa = (p: string) => (ruta.pantalla === p ? "page" : undefined);

  return (
    <>
      <aside className="aviso" aria-label="Aviso">Es una demostración. No se usa dinero real.</aside>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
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
            <button className="btn" onClick={() => void salir()}>Salir</button>
          </span>
        ) : (
          <a className="btn lleno" href="/instituciones">Abrí tu exposición</a>
        )}
      </header>
      {paso && <PasoBilletera alElegir={elegirBilletera} alCerrar={cerrarPaso} />}
      {aviso && <p className="aviso-error" role="alert">{aviso}</p>}
      {progreso && <p className="aviso-progreso" role="status">{progreso}</p>}
      {/* At the door it would only push the code down: the balance is needed later, in front of a work. */}
      {cuenta && !(ruta.pantalla === "codigo" && esDelCelular(cuenta)) && <Fondos key={cuenta} cuenta={cuenta} moneda={moneda} cambiarMoneda={cambiarMoneda} />}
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
        <a href="/opinion">Contanos qué te pareció</a>
        <StellarMarca />
      </footer>
    </>
  );
}
