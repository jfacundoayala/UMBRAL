// In-person UMBRAL ABIERTO: the "Estuve ahí" seal proves the person was in the room.
// 1. Whoever goes shows "Mi código para el UMBRAL ABIERTO" (a QR with their public account).
// 2. The room scans it on arrival and registers them (the account that opened the room signs). With a second signature it issues their UMBRAL ABIERTO NFT.
// 3. Whoever the room registered exhibits their work with #/abrir?sala=…: the fund pays and the seal comes out.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { pedirAyuda } from "./ayuda-demo";
import { esperarCuenta } from "./cuenta-en-camino";
import { corta, OBRA_PORTADA } from "./comun";
import { FIRMADA, FONDO_DE_SALA_VISIBLE, SALA_DEMO } from "./config";
import { cuentaDeCodigo, enlaceMiCodigo, pausaDeEspera, registrarLlegada, type Llegada } from "./codigo-encuentro";
import { crearLector, hayCamara } from "./leer-qr";
import { esDelCelular, PASSKEYS_ACTIVAS } from "./passkey-disponible";
import { guardarMiNombre, LARGO_NOMBRE, leerMiNombre } from "./mi-nombre";
import type { Sesion } from "./Pantallas";
import type { Firmar } from "./umbral";
import "./Formularios.css";
import { Cargando } from "./Cargando";
import { FondoDeSala } from "./FondoDeSala";
import { PedirCuenta, useAccion } from "./piezas";
import { PagoSinConfirmar } from "./sin-red";

const red = () => import("./umbral");
/** After an error the coin is looked for again at these waits, about a minute and a half in all. */
const BUSCAR_MONEDA = [4000, 6000, 10_000, 20_000, 20_000, 30_000];
const EN_CAMINO = "Tu moneda puede estar en camino. La buscamos acá mismo en un momento.";
const firmar: Firmar = async (xdr, cuenta) => (await import("./billetera")).firmar(xdr, cuenta);

/** A QR in SVG, built in the browser (qrcode is downloaded only here). */
function useQr(texto: string | null) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    if (!texto) return;
    let vivo = true;
    import("qrcode")
      .then((q) => q.default.toString(texto, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#1E1B18", light: "#F2EDE3" } }))
      .then((s) => vivo && setSvg(s))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [texto]);
  return svg;
}

