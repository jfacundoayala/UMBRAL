// In-person UMBRAL ABIERTO: the "Estuve ahí" coin proves the person was in the room.
// 1. Whoever goes shows "Mi código para el UMBRAL ABIERTO" (a QR with their public account).
// 2. The room scans it on arrival and registers them (the account that opened the room signs). With a second signature it issues their UMBRAL ABIERTO NFT.
// 3. Whoever the room registered exhibits their work with #/abrir?sala=…: the fund pays and the coin comes out.
import { useCallback, useEffect, useRef, useState } from "react";
import { corta, mensajeError } from "./comun";
import { cuentaDeCodigo, enlaceMiCodigo, registrarLlegada, type Llegada } from "./codigo-encuentro";
import type { Sesion } from "./Pantallas";
import type { Firmar } from "./umbral";
import "./Formularios.css";
import { Cargando } from "./Cargando";
import { FondoDeSala } from "./FondoDeSala";

const red = () => import("./umbral");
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

function Entrar({ sesion, para }: { sesion: Sesion; para: string }) {
  return (
    <div className="entrar-para">
      <p className="sub">Para {para.replace(/\.$/, "")}, entrá a UMBRAL.</p>
      <button className="btn lleno" onClick={sesion.entrar}>Entrar</button>
    </div>
  );
}

/** #/codigo?sala=…: the QR with the account of whoever is going to the UMBRAL ABIERTO. */
export function MiCodigo({ sesion, sala }: { sesion: Sesion; sala?: string }) {
  const svg = useQr(sesion.cuenta);
  return (
    <section className="hoja encuentro">
      <div className="form-cabeza">
        <h1 className="titulo">Mi código para el UMBRAL ABIERTO</h1>
        <p className="sub">Mostráselo a la sala cuando llegues. Lo escanean y recibís la moneda de este UMBRAL ABIERTO, que prueba que estuviste.</p>
      </div>
      {!sesion.cuenta ? (
        <div className="entrar-para">
          <p className="sub">Tu código identifica tu cuenta. Entrá para mostrarlo al llegar.</p>
          <button className="btn lleno" onClick={sesion.entrar}>Entrar</button>
        </div>
      ) : (
        <>
          <div className="encuentro-qr" role="img" aria-label={`Código QR de tu cuenta ${corta(sesion.cuenta)}`} dangerouslySetInnerHTML={{ __html: svg }} />
          <p className="encuentro-cuenta">Tu cuenta: <code>{sesion.cuenta}</code></p>
          <p className="sub">Es tu código público. Con él nadie puede mover nada de tu cuenta.</p>
          {sala && (
            <p>
              <a className="btn lleno" href={`/abrir?sala=${sala}`}>La sala ya me registró: dejar mi obra</a>
            </p>
          )}
        </>
      )}
    </section>
  );
}

type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
const conDetector = () => "BarcodeDetector" in window;

/** Reads QR codes with the camera while it is open. If the browser cannot, it is not shown. */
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
        if (!vivo || !video.current) return;
        video.current.srcObject = flujo;
        await video.current.play();
        const Clase = (window as unknown as { BarcodeDetector: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
        const detector = new Clase({ formats: ["qr_code"] });
        const mirar = async () => {
          if (!vivo || !video.current) return;
          const r = await detector.detect(video.current).catch(() => []);
          if (r[0]?.rawValue) alLeer(r[0].rawValue);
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
  const [ocupado, setOcupado] = useState(false);
  const [hecho, setHecho] = useState<Llegada | null>(null);
  const [error, setError] = useState("");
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
    setError("");
    setHecho(null);
    setOcupado(true);
    try {
      const umbral = await red();
      const yo = sesion.cuenta;
      // If they already have this event's coin they are not registered again (that would be another free work).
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
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setOcupado(false);
    }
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
        <Entrar sesion={sesion} para="registrar con la cuenta que abrió la sala." />
      ) : !esLaSala ? (
        <p className="error">Esta pantalla es para la cuenta que abrió la sala ({corta(museo)}). Entraste con {corta(sesion.cuenta)}.</p>
      ) : (
        <>
        <div className="encuentro-puerta">
          <div className="form-pasos opinion-form">
            {camara ? <Camara alLeer={alLeer} /> : conDetector() && <button className="btn" onClick={() => setCamara(true)}>Escanear con la cámara</button>}
            <label className="campo">
              <span>Cuenta de quien llegó</span>
              <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="O pegala acá (empieza con G)" autoComplete="off" spellCheck={false} />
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
                  Registrada: {corta(hecho.cuenta)} ya puede dejar su huella con el sello.{" "}
                  {hecho.enlace && <a href={hecho.enlace} target="_blank" rel="noopener noreferrer">Ver el comprobante ↗</a>}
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
        <FondoDeSala sala={sala} museo={museo} />
        </>
      )}
    </section>
  );
}
