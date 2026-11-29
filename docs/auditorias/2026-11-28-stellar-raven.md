# Auditoría con Stellar Raven (28/11/2026)

Revisamos los dos contratos de UMBRAL contra la guía de seguridad para contratos de Stellar que ofrece [Stellar Raven](https://raven.stellar.org), en su skill `stellar-dev/smart-contracts` (archivo `security.md` y la lista "Before mainnet"). Es una revisión de código, no cambió nada en los contratos.

**Contratos revisados**
- Principal, [`CBE4RP5R…JX4ZM`](https://stellar.expert/explorer/testnet/contract/CBE4RP5RRN7HKZLQKYZKNZFVCGDOFB74JPWGGWSIAUNNLR3R3IUXJ4ZM): `contrato/contracts/umbral/src/lib.rs`
- Monedas "Estuve ahí", [`CCBMAJDX…I3H4`](https://stellar.expert/explorer/testnet/contract/CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4): `contrato/contracts/sellos/src/lib.rs`

## Resultado por punto de la guía

| # | Punto de la guía de Raven | Qué encontramos | Estado |
|---|---|---|---|
| 1 | Falta de autorización | Cada función que cambia estado pide la firma de quien corresponde, leída del almacenamiento y no de un parámetro libre. Admin en `fijar_precios`, `quitar_moneda`, `moderar`, `abrir_muestra` y en todas las propuestas. Museo de la sala en `invitar`, `retirar_fondo` y `emitir`. Quien paga en `dejar_huella`, `comentar`, `apoyar` y `patrocinar`. El artista en `aceptar_muestra`, `salir_de_muestra`, `cobrar` y `retirar` | Bien |
| 2 | Firma reutilizada por un contrato intermedio | Quien paga firma en la misma función que mueve sus fondos | Bien |
| 3 | Reinicialización | Los dos contratos usan `__constructor`, que no se puede volver a correr | Bien |
| 4 | Llamadas a contratos arbitrarios | Solo se aceptan monedas con precios fijados por el administrador (`precios` falla si la moneda no está habilitada). La moneda "Estuve ahí" solo consulta al contrato principal guardado en su constructor | Bien |
| 5 | Desbordes | `overflow-checks = true` en el perfil de release y sumas con `checked_add` en plazos y montos | Bien |
| 6 | Claves de almacenamiento que chocan | Claves tipadas con `enum Clave` en los dos contratos | Bien |
| 7 | Carreras entre chequeo y acción | Cada pago chequea y reparte en la misma invocación. El fondo de la sala se descuenta antes de usarse | Bien |
| 8 | Vencimiento de datos (TTL) | 16 extensiones de vida en el contrato principal y funciones públicas `renovar_*` para huellas, saldos, fondos, salas y acuerdos. Ningún permiso depende de que un dato venza | Bien |
| 9 | Confiar en otro contrato | Las monedas solo confían en el contrato principal fijo para saber de quién es la sala y si la persona fue registrada | Bien |
| 10 | Agotar recursos | No hay bucles sobre listas que controle un usuario. El único bucle del principal recorre 3 tipos de propuesta y el de las monedas arma un número de 10 cifras como máximo | Bien |
| 11 | Cuentas propias (`__check_auth`) | No aplica, no hay cuentas propias | No aplica |
| 12 | Bytes mal formados | Los identificadores llegan como `BytesN<32>`. La dirección de cada moneda mide 39 bytes más 10 cifras y entra en el búfer de 64 | Bien |

## Lo que la guía pide antes de pasar a dinero real

- Pasar la llave de administrador a varias firmas. Hoy los cambios de código, de reparto y de administrador ya esperan un plazo de aviso público antes de aplicarse.
- Publicar el WASM con build verificado, para que el hash en la red apunte a un commit revisable.
- Sumar una auditoría externa.

## Pruebas que respaldan la revisión

- 100 pruebas del contrato principal (`contrato/contracts/umbral/src/test.rs`).
- 10 pruebas del contrato de monedas (`contrato/contracts/sellos/src/test.rs`), contra el contrato principal real: solo encuentros habilitados, solo emite el museo, solo a quien la sala registró, una por persona y por encuentro, y no se transfiere.

Ver también la [revisión manual del contrato](2026-11-28-contrato.md) y la [revisión de la web](2026-11-28-web.md).
