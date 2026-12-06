# Arquitectura de UMBRAL

## Las piezas

| Pieza | Dónde está | Qué hace | Estado |
|---|---|---|---|
| Contrato principal | `contrato/contracts/umbral/` | Cobra, reparte y registra cada huella. Registra las salas de cada museo y a quien llegó a sus encuentros | Hecho, desplegado en la red de pruebas |
| Contrato de los NFT "Estuve ahí" | `contrato/contracts/sellos/` | Emite la moneda de cada encuentro presencial, una por persona. No se vende ni se transfiere | Hecho, desplegado en la red de pruebas. Entre los dos, 124 pruebas |
| App | `app/` | Las pantallas reales: portada, Obras, Exposiciones, la ficha de cada obra, exponer, dejar y continuar huellas, apoyar, Mi colección, cobrar y la pantalla del encuentro | Hecha, 170 pruebas y 27 recorridos en el navegador, publicada |
| Base de datos | `supabase/esquema.sql` | Guarda textos, fotos, audios y favoritos. A la red solo va un código | Hecha y probada |
| Servidor | `supabase/functions/` | `publicar` comprueba el pago en la red; `retirar` refleja un retiro hecho en la red; `favoritos` comprueba la firma; `limpiar` borra borradores sin pagar y solo la puede pedir la propia base | Hecho y probado |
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
.github/workflows/ Pruebas automáticas de la app y el contrato.
```

## Qué pasa cuando alguien continúa una huella

1. La persona entra: elige su billetera en la ventana de Stellar Wallets Kit.
2. Escribe su huella. La app arma un documento (texto, nombre, fecha y un texto al azar) y calcula su código.
3. La app guarda el documento como borrador invisible. Si el texto tiene una palabra bloqueada, se frena acá, antes de cobrar.
4. La app le pide al contrato que simule la acción, y muestra cuánto cuesta.
5. La persona firma con su billetera.
6. El contrato cobra 5 USDC, anota la parte del artista, manda el resto a UMBRAL y registra la huella.
7. La app manda el comprobante a la función `publicar`, que lee la huella en el contrato, confirma que el comprobante es suyo y que el contenido da el mismo código, y recién ahí la publica.
8. El hilo de huellas de la obra se vuelve a dibujar con la huella nueva.

## Qué pasa en un encuentro presencial

1. El museo abre su sala en el contrato principal (`abrir_sala`).
2. UMBRAL habilita el encuentro de esa sala en el contrato de los NFT (`habilitar`), con su nombre y el tema de la moneda.
3. En el encuentro, quien llega muestra en su celular el QR con su cuenta.
4. El museo lo escanea desde la pantalla del encuentro y firma dos cosas: el registro de esa persona (`invitar`) y su moneda (`emitir`).
5. El contrato de los NFT comprueba en el contrato principal que la sala registró a esa persona, y que no tiene ya una moneda de ese encuentro.
6. La moneda aparece en Mi colección y su nombre queda junto a las obras de la exposición.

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
| SDK de JavaScript de Stellar | Armar, simular y mandar cada pedido |
| Stellar CLI | Compilar, generar los clientes y desplegar |
| Stellar Expert | El comprobante público de cada acción |
