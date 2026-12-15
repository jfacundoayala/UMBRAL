# Modelo de amenazas (STRIDE) — borrador semana 1

**Qué es esto, en simple:** una lista ordenada de "qué podría salir mal" en UMBRAL, quién lo intentaría y qué lo frena. STRIDE son seis preguntas (sus iniciales en inglés):

| Letra | Pregunta | En palabras simples |
|---|---|---|
| **S** (Spoofing) | ¿Alguien puede hacerse pasar por otro? | Firmar como si fuera el artista, el museo o UMBRAL. |
| **T** (Tampering) | ¿Alguien puede cambiar datos que no debería? | Tocar un reparto, un precio, una huella ajena. |
| **R** (Repudiation) | ¿Alguien puede negar que hizo algo? | "Yo no propuse ese cambio", "yo no pagué". |
| **I** (Information disclosure) | ¿Se filtra algo privado? | Datos de visitantes, claves. |
| **D** (Denial of service) | ¿Alguien puede trabar el sistema? | Que nadie pueda dejar huellas o cobrar. |
| **E** (Elevation of privilege) | ¿Alguien puede conseguir permisos que no tiene? | Volverse administrador, gastar el fondo de otro. |

**Estado:** borrador para empezar la semana 2. Falta el diagrama de flujo de datos dibujado y revisar las funciones del servidor en detalle.

## Quiénes participan (actores)

- **Visitante:** entra gratis, recibe la moneda "Estuve ahí", deja huellas pagando (desde 5 USDC, monto libre hacia arriba).
- **Artista:** expone obras (10 USDC), acepta muestras con su firma, cobra lo suyo.
- **Museo (sala):** abre su sala, aprueba artistas, invita visitantes, carga y retira su fondo, emite monedas en la puerta.
- **UMBRAL — administrador:** multifirma 2 de 3 (`GAEE…K5F7`, ya probada). Precios, muestras, moderación y cambios en dos pasos.
- **UMBRAL — tesoro:** cuenta que recibe la parte de UMBRAL.
- **UMBRAL — cuenta que paga comisiones:** la usa la función del servidor `patrocinar` (fee bump) y, con passkeys, el relayer.
- **Atacante externo:** cualquiera con una cuenta de Stellar y conocimientos técnicos.

## Por dónde circulan los datos (resumen del flujo)

1. Celular del visitante → web (React, Vercel) → simulación en la red (RPC de testnet).
2. La persona firma con su billetera (hoy) o con su passkey (semana 2-3).
3. La transacción firmada va a la función `patrocinar` de Supabase (UMBRAL paga la comisión) o directo a la red.
4. Contrato `umbral` cobra y reparte; contrato `sellos` emite la moneda.
5. Supabase guarda el texto, la foto y el audio de la huella (la red guarda solo su código SHA-256); `publicar` muestra la huella solo cuando ve el pago en la red.

**Límites de confianza:** entre el celular y el servidor; entre el servidor y la red; entre UMBRAL (admin) y artistas/museos (el contrato los protege de UMBRAL con el plazo de aviso y las reglas fijas).

## Amenazas, por letra

### S — Hacerse pasar por otro

| Amenaza | Qué la frena hoy | Qué falta |
|---|---|---|
| Firmar un cobro como si fuera el artista | `cobrar` pide la firma del artista (`require_auth`). | — |
| Un museo falso abre una sala con el nombre de uno real | Cualquiera puede abrir una sala, pero su id depende de la cuenta del museo y las muestras las abre solo el administrador. | La web debe mostrar solo salas conocidas (lista curada); documentarlo. |
| Robo de una de las 3 claves de la multifirma | Hace falta 2 de 3. | Guardar cada clave en un dispositivo distinto; procedimiento para rotar una firma. |
| Robo de la passkey (celular robado) | La passkey está protegida por el desbloqueo del celular. | Definir en la semana 2 cómo se recupera o se revoca una cuenta (ver `docs/passkeys-modelo.md`). |

