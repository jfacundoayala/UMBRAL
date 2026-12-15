# Arquitectura de UMBRAL

## Las piezas

| Pieza | Dónde está | Qué hace | Estado |
|---|---|---|---|
| Contrato principal | `contrato/contracts/umbral/` | Cobra, reparte y registra cada huella. Registra las salas de cada museo y a quien llegó a sus encuentros | Hecho, desplegado en la red de pruebas |
| Contrato de los NFT "Estuve ahí" | `contrato/contracts/sellos/` | Emite la moneda de cada encuentro presencial, una por persona. No se vende ni se transfiere | Hecho, desplegado en la red de pruebas. Entre los dos, 124 pruebas |
| App | `app/` | Las pantallas reales: portada, Obras, Exposiciones, la ficha de cada obra, exponer, dejar y continuar huellas, apoyar, Mi colección, cobrar y la pantalla del encuentro | Hecha, 170 pruebas y 27 recorridos en el navegador, publicada |
| Base de datos | `supabase/esquema.sql` | Guarda textos, fotos, audios y favoritos. A la red solo va un código | Hecha y probada |
| Servidor | `supabase/functions/` | `publicar` comprueba el pago en la red; `retirar` refleja un retiro hecho en la red; `patrocinar` paga la comisión de la red con una cuenta de UMBRAL (transacción patrocinada); `favoritos` comprueba la firma; `limpiar` borra borradores sin pagar y solo la puede pedir la propia base | Hecho y probado |
| Documentos | `README.md`, `docs/` | Presentación, especificación, evidencia, cuidado | Al día |

## Quién usa cada parte

- **El museo, la Bienal o la galería es el anfitrión.** Abre su sala, arma la exposición y hace el encuentro presencial y abierto. En el encuentro registra a quien llegó y le da la moneda.
- **Artistas y público usan la interfaz.** El artista expone su obra y cobra su parte de cada huella: 35% en la exposición de un museo y 65% fuera de una. El público mira gratis, deja su huella, va al encuentro y guarda sus monedas en Mi colección.
- **UMBRAL** habilita cada encuentro en el contrato de los NFT, así nadie emite monedas por su cuenta.

## Carpetas

```
README.md          Presentación del proyecto.
contrato/          Contratos en Rust (Soroban) y sus pruebas.
  contracts/umbral/  El contrato principal: huellas, repartos, salas, registros y fondos.
  contracts/sellos/  El contrato de los NFT "Estuve ahí".
app/               App en React + Vite + TypeScript.
  src/config.ts      Red, contratos y moneda. Nada secreto.
  src/billetera.ts   Ingreso con Stellar Wallets Kit.
  src/umbral.ts      Acciones: dejar, continuar, apoyar, cobrar, saldo, registrar en el encuentro y emitir la moneda.
  src/contrato/      Clientes generados desde los contratos. No se editan a mano.
supabase/          Esquema de la base y funciones del servidor.
docs/              Especificación, transacciones, cuidado de las personas, arquitectura e identidad.
  proyecto.md        El proyecto completo: qué es, cómo funciona, arquitectura y hoja de ruta.
.github/workflows/ Flujos automáticos:
  ci.yml                  Lint, pruebas y build de la app, y pruebas de los contratos, en cada cambio.
  verificar-contrato.yml  Compila el código publicado y lo compara byte a byte con el de la red (SEP-58).
  imagen-compilacion.yml  La imagen fija con la que se compilan los contratos.
  vigilar-propuestas.yml  Cada 6 horas lee las propuestas pendientes del contrato principal y avisa si hay una sin anunciar.
```

## Qué pasa cuando alguien continúa una huella

1. La persona entra: elige su billetera en la ventana de Stellar Wallets Kit.
2. Escribe su huella. La app arma un documento (texto, nombre, fecha y un texto al azar) y calcula su código.
3. La app guarda el documento como borrador invisible. Si el texto tiene una palabra bloqueada, se frena acá, antes de cobrar.
4. La app le pide al contrato que simule la acción, y muestra cuánto cuesta.
5. La persona firma con su billetera.
6. La app manda la acción firmada a la función `patrocinar`, que la envuelve en una transacción patrocinada: la comisión de la red la paga una cuenta de UMBRAL. Si la función no responde, la persona la manda igual y paga ella la comisión.
7. El contrato cobra 5 USDC y los reparte en ese mismo pago: en la exposición de un museo, 35% para el artista, 35% para el museo y 30% para UMBRAL; fuera de una exposición, 65% para el artista y 35% para UMBRAL. Registra la huella.
8. La app manda el comprobante a la función `publicar`, que lee la huella en el contrato, confirma que el comprobante es suyo y que el contenido da el mismo código, y recién ahí la publica.
9. El hilo de huellas de la obra se vuelve a dibujar con la huella nueva.

