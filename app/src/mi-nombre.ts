// The name a person wants to be known by, kept on their own phone or computer and nowhere else.
// It is asked once, when they receive their seal, and it is offered again when they leave a stamp.
// It becomes public only inside a stamp, which the person signs.

/** The longest name a stamp accepts. */
export const LARGO_NOMBRE = 80;

const clave = (cuenta: string) => `umbral:nombre:${cuenta}`;

/** The name this account wrote before on this device, or "". */
export function leerMiNombre(cuenta: string): string {
  try {
    return (localStorage.getItem(clave(cuenta)) ?? "").slice(0, LARGO_NOMBRE);
  } catch {
    return "";
  }
}

/** Remembers the name on this device. An empty name forgets it. */
export function guardarMiNombre(cuenta: string, nombre: string): void {
  const limpio = nombre.trim().slice(0, LARGO_NOMBRE);
  try {
    if (limpio) localStorage.setItem(clave(cuenta), limpio);
    else localStorage.removeItem(clave(cuenta));
  } catch {
    // A browser that keeps nothing: the name is simply asked again.
  }
}
