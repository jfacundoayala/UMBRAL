// Help for someone trying it for the first time: free test funds, and a notice if they chose USDC without having it.
import { useEffect, useState } from "react";
import { pedirAyuda } from "./ayuda-demo";
import { RED, SALDO_CAMBIO, USDC, XLM_ID } from "./config";
import { esDelCelular } from "./passkey-disponible";
import { monedaDe, type Moneda } from "./comun";

type Estado = { existe: boolean; xlm: number; usdc: number | null } | null;

/** What the account holds on the test network. `usdc` is null if the account does not have USDC enabled. */
async function leerCuenta(cuenta: string): Promise<Estado> {
  const r = await fetch(`${RED.horizonUrl}/accounts/${cuenta}`);
  if (r.status === 404) return { existe: false, xlm: 0, usdc: null };
  if (!r.ok) return null;
  const datos = (await r.json()) as { balances: { asset_type: string; asset_code?: string; asset_issuer?: string; balance: string }[] };
  const xlm = datos.balances.find((b) => b.asset_type === "native");
  const usdc = datos.balances.find((b) => b.asset_code === USDC.codigo && b.asset_issuer === USDC.emisor);
  return { existe: true, xlm: Number(xlm?.balance ?? 0), usdc: usdc ? Number(usdc.balance) : null };
}

type Props = { cuenta: string; moneda: Moneda; cambiarMoneda: (m: Moneda) => void };

export default function Fondos(p: Props) {
  return esDelCelular(p.cuenta) ? <FondosCelular cuenta={p.cuenta} /> : <FondosBilletera {...p} />;
}

/** Test dollars for an account opened with the phone (supabase/functions/dolares-prueba). Shown only if it
 *  does not have enough for a stamp. */
function FondosCelular({ cuenta }: { cuenta: string }) {
  const [falta, setFalta] = useState(false);
  const [uso, setUso] = useState(false);
  const [vuelta, setVuelta] = useState(0);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    let vivo = true;
    import("./umbral")
      .then((u) => Promise.all([u.dolaresDe(cuenta), u.preciosVigentes()]))
      .then(([hay, precios]) => vivo && setFalta(hay < precios.continuar))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [cuenta, vuelta]);

  // After each stamp, or if it failed, the balance is read again: whoever ran out sees the button without reloading.
  useEffect(() => {
    const releer = () => {
      setUso(true);
      setMensaje("");
      setVuelta((v) => v + 1);
    };
    window.addEventListener(SALDO_CAMBIO, releer);
    return () => window.removeEventListener(SALDO_CAMBIO, releer);
  }, []);

  async function cargar() {
    setCargando(true);
    setMensaje("");
    try {
      const r = await pedirAyuda("dolares-prueba", cuenta);
      const c = (await r.json().catch(() => ({}))) as { error?: string };
      setMensaje(r.ok ? "Listo, ya tenés saldo para dejar tu huella." : (c.error ?? "No pudimos cargar el saldo ahora. Probá de nuevo en un rato."));
    } catch {
      setMensaje("No pudimos conectarnos. Revisá tu conexión y probá de nuevo.");
    } finally {
      setCargando(false);
      setVuelta((v) => v + 1);
    }
  }

  if (!falta && !mensaje) return null;
  return (
    <div className="ayuda-fondos" role="status">
      {mensaje ? <p>{mensaje}</p> : <p>{uso ? "Se te terminó el saldo de prueba. Podés cargarlo gratis una vez por día. No es dinero real." : "Tu cuenta es nueva. Te cargamos saldo gratis para probar UMBRAL. No es dinero real."}</p>}
      {falta && (
        <button className="btn lleno" onClick={cargar} disabled={cargando}>
          {cargando ? "Cargando…" : "Cargar saldo gratis"}
        </button>
      )}
    </div>
  );
}

function FondosBilletera({ cuenta, moneda, cambiarMoneda }: Props) {
  const [estado, setEstado] = useState<Estado>(null);
  const [vuelta, setVuelta] = useState(0);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    let vivo = true;
    leerCuenta(cuenta)
      .then((e) => vivo && setEstado(e))
      .catch(() => vivo && setEstado(null));
    // It is checked again when the tab is focused (for example, after enabling USDC in the wallet).
    const otraVez = () => setVuelta((v) => v + 1);
    window.addEventListener("focus", otraVez);
    return () => {
      vivo = false;
      window.removeEventListener("focus", otraVez);
    };
  }, [cuenta, vuelta]);

  // "Listo" goes away on its own after a few seconds.
  useEffect(() => {
    if (!mensaje.startsWith("Listo")) return;
    const t = setTimeout(() => setMensaje(""), 6000);
    return () => clearTimeout(t);
  }, [mensaje]);

  async function cargar() {
    setCargando(true);
    setMensaje("");
    try {
      const r = await fetch(`${RED.friendbot}/?addr=${cuenta}`);
      if (!r.ok && r.status !== 400) throw new Error();
      setMensaje("Listo, tu cuenta ya tiene saldo para probar.");
      setVuelta((v) => v + 1);
    } catch {
      setMensaje("No se pudieron cargar los fondos ahora. Probá de nuevo en un rato.");
    } finally {
      setCargando(false);
    }
  }

  if (!estado) return mensaje ? <p className="ayuda-fondos" role="status">{mensaje}</p> : null;

  if (!estado.existe) {
    return (
      <div className="ayuda-fondos" role="status">
        <p>Tu cuenta es nueva. Te cargamos saldo gratis para probar UMBRAL. No es dinero real.</p>
        <button className="btn lleno" onClick={cargar} disabled={cargando}>
          {cargando ? "Cargando…" : "Cargar saldo gratis"}
        </button>
      </div>
    );
  }

  if (moneda.codigo === "USDC" && !estado.usdc) {
    return (
      <div className="ayuda-fondos" role="status">
        <p>
          {estado.usdc === null
            ? "Elegiste pagar en USDC, pero tu cuenta todavía no lo tiene habilitado."
            : "Elegiste pagar en USDC, pero tu cuenta no tiene saldo en USDC."}{" "}
          Para probar, lo más fácil es pagar con el saldo de prueba gratis.
        </p>
        <button className="btn lleno" onClick={() => cambiarMoneda(monedaDe(XLM_ID))}>
          Pagar con saldo de prueba
        </button>
      </div>
    );
  }

  return mensaje ? <p className="ayuda-fondos" role="status">{mensaje}</p> : null;
}