## Qué pasa en un encuentro presencial

1. El museo abre su sala en el contrato principal (`abrir_sala`).
2. UMBRAL habilita el encuentro de esa sala en el contrato de los NFT (`habilitar`), con su nombre y el tema de la moneda.
3. En el encuentro, quien llega muestra en su celular el QR con su cuenta.
4. El museo lo escanea desde la pantalla del encuentro y firma dos cosas: el registro de esa persona (`registrar_llegada`) y su moneda (`emitir`).
5. El contrato de los NFT comprueba en el contrato principal que la sala registró a esa persona, y que no tiene ya una moneda de ese encuentro.
6. La moneda aparece en Mi colección y su nombre queda junto a las obras de la exposición.

## Qué va a la red y qué a la base

| Dónde | Qué guarda | Quién puede cambiarlo |
|---|---|---|
| Contratos en Stellar | Los pagos, el reparto, el saldo de cada artista y cada museo, las monedas "Estuve ahí" y el código (hash) de cada huella | Solo las reglas del contrato. Cada uno retira su saldo con su firma; ninguna función deja que el administrador lo mueva |
| Base de datos (Supabase) | Textos, fotos, audios, borradores y favoritos | Solo las funciones del servidor. El navegador lee, pero no puede publicar sin pago, ni cambiar ni borrar |
| Navegador | Nada que haya que cuidar | La clave de cada persona queda en su billetera |

Una huella se muestra solo si su pago está en la red y su contenido da el mismo código que quedó registrado. Si la base se cayera, los pagos, los saldos y las monedas siguen en la red.

## Cómo paga UMBRAL la comisión de la red

La función `patrocinar` recibe la acción ya firmada por la persona y decide si la paga:

- Solo acepta acciones de los dos contratos de UMBRAL y de una lista corta: dejar una huella, comentar, apoyar, cobrar, retirar, registrar a quien llegó y entregar la moneda. Las acciones de administración no entran.
- La simula antes de pagar: si la red la va a rechazar, no gasta y le devuelve el motivo a la persona.
- Comprueba que la firma sea de la cuenta que dice firmar.
- Compara lo que la acción declara usar de la red con lo que dio la simulación: si le faltan datos o trae recursos inflados, no la paga. Así no gasta en acciones armadas para fallar.
- Tiene un tope de comisión por acción (2 XLM en la red de pruebas), límites por minuto (20 pedidos por dirección de internet, 8 por cuenta y 120 en total) y topes por día (60 acciones por cuenta y 3.000 en total), que fijan lo máximo que puede gastar en un día.
- Si la base que lleva esos límites no contesta, no paga: la persona puede mandar la acción por su cuenta.
- La clave de la cuenta que paga vive solo en el servidor. `GET /functions/v1/patrocinar` dice qué cuenta es y cuánto saldo le queda.

## Cambios con aviso

Los cambios sensibles (código, parte del artista, cuenta de UMBRAL y administrador) se proponen en la red y recién se aplican después del plazo de aviso: 7 días en la red principal. En la red de pruebas, los contratos nuevos (contrato-9) se despliegan sin espera, para probar los cambios en el momento; el contrato que hoy corre en testnet sigue con 24 horas hasta que se reemplace. El flujo `vigilar-propuestas` avisa si aparece una propuesta sin anunciar (en la red de pruebas sin espera, el aviso llega cuando el cambio ya se pudo aplicar: ahí lo que protege es la multifirma).

## Reglas de diseño

- Las pantallas no saben de billeteras ni de contratos: solo llaman a las funciones de `umbral.ts`.
- Cualquier forma de ingreso sirve si da una cuenta y una función para firmar.
- El cliente del contrato se genera desde el contrato compilado. Si cambia el contrato, se vuelve a generar.
- Ningún secreto vive en la app ni en el repositorio.

## Qué usamos de Stellar

| Componente | Para qué |
|---|---|
| Soroban (soroban-sdk 30) | Los dos contratos |
| Contrato de activo de Stellar (USDC, XLM) | Los pagos |
| Stellar Wallets Kit | El ingreso y la firma |
| Transacciones patrocinadas (fee bump) | UMBRAL paga la comisión de la red |
| Código verificable (SEP-58) | Comprobar que el código en la red es el del repositorio |
| SDK de JavaScript de Stellar | Armar, simular y mandar cada pedido |
| Stellar CLI | Compilar, generar los clientes y desplegar |
| Stellar Expert | El comprobante público de cada acción |
