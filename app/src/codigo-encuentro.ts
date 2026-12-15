// El encuentro en persona: quien va muestra un QR con su cuenta y la sala lo escanea al llegar.

const CUENTA = /G[A-Z2-7]{55}/;

/** La cuenta que trae un código escaneado o pegado, o null si no trae una.
 *  Acepta la cuenta sola o dentro de un texto (por ejemplo, "web+stellar:pay?destination=G…"). */
export function cuentaDeCodigo(texto: string): string | null {
  const m = texto.trim().toUpperCase().match(CUENTA);
  return m ? m[0] : null;
}

export const enlaceMiCodigo = (sala?: string) => `${location.origin}/codigo${sala ? `?sala=${sala}` : ""}`;

/** Lo que usa registrarLlegada de la red (en la app, las funciones de umbral.ts). */
export type RedEncuentro = {
  haySellos: () => boolean;
  encuentro: (sala: string) => Promise<unknown>;
  selloEn: (sala: string, cuenta: string) => Promise<number | null>;
  invitacion: (sala: string, cuenta: string) => Promise<{ invitada: boolean }>;
  registrarLlegada: (sala: string, cuenta: string) => Promise<{ enlace: string | null }>;
  emitirSello: (sala: string, cuenta: string) => Promise<{ id: number; yaLoTenia: boolean }>;
};

/** `repetida`: ya tenía la moneda, así que no se la registró de nuevo. */
export type Llegada = { cuenta: string; enlace: string | null; nft: number | null; yaLoTenia?: boolean; repetida?: boolean };

/** La sala registra a quien llegó y le emite su moneda del encuentro.
 *  Si ya tiene la moneda de este encuentro, no se la registra de nuevo: registrarla otra vez
 *  le regalaría otra obra con el fondo de la sala. `alRegistrar` avisa apenas queda registrada. */
export async function registrarLlegada(r: RedEncuentro, sala: string, cuenta: string, alRegistrar?: (l: Llegada) => void): Promise<Llegada> {
  const conMoneda = r.haySellos() && !!(await r.encuentro(sala));
  if (conMoneda) {
    const tiene = await r.selloEn(sala, cuenta);
    if (tiene !== null) return { cuenta, enlace: null, nft: tiene, yaLoTenia: true, repetida: true };
  }
  // Si ya estaba registrada (y no usó el registro), no se registra de nuevo: solo falta su moneda.
  const ya = (await r.invitacion(sala, cuenta)).invitada;
  const enlace = ya ? null : (await r.registrarLlegada(sala, cuenta)).enlace;
  const registrada: Llegada = { cuenta, enlace, nft: null };
  alRegistrar?.(registrada);
  if (!conMoneda) return registrada;
  // Segunda firma: la moneda única de este UMBRAL ABIERTO, a nombre de quien llegó.
  const n = await r.emitirSello(sala, cuenta);
  return { cuenta, enlace, nft: n.id, yaLoTenia: n.yaLoTenia };
}
