// The two server functions that help someone try UMBRAL with an account opened with the phone, only on the test network:
// `dolares-prueba` loads test dollars and `puerta-demo` registers the arrival at the demo exhibition.
import { SUPABASE_CLAVE_PUBLICA, SUPABASE_URL } from "./config";
import { esperarCuenta } from "./cuenta-en-camino";

export async function pedirAyuda(funcion: "dolares-prueba" | "puerta-demo", cuenta: string): Promise<Response> {
  await esperarCuenta();
  return fetch(`${SUPABASE_URL}/functions/v1/${funcion}`, {
    method: "POST",
    headers: { apikey: SUPABASE_CLAVE_PUBLICA, Authorization: `Bearer ${SUPABASE_CLAVE_PUBLICA}`, "Content-Type": "application/json" },
    body: JSON.stringify({ cuenta }),
  });
}