### T — Cambiar datos

| Amenaza | Qué la frena hoy | Qué falta |
|---|---|---|
| Cambiar la parte del artista de obras ya expuestas | Parte fija por obra (`ParteObra`), no cambia. | Aclarar que en muestra rige el 35/35/30 (H-5). |
| Subir el precio entre que la persona ve y firma | `precio_max` y, en la huella de monto libre, el monto elegido. | — |
| Cambiar el código del contrato | Dos pasos con plazo; multifirma. En testnet plazo 0. | En mainnet 7 días; vigilancia que mire los dos contratos (H-2). |
| Cambiar el texto de una huella después de pagada | La red guarda el SHA-256 del texto; `publicar` lo compara. | Revisar `publicar` en la semana 2. |
| Recargar el fondo pisa la pausa del museo | — | **H-1**: arreglar en la semana 2. |

### R — Negar lo que se hizo

| Amenaza | Qué la frena hoy |
|---|---|
| "Yo no propuse ese cambio" | Cada propuesta y cada aplicación deja un evento público (`CambioPropuesto`, `CambioAplicado`) firmado por la multifirma. |
| "Yo no pagué esa huella" | Cada pago deja eventos (`HuellaDejada`, `MarcaDejada`, `SaldoAcreditado`, `FondoUsado`) y la transacción firmada. |

### I — Filtrar información

| Amenaza | Qué la frena hoy | Qué falta |
|---|---|---|
| Claves secretas en el repo | Revisión del 15/12: no hay claves en el repo; la web usa solo la clave pública de Supabase. | Mantener la regla; revisar los secretos de las funciones. |
| La cuenta del visitante queda pública en la red | Es inherente a la red: la cuenta (G… o C…) y sus huellas son públicas. | Decirlo en la política de privacidad (ya dice que la huella es pública). |
| La passkey revela datos biométricos | No: el dedo o la cara nunca salen del celular; la red solo ve una firma. | Explicarlo en la pantalla de registro. |

### D — Trabar el sistema

| Amenaza | Qué la frena hoy | Qué falta |
|---|---|---|
| Vaciar la cuenta que paga comisiones | `patrocinar` solo paga acciones de la lista, con tope de comisión, límites por IP, por cuenta y por día, y simula antes. | Repetirlo en el relayer de passkeys y sumar un freno general (ver `docs/passkeys-modelo.md`). |
| Datos que vencen en la red (TTL) | Cada acción renueva lo que toca; `renovar_*` lo puede llamar cualquiera. | Tarea programada que renueve lo importante. |
| Lista de monedas de una cuenta que crece sin límite | Lectura por páginas. | **H-9**: guardar también por posición. |
| Cadena de respuestas muy larga | Revisión hasta 64 niveles. | **H-4**. |
| Quitar USDC por error deja sin huellas | `quitar_moneda` no traba los cobros. | — |

### E — Conseguir permisos que no se tienen

| Amenaza | Qué la frena hoy | Qué falta |
|---|---|---|
| Volverse administrador | `proponer_admin` lo firma el admin actual y `aplicar_admin` el nuevo. | — |
| Usar el fondo de una sala sin invitación | Invitación de un solo uso que da el museo, tope del museo. | **H-3** (la invitación sirve para abrir obra). |
| Que el relayer de UMBRAL pague acciones de otros contratos | Lista cerrada de contratos y funciones en `revisar.ts`. | Igual en el relayer de passkeys. |
| Meter una obra en una muestra sin que el artista acepte | `aceptar_muestra` pide la firma del artista y la aprobación del museo. | — |

## Próximos pasos (semana 2)

1. Dibujar el diagrama de flujo de datos (celular → web → servidor → red → base).
2. Revisar `supabase/functions/patrocinar` y `publicar` con esta misma tabla.
3. Sumar el relayer de passkeys cuando exista.
4. Cerrar cada hallazgo con su commit y su prueba, y publicar el informe final en esta carpeta.