/** The way out when the room's camera cannot read the code: it is sent from phone to phone. Nobody dictates or types an account. */
function MandarCodigo({ cuenta }: { cuenta: string }) {
  const [aviso, setAviso] = useState("");
  async function mandar() {
    setAviso("");
    const text = `Mi código de UMBRAL: ${cuenta}`;
    try {
      if (navigator.share) return await navigator.share({ text });
      await navigator.clipboard.writeText(text);
      setAviso("Código copiado. Mandáselo a quien está en la puerta.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setAviso("No se pudo mandar. Pedile a la sala que pruebe de nuevo con la cámara.");
    }
  }
  return (
    <p className="encuentro-mandar">
      ¿La cámara no lo lee? <button type="button" onClick={() => void mandar()}>Mandá tu código por mensaje</button>
      {aviso && <span role="status">{aviso}</span>}
    </p>
  );
}

/** #/codigo?sala=…: the QR with the account of whoever is going to the UMBRAL ABIERTO. */
export function MiCodigo({ sesion, sala }: { sesion: Sesion; sala?: string }) {
  const svg = useQr(sesion.cuenta);
  const codigo = sesion.cuenta && (
    <>
      <p className="encuentro-quien">Mostrale esta pantalla a quien está en la puerta. Te la escanea con su celular.</p>
      <div className="encuentro-qr" role="img" aria-label={`Código QR de tu cuenta ${corta(sesion.cuenta)}`} dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="sub">Es tu código público. Con él nadie puede mover nada de tu cuenta.</p>
      <MandarCodigo cuenta={sesion.cuenta} />
    </>
  );
  const demo = sala === SALA_DEMO && PASSKEYS_ACTIVAS;
  return (
    <section className="hoja encuentro">
      <div className="form-cabeza">
        {demo ? (
          <>
            <h1 className="titulo">Hacé la visita de demostración</h1>
            <p className="sub">Recibís tu moneda, mirás una obra y le dejás tu huella. Todo desde tu celular y con saldo de prueba.</p>
          </>
        ) : (
          <>
            <h1 className="titulo">Mi código para el UMBRAL ABIERTO</h1>
            <p className="sub">Mostráselo a la sala cuando llegues. Lo escanean y recibís la moneda de este UMBRAL ABIERTO, que prueba que estuviste.</p>
          </>
        )}
      </div>
      {!sesion.cuenta ? (
        <PedirCuenta hoja sesion={sesion} texto={demo ? "Primero creá tu cuenta, con tu dedo o tu cara." : "Tu código identifica tu cuenta. Entrá para mostrarlo al llegar."} />
      ) : (
        <>
          {sala && esDelCelular(sesion.cuenta) ? <RecibirMoneda key={sesion.cuenta} cuenta={sesion.cuenta} sala={sala}>{!demo && codigo}</RecibirMoneda> : codigo}
          {sala && !esDelCelular(sesion.cuenta) && (
            <p>
              <a className="btn lleno" href="/exposiciones">La sala ya me registró: ver las obras y dejar mi huella</a>
            </p>
          )}
        </>
      )}
    </section>
  );
}

/** The demo has nobody at the door: whoever walks through it alone asks to be registered. */
function PuertaDemo({ cuenta, alPedir }: { cuenta: string; alPedir: () => void }) {
  const [estado, setEstado] = useState<"" | "pidiendo" | "pedida">("");
  const [error, setError] = useState("");
  async function pedir() {
    setEstado("pidiendo");
    setError("");
    try {
      const r = await pedirAyuda("puerta-demo", cuenta);
      if (r.ok) {
        alPedir();
        return setEstado("pedida");
      }
      setError(((await r.json().catch(() => ({}))) as { error?: string }).error ?? "No pudimos registrarte ahora. Probá de nuevo en un rato.");
    } catch {
      setError("No pudimos conectarnos. Revisá tu conexión y probá de nuevo.");
    }
    setEstado("");
  }
  return (
    <div className="encuentro-demo" role="status">
      <p className="encuentro-espera">En una exposición real, alguien de la sala te escanea al llegar. En esta demostración no hay nadie en la puerta: tocá el botón y listo.</p>
      <p>
        <button className="btn lleno encuentro-paso" disabled={estado !== ""} onClick={pedir}>{estado === "" ? "Llegué a la sala" : estado === "pidiendo" ? "Registrando tu llegada…" : "Listo, ya viene tu moneda…"}</button>
      </p>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

/** While the visitor shows their code, it asks the network whether the room already registered them; when it did,
 *  they receive their seal with the fingerprint or face. It is asked only with the screen in view, less often as time goes by,
 *  and in the end it stops (pausaDeEspera): a phone forgotten on a table does not keep asking all day.
 *  The code (`children`) is shown only while it is needed: afterwards, the next step takes its place. */
function RecibirMoneda({ cuenta, sala, children }: { cuenta: string; sala: string; children: ReactNode }) {
  const [estado, setEstado] = useState<"espera" | "lista" | number>("espera");
  const { ocupado, error, correr, setError } = useAccion();
  // The name stays on this phone and is offered again when they leave a stamp: it is typed once.
  const [nombre, setNombre] = useState(() => leerMiNombre(cuenta));
  const alNombrar = (n: string) => {
    setNombre(n);
    guardarMiNombre(cuenta, n);
  };
  // The phone already signed: from here on the wait is UMBRAL's, and with many people at once it can take a while.
  const [firmada, setFirmada] = useState(false);
  useEffect(() => {
    const alFirmar = () => setFirmada(true);
    window.addEventListener(FIRMADA, alFirmar);
    return () => window.removeEventListener(FIRMADA, alFirmar);
  }, []);
  // Receiving failed, but the coin may have arrived all the same, through this request or another one of the same
  // person. It is looked for a few more times, and again when the person comes back to the screen.
  const [buscar, setBuscar] = useState(0);
  useEffect(() => {
    if (estado !== "lista" || buscar === 0) return;
    let vivo = true;
    let vuelta = 0;
    let n = 0;
    // Only the answer of the latest look counts, so two looks never run one on top of the other.
    let turno = 0;
    const mirar = async () => {
      const mio = ++turno;
      // With the screen out of view nothing is asked and no wait is used up: it starts again on the way back.
      if (document.hidden) return;
      const tiene = await red().then((u) => u.selloEn(sala, cuenta)).catch(() => null);
      if (!vivo || mio !== turno) return;
      if (tiene !== null) {
        setError("");
        return setEstado(tiene);
      }
      if (n < BUSCAR_MONEDA.length) vuelta = window.setTimeout(mirar, BUSCAR_MONEDA[n++]);
      // The search is over: the promise to keep looking is taken down, and tapping again is safe.
      else setError((e) => (e === EN_CAMINO ? "Todavía no llegó tu moneda. Tocá «Recibir mi moneda» de nuevo." : e));
    };
    const alVolver = () => {
      if (document.hidden) return;
      clearTimeout(vuelta);
      n = 0;
      void mirar();
    };
    vuelta = window.setTimeout(mirar, BUSCAR_MONEDA[n++]);
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      vivo = false;
      clearTimeout(vuelta);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [estado, buscar, cuenta, sala, setError]);
  // Each round starts asking often again: when the person asks for it, or when they come back to the screen.
  const [ronda, setRonda] = useState(0);
  const [frenada, setFrenada] = useState(false);
  const mirarDeNuevo = useCallback(() => {
    setFrenada(false);
    setRonda((n) => n + 1);
  }, []);
  useEffect(() => {
    if (estado !== "espera") return;
    let vivo = true;
    let vuelta = 0;
    let veces = 0;
    const mirar = async () => {
      if (!document.hidden) {
        const u = await red().catch(() => null);
        const tiene = u ? await u.selloEn(sala, cuenta).catch(() => null) : null;
        if (!vivo) return;
        if (tiene !== null) return setEstado(tiene);
        if (u && (await u.puedeRecibir(sala, cuenta))) return void (vivo && setEstado("lista"));
      }
      if (!vivo) return;
      const pausa = pausaDeEspera(document.hidden ? veces : ++veces);
      if (pausa === null) return setFrenada(true);
      vuelta = window.setTimeout(mirar, pausa);
    };
    const alVolver = () => {
      if (!document.hidden) mirarDeNuevo();
    };
    void mirar();
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      vivo = false;
      clearTimeout(vuelta);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [estado, cuenta, sala, ronda, mirarDeNuevo]);

  const recibir = () =>
    correr(async () => {
      try {
        await esperarCuenta();
        setEstado((await (await red()).recibirSello(cuenta, firmar, sala)).id);
      } catch (e) {
        // The coin may be there all the same, through this request or another one of the same person: then there is
        // no error to show.
        const tiene = await red().then((u) => u.selloEn(sala, cuenta)).catch(() => null);
        if (tiene !== null) return setEstado(tiene);
        setBuscar((n) => n + 1);
        throw e instanceof PagoSinConfirmar ? new Error(EN_CAMINO) : e;
      } finally {
        setFirmada(false);
      }
    });

  return (
    <>
    <div role="status" aria-live="polite">
      {estado === "espera" ? (
        <>
          {sala === SALA_DEMO ? <PuertaDemo cuenta={cuenta} alPedir={mirarDeNuevo} /> : <p className="encuentro-espera">Cuando la sala te escanee, acá aparece tu moneda.</p>}
          {frenada && (
            <p className="encuentro-espera">
              ¿Ya te escanearon? <button type="button" className="btn" onClick={mirarDeNuevo}>Buscar mi moneda</button>
            </p>
          )}
        </>
      ) : estado === "lista" ? (
        <>
          <p className="estado publicada">La sala ya te registró. Solo falta que recibas tu moneda.</p>
          <div className="encuentro-nombre">
            <label className="campo">
              <span>Tu nombre o seudónimo (opcional)</span>
              <input value={nombre} maxLength={LARGO_NOMBRE} autoComplete="nickname" aria-describedby="ayuda-nombre" disabled={ocupado} onChange={(e) => alNombrar(e.target.value)} />
            </label>
            <small id="ayuda-nombre">Así vas a figurar en la web cuando dejes tu huella. Hasta entonces queda guardado solo en este celular.</small>
          </div>
          <p>
            <button className="btn lleno encuentro-paso" disabled={ocupado} onClick={recibir}>{!ocupado ? "Recibir mi moneda" : firmada ? "Entregando tu moneda…" : "Confirmá con tu dedo o tu cara…"}</button>
          </p>
          {ocupado && firmada && <p className="sub">Puede tardar hasta un minuto. No cierres esta pantalla.</p>}
        </>
      ) : (
        <>
          <p className="estado publicada">Ya tenés tu moneda: <a href={`/sello/${estado}`}>Estuve ahí #{estado}</a>.</p>
          {sala === SALA_DEMO ? (
            <>
              <p className="sub">Ahora mirá una obra de la exposición y dejale tu huella.</p>
              <p><a className="btn lleno encuentro-paso" href={`/obra/${OBRA_PORTADA}`}>Ver la obra</a></p>
            </>
          ) : (
            <p className="sub">Ahora recorré la exposición. Escaneá el código que está al lado de una obra para dejar tu huella.</p>
          )}
        </>
      )}
      {error && typeof estado !== "number" && <p className="error">{error}</p>}
    </div>
    {estado === "espera" && children}
    </>
  );
}

/** Reads QR codes with the camera while it is open, on Android and on iPhone. */
function Camara({ alLeer }: { alLeer: (texto: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let vivo = true;
    let flujo: MediaStream | null = null;
    let vuelta = 0;
    (async () => {
      try {
        flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        // Closed while the phone was still asking for permission: the camera opened anyway, and nobody else turns it off.
        if (!vivo || !video.current) return flujo.getTracks().forEach((t) => t.stop());
        video.current.srcObject = flujo;
        await video.current.play();
        const leer = await crearLector();
        const mirar = async () => {
          if (!vivo || !video.current) return;
          const texto = await leer(video.current).catch(() => null);
          if (!vivo) return;
          if (texto) alLeer(texto);
          vuelta = window.setTimeout(mirar, 300);
        };
        mirar();
      } catch {
        if (vivo) setError("No pudimos abrir la cámara. Pegá la cuenta abajo.");
      }
    })();
    return () => {
      vivo = false;
      clearTimeout(vuelta);
      flujo?.getTracks().forEach((t) => t.stop());
    };
  }, [alLeer]);
  return error ? <p className="error">{error}</p> : <video ref={video} className="encuentro-video" muted playsInline />;
}

/** #/puerta/{sala}: the room scans the code of whoever is there and registers them. */
export function Puerta({ sesion, sala }: { sesion: Sesion; sala: string }) {
  const [museo, setMuseo] = useState<string | null | undefined>(undefined);
  const [texto, setTexto] = useState("");
  const [camara, setCamara] = useState(false);
  const { ocupado, error, correr } = useAccion();
  const [hecho, setHecho] = useState<Llegada | null>(null);
  const qrSala = useQr(enlaceMiCodigo(sala));

  useEffect(() => {
    let vivo = true;
    red()
      .then((r) => r.museoDe(sala))
      .then((m) => vivo && setMuseo(m))
      .catch(() => vivo && setMuseo(null));
    return () => {
      vivo = false;
    };
  }, [sala]);

  const leido = cuentaDeCodigo(texto);
  const esLaSala = !!sesion.cuenta && sesion.cuenta === museo;

  const alLeer = useCallback((t: string) => {
    const c = cuentaDeCodigo(t);
    if (c) {
      setTexto(c);
      setCamara(false);
    }
  }, []);

  async function registrar() {
    if (!leido || !sesion.cuenta) return;
    const yo = sesion.cuenta;
    setHecho(null);
    await correr(async () => {
      const umbral = await red();
      // If they already have this event's seal they are not registered again (that would be another free work).
      const final = await registrarLlegada(
        {
          haySellos: umbral.haySellos,
          encuentro: umbral.encuentro,
          selloEn: umbral.selloEn,
          invitacion: (s, c) => umbral.invitacion(s, c),
          registrarLlegada: (s, c) => umbral.registrarLlegada(yo, firmar, s, c),
          emitirSello: (s, c) => umbral.emitirSello(yo, firmar, s, c),
        },
        sala,
        leido,
        setHecho,
      );
      setHecho(final);
      setTexto("");
    });
  }

  return (
    <section className="hoja encuentro">
      <div className="form-cabeza">
        <h1 className="titulo">Registrar a quien llega</h1>
        <p className="sub">Escaneá el código de quien llegó. Queda registrado que estuvo y recibe la moneda única de este UMBRAL ABIERTO.</p>
      </div>
      {museo === undefined ? (
        <Cargando />
      ) : museo === null ? (
        <p className="error">Esa sala no existe.</p>
      ) : !sesion.cuenta ? (
        <PedirCuenta hoja sesion={sesion} texto="Para registrar con la cuenta que abrió la sala, entrá a UMBRAL." />
      ) : !esLaSala ? (
        <p className="error">Esta pantalla es para la cuenta que abrió la sala ({corta(museo)}). Entraste con {corta(sesion.cuenta)}.</p>
      ) : (
        <>
        <div className="encuentro-puerta">
          <div className="form-pasos opinion-form">
            {camara ? <Camara alLeer={alLeer} /> : hayCamara() && <button className="btn" onClick={() => setCamara(true)}>Escanear con la cámara</button>}
            <label className="campo">
              <span>Cuenta de quien llegó</span>
              <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="O pegala acá" autoComplete="off" spellCheck={false} />
            </label>
            {texto && !leido && <p className="error">Eso no parece un código de UMBRAL.</p>}
            <p>
              <button className="btn lleno" disabled={!leido || ocupado} onClick={registrar}>
                {ocupado ? "Confirmá en tu cuenta…" : leido ? `Registrar a ${corta(leido)}` : "Registrar"}
              </button>
            </p>
            <div role="status" aria-live="polite">
              {hecho?.repetida ? (
                <p className="estado publicada">
                  {corta(hecho.cuenta)} ya tenía su moneda de este UMBRAL ABIERTO (<a href={`/sello/${hecho.nft}`}>Estuve ahí #{hecho.nft}</a>). No se la registra de nuevo.
                </p>
              ) : hecho && (
                <p className="estado publicada">
                  Registrada. Quedó anotada la llegada de {corta(hecho.cuenta)}.{" "}
                  {hecho.enlace && <a href={hecho.enlace} target="_blank" rel="noopener noreferrer">Ver el comprobante ↗</a>}
                  {hecho.laRecibe && <> Su moneda la está esperando en su celular. </>}
                  {hecho.nft !== null && <> · {hecho.yaLoTenia ? "Ya tenía su moneda de este UMBRAL ABIERTO," : "Recibió la moneda"} <a href={`/sello/${hecho.nft}`}>Estuve ahí #{hecho.nft}</a>.</>}
                </p>
              )}
              {error && <p className="error">{error}</p>}
            </div>
          </div>
          <aside className="encuentro-sala">
            <p className="sub">Para quien llega: que escanee este código, entre a UMBRAL y te muestre el suyo.</p>
            <div className="encuentro-qr chico" role="img" aria-label="Código QR para que quien llega abra su código" dangerouslySetInnerHTML={{ __html: qrSala }} />
          </aside>
        </div>
        {FONDO_DE_SALA_VISIBLE && <FondoDeSala sala={sala} museo={museo} />}
        </>
      )}
    </section>
  );
}
