// The first screen's data is requested as soon as the app starts, while that screen's code is downloading.
// Without this, the database request goes out only when the screen mounts, and the sky's photo or the
// work page's text wait one more turn. Each prefetched request is used only once: if the screen
// asks again (a change of order, a reload of the work page), it goes to the database again.
import { constelacion, obras, type Orden } from "./base";
import { direccionActual, rutaDe } from "./comun";

const guardados = new Map<string, Promise<unknown>>();

function guardar(clave: string, pedido: Promise<unknown>) {
  pedido.catch(() => undefined); // if it fails, the screen shows the error when it uses it
  guardados.set(clave, pedido);
}

function usar<T>(clave: string, pedir: () => Promise<T>): Promise<T> {
  const p = guardados.get(clave) as Promise<T> | undefined;
  guardados.delete(clave);
  return p ?? pedir();
}

/** The sky's order: the ones that arrived last, first. Never by number of stamps. */
export const ORDEN_INICIAL: Orden = "nuevas";

export const obrasPrimero = (orden: Orden) => usar(`obras:${orden}`, () => obras(orden));
export const constelacionPrimero = (id: string) => usar(`constelacion:${id}`, () => constelacion(id));

/** Called once, before the app is drawn. */
export function adelantar() {
  const ruta = rutaDe(direccionActual());
  if (ruta.pantalla === "cielo") guardar(`obras:${ORDEN_INICIAL}`, obras(ORDEN_INICIAL));
  if (ruta.pantalla === "obra") guardar(`constelacion:${ruta.id}`, constelacion(ruta.id));
}
