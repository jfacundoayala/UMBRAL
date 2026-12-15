# Revisión de seguridad de los contratos — semana 1 (arranque)

**Estado:** borrador de trabajo, empezado el 15/12/2026. No es una auditoría externa: es la revisión línea por línea que hace el equipo, como pide el entregable 1 del Instaward. La semana 2 suma el análisis automático completo, el modelo de amenazas terminado y un arreglo (con su prueba) por cada hallazgo.

**Qué se revisó:** la rama `semana-1/contratos` en el commit `4b3df23` (PR #4, sin fusionar):

- `contrato/contracts/umbral/src/lib.rs` (1.973 líneas): el registro de huellas, los pagos y repartos, las salas, los fondos y los cambios en dos pasos.
- `contrato/contracts/sellos/src/lib.rs` (695 líneas): las monedas "Estuve ahí" (NFT intransferible, SEP-50).

**Qué NO se tocó:** el código de los contratos. Esta revisión solo anota hallazgos; los arreglos van en la semana 2, cada uno en su commit y con su prueba.

## Cómo se hizo

1. Lectura de cada función pública, preguntando: quién puede llamarla (qué firma pide), qué pasa si la llama otro, qué pasa con montos raros (0, negativo, enorme), qué pasa si se llama dos veces y qué datos guarda o renueva.
2. Lectura de las funciones internas que mueven plata (`cobrar_y_repartir`, `continuar`, `usar_patrocinio`, `sumar_saldo`) y de las que controlan los cambios (`proponer`, `tomar_propuesta`).
3. Pruebas: `cargo test` (117 del contrato principal y 21 del de monedas, todas pasan) y `cargo clippy --all-targets -- -W clippy::all` (8 avisos de estilo, ninguno de seguridad; ver abajo).
4. Para confirmar los hallazgos 1 y 3 se corrieron pruebas temporales en una copia local (no quedaron en el repo). Las pruebas sugeridas abajo son esas mismas, listas para sumarse en la semana 2.

## Lo que está bien (resumen)

- **Firmas:** cada acción que mueve plata pide la firma de quien paga (`require_auth`). Lo que junta un artista solo lo retira el artista (`cobrar`). El fondo de una sala solo lo retira su museo.
- **Montos:** los montos se controlan antes de cobrar (`monto <= 0` se rechaza; `comentar_con_monto` rechaza un monto menor al precio). Las cuentas usan `checked_mul`/`checked_add` y la compilación tiene `overflow-checks = true`.
- **Reparto:** `cobrar_y_repartir` redondea cada parte para abajo y manda el resto a UMBRAL; controla que lo que va al contrato nunca supere el monto. La prueba de propiedad `propiedad_en_muestra_el_reparto_cierra_para_cualquier_monto` lo cubre.
- **Precio que cambia:** `dejar_huella` y `comentar` reciben `precio_max`; `comentar_con_monto` cobra exactamente el monto que eligió la persona y falla si el precio sube por encima. Nadie paga más de lo que vio.
- **Identificadores:** el id de una huella y de una sala los calcula el contrato con la cuenta del autor o del museo, así nadie ocupa el de otro.
- **Cambios sensibles en dos pasos:** código, parte del artista, administrador y tesoro se proponen, esperan el plazo y vencen a los 14 días. Cambiar el administrador pide la firma del administrador nuevo.
- **Plazo 0 solo en la red de pruebas:** el constructor compara el identificador de la red con el de testnet; en cualquier otra red exige al menos 1 hora.
- **Monedas:** `transfer`, `transfer_from`, `approve` y `approve_for_all` siempre fallan: la moneda no se puede pasar a otro. El evento `mint` tiene la forma del SEP-50 (tema `"mint"` + cuenta, dato `token_id`), comparado con el texto oficial del SEP-50 (borrador v0.1.0).

## Hallazgos

Escala: **Alta** (se puede perder o trabar plata), **Media** (se puede usar mal algo importante o romper una promesa del sistema), **Baja** (un caso borde o algo confuso), **Informativo** (no es un error, pero conviene saberlo o documentarlo).

### H-1 · Media · Cuando el museo recarga su fondo, se pierde la pausa (o el tope que eligió)

- **Dónde:** `umbral/src/lib.rs`, `patrocinar`, líneas 939-941 (`if quien == museo { guardar_tope(..., max(huella, comentario)) }`).
- **Qué pasa:** el museo puede pausar su fondo con `fijar_tope_fondo(..., 0)` o elegir un tope distinto. Pero si después el mismo museo carga más plata con `patrocinar`, el tope se pisa con el precio vigente. Una sala en pausa vuelve a pagar huellas sin que el museo lo haya pedido, y un tope más alto que el museo había aceptado se baja solo.
- **Confirmado con:** pruebas temporales `recargar_el_fondo_quita_la_pausa` y `recargar_el_fondo_baja_un_tope_mas_alto` (pasan, o sea que el comportamiento existe).
- **Arreglo sugerido:** fijar el tope automático solo si la sala todavía no tiene tope (`!has(TopeFondo)`); si ya tiene, respetarlo. O sumar un parámetro `tope` a `patrocinar`.
- **Prueba de regresión sugerida:** museo pone tope 0, recarga el fondo, invita a una cuenta y la huella falla con `FondoInsuficiente`; `tope_fondo` sigue en 0.

### H-2 · Media (operativa) · Con plazo 0 en testnet, la vigilancia de propuestas ya no da tiempo para reaccionar, y no mira el contrato de monedas

- **Dónde:** `.github/workflows/vigilar-propuestas.yml` (cada 6 horas, solo el contrato principal) y el plazo 0 que admite el constructor en testnet.
- **Qué pasa:** con plazo 0, una propuesta se puede aplicar en la misma transacción en que se propone. El aviso del flujo llega cuando el cambio ya pudo aplicarse. Además, el contrato de monedas (`sellos`) tiene su propio administrador y sus propias propuestas (`propuesta_admin`, `propuesta_codigo`) que el flujo no lee.
- **Arreglo sugerido:** en testnet, tratar el flujo como registro y no como defensa (la defensa es la multifirma 2 de 3); sumar la lectura de `propuesta_admin` y `propuesta_codigo` del contrato de monedas; también vigilar los eventos `CambioAplicado`/`AdminCambiado`. En mainnet, con 7 días, el flujo vuelve a servir de alarma.
- **Prueba sugerida:** correr el flujo a mano después de proponer un cambio de prueba en cada contrato y ver que aparezcan los dos.

### H-3 · Baja · Una invitación del museo puede gastarse en abrir una obra y esos 10 USDC del fondo van enteros a UMBRAL

- **Dónde:** `dejar_huella`, líneas 1061-1083, con `cobrar_y_repartir(..., artista: None, museo: None)`.
- **Qué pasa:** la misma invitación sirve para una huella sobre una obra (5 USDC, se reparte con el artista y la sala) o para abrir una obra nueva en la sala (10 USDC, todo a UMBRAL). Como el tope automático es el precio más alto (10), un invitado puede usar el fondo del museo para abrir una obra. No es un robo (lo decide el museo al invitar y al fijar el tope) pero es probable que el museo no lo espere.
- **Confirmado con:** prueba temporal `invitado_usa_el_fondo_para_abrir_obra_y_todo_va_al_tesoro`.
- **Arreglo sugerido:** decidir la regla de negocio. Opciones: (a) tope automático = precio de la huella sobre obra (`comentario`); (b) una invitación distinta para artistas; (c) documentarlo en "Cuentas claras" y en la guía del museo.
- **Prueba sugerida:** con la regla elegida, un invitado que abre obra paga de su bolsillo (o falla) y el fondo no baja.

### H-4 · Baja · La revisión de "cadena retirada" mira como máximo 64 huellas hacia arriba

- **Dónde:** `exigir_activa`, líneas 1570-1593 (`PROFUNDIDAD_MAX = 64`).
- **Qué pasa:** si se modera o retira una huella intermedia que está a más de 64 pasos de la que se continúa, la cadena sigue aceptando pagos por debajo. La obra raíz sí se revisa siempre. Es un caso muy raro (conversaciones de más de 64 respuestas encadenadas).
- **Arreglo sugerido:** documentarlo como límite conocido, o rechazar continuaciones con más de 64 niveles (así nunca hay huellas sin revisar).
- **Prueba sugerida:** cadena de 66 huellas, moderar la segunda, intentar continuar la última.

### H-5 · Informativo · En una muestra, la parte del artista no es la "fija por obra"

- **Dónde:** `cobrar_y_repartir`, líneas 1934-1945.
- **Qué pasa:** la parte fija por obra (`parte_obra`) se usa fuera de una muestra y en los apoyos. Dentro de una muestra que el artista aceptó, el reparto es 30% UMBRAL, la parte de la sala y el resto al artista (nunca menos de 30%). Coincide con el plan (35/35/30), pero conviene decirlo así en la documentación para que nadie entienda que la parte fija por obra rige también en muestra.

### H-6 · Informativo · Lo que puede hacer el administrador (centralización)

- Cambiar precios en el momento (quien paga está cubierto por `precio_max` o por su monto elegido), quitar una moneda (corta pagos nuevos, no los cobros), moderar cualquier huella (corta pagos nuevos sobre ella, el saldo del artista queda), abrir muestras y **actualizar el código**. Una actualización de código puede cambiar cualquier regla, incluida la de los saldos guardados en el contrato. Por eso el plazo de aviso es la protección de los artistas: en mainnet 7 días para que retiren si no están de acuerdo. En testnet, con plazo 0, esa protección no existe (no hay plata real) y queda solo la multifirma.
- **Sugerencia:** decirlo así en el informe final y en "Cuentas claras".

### H-7 · Informativo · El museo controla todo el fondo de su sala, aunque lo haya cargado otro

- `retirar_fondo` deja al museo sacar cualquier monto, incluso lo que puso otra persona con `patrocinar`. Ya está dicho en "Cuentas claras" ("el fondo de una sala solo lo retira su museo"); conviene sumarlo a la guía para quien quiera patrocinar una sala.

### H-8 · Informativo · Un artista que aceptó una muestra futura ya puede exponer en la sala antes de que empiece

- `acuerdo_vigente` controla que la muestra no haya terminado (`ahora <= hasta`) pero no que haya empezado. Las huellas sobre esas obras se reparten fuera de muestra hasta la fecha de inicio (`museo_en_muestra` sí controla `desde`). Parece aceptable; anotarlo como decisión.

### H-9 · Baja · La lista de monedas de una cuenta crece sin límite en un solo dato

- **Dónde:** `sellos/src/lib.rs`, `emitir`, líneas 372-380 (`Clave::DeCuenta` es un `Vec<u32>`).
- **Qué pasa:** cada moneda nueva de una persona reescribe la lista entera. Con muchísimas monedas (cientos o miles) la emisión se encarece y podría llegar al tamaño máximo de un dato. La lectura ya está por páginas (`sellos_de_pagina`), pero el guardado no.
- **Arreglo sugerido:** guardar un contador por cuenta y una entrada por posición (`DeCuentaN(cuenta, i)`), igual que `EncuentroN`.
- **Prueba sugerida:** emitir N monedas a la misma cuenta y medir el costo en la simulación.

### H-10 · Informativo · El contrato de monedas toma el plazo de aviso del contrato principal

- `proponer_admin` y `proponer_actualizacion` de `sellos` leen `plazo_aviso()` del contrato principal. Con plazo 0 en testnet, el de monedas también queda sin espera. Además, el contrato de monedas tiene **su propio administrador**: pasar el administrador a la multifirma implica hacerlo en los dos contratos.

### H-11 · Informativo · Avisos de clippy (estilo, sin efecto en seguridad)

- `umbral/src/lib.rs:489` y `:586`: rango escrito a mano (`manual_range_contains`).
- `umbral/src/lib.rs:944` y `:1199`: préstamo innecesario (`needless_borrows_for_generic_args`).
- `sellos/src/lib.rs:224` y `:269`: `len() == 0` en vez de `is_empty()`.
- `sellos/src/lib.rs:489`: `update_current_contract_wasm` está marcado como viejo en soroban-sdk 30; usar `update_current_contract` como el contrato principal.
- `umbral/src/test.rs:3430`: import sin usar.

## Pendiente para la semana 2

- Análisis automático completo (clippy en modo estricto y, si se puede, una herramienta específica de Soroban) y revisar cada aviso.
- Terminar el modelo de amenazas (ver [modelo-de-amenazas.md](modelo-de-amenazas.md)) con el diagrama de flujo de datos.
- Un commit y una prueba por cada hallazgo que se decida arreglar (H-1, H-2, H-3, H-4, H-9 como mínimo).
- Revisar las funciones del servidor que tocan plata o firmas (`supabase/functions/patrocinar`, `publicar`) y el relayer de passkeys cuando exista.

## Datos de la red leídos durante la revisión (solo lectura, 15/12/2026)

- El contrato publicado `CDYPDVAV…HK72` tiene precios en USDC de 10 (exponer) y 5 (huella sobre obra), plazo de aviso 86.400 segundos (24 horas) y administrador `GBLY…PH6B` (una sola firma).
- **Tiene pendiente la propuesta de código de contrato-8** (`9053e1f4…ddc2`): aplicable desde el 07/12/2026 y vence el **21/12/2026 a las 04:39 (hora de Argentina)**. La función `tope_fondo` no existe en el contrato publicado, lo que confirma que **contrato-8 nunca se aplicó** y que en testnet corre contrato-7. El aviso del 7/12 en "Cuentas claras" y `docs/contrato.md` lo presentan como vigente: hay que corregirlo o aplicarlo antes de que venza (o dejarlo vencer, si se reemplaza todo por contrato-9).
