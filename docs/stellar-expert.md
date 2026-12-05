# Verificalo en Stellar Expert

Esta guía te muestra, link por link, que todo lo que dice UMBRAL pasa de verdad en la red de pruebas de Stellar.

## El recorrido

```mermaid
flowchart LR
    P[Público con su celular] --> W[Web en React, en Vercel]
    W --> B[Billetera con Stellar Wallets Kit]
    B --> U["Contrato UMBRAL<br/>CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72<br/>dejar_huella: exponer una obra<br/>comentar: dejar huella<br/>apoyar · cobrar<br/>reparto en el mismo pago · saldo del artista"]
    S[La sala en la puerta] --> Q[Escanea el QR de la persona]
    Q --> M["Contrato de monedas<br/>CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB<br/>habilitar: un UMBRAL ABIERTO<br/>emitir: la moneda"]
    M --> C["Moneda 'Estuve ahí' en la cuenta de la persona"]
    M -. lee quién registró la sala .-> U
    W --> D[(Base de datos: textos y fotos)]
    D -. el código hash del contenido queda en la red .-> U
```

Los textos y las fotos viven en una base de datos. En la red queda el código (hash) de cada contenido, así nadie lo puede cambiar sin que se note.

## Qué mirar

| Qué se prueba | Dónde verlo | Qué vas a ver |
|---|---|---|
| El contrato UMBRAL existe y se usa | [Contrato UMBRAL](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72), pestaña History | Todas las obras, huellas y pagos, uno por uno |
| El contrato de monedas existe y se usa | [Contrato de monedas](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB), pestaña History | Cada UMBRAL ABIERTO habilitado y cada moneda emitida |
| Una huella pagada y repartida en el mismo pago | [tx c86ca354…](https://stellar.expert/explorer/testnet/tx/c86ca354db1c63b2bce7e77b50aadb1d32740ece669c59216bbf3ef097e8af57) | `comentar(...)` con 50 XLM de prueba (CDLZ…CYSC es el XLM nativo). En la misma transacción 17,5 van a UMBRAL (35%) y 32,5 quedan en el saldo de la artista (65%) |
| Se habilita un UMBRAL ABIERTO | [tx 2771629a…](https://stellar.expert/explorer/testnet/tx/2771629a365a0afa120431d5d1bc885609632a9b0044f0452d20d17391684403) | `habilitar(...)` firmado por UMBRAL: "Ejemplo pensado para el Archivo Histórico: cartas de puertas abiertas", tema `archivo` |
| La primera moneda 'Estuve ahí' | [tx d33618b0…](https://stellar.expert/explorer/testnet/tx/d33618b0f465f7a5030af7ac84d01293af80a6cf509de35ff8c38048748cb0ae) | `emitir(...)` firmado por el museo de la sala. La moneda Nº 1 llega a la cuenta de la persona |
| Un apoyo a una obra | [tx 7fb45eb5…](https://stellar.expert/explorer/testnet/tx/7fb45eb5cec53bd5020c10ed0af3794695e081744410772f4901d3f8403cfd1b) | `apoyar(..., CDLZ…CYSC, 20000000)` son 2 XLM. Del contrato `CBPXN2SA…V3TP`, con la misma función |
| El artista cobra cuando quiere | [tx eb193725…](https://stellar.expert/explorer/testnet/tx/eb193725dfba15fbd1c13abc77c6233a4ba9afd590d9f8bae96356dd2c3836ef) | `cobrar(GDNB…Z5WU, CDLZ…CYSC)`: la artista retira sus 32,5 XLM de prueba y su saldo queda en 0 |

Todas son de los contratos actuales, salvo el apoyo, que es de un contrato anterior con la misma función. La huella y el cobro se hicieron el 5/12/2026 con dos cuentas de demo, ya con el reparto de 65%.

Más comprobantes en [txs.md](txs.md).

## Por qué dice unverified

Stellar Expert puede mostrar "Source code: Unavailable" porque no compila el código por su cuenta. La comprobación está hecha y es pública. Desde el 05/12/2026 los dos contratos tienen instalado código compilado en forma verificable desde un release del repo ([contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) para las monedas y [contrato-6](https://github.com/jfacundoayala/umbral/releases/tag/contrato-6) para el contrato UMBRAL). Los dos dieron "Verified" byte a byte: [monedas, corrida 47490905747](https://github.com/jfacundoayala/umbral/actions/runs/47490905747) y [contrato UMBRAL, corrida 47490913028](https://github.com/jfacundoayala/umbral/actions/runs/47490913028). Cualquiera la puede repetir con el flujo [verificar-contrato](../.github/workflows/verificar-contrato.yml).

## Por qué el contrato es la pieza central

- El pago y el reparto pasan en la misma transacción: 35% artista, 35% museo y 30% UMBRAL en una exposición; 65% artista y 35% UMBRAL fuera de una. No hay un paso intermedio.
- Nadie retiene el dinero del artista. Queda a su nombre en el contrato y lo cobra cuando quiere.
- El administrador no puede tocar el saldo del artista. Solo el artista firma `cobrar`.
- La moneda 'Estuve ahí' solo la emite el museo de la sala, y solo a quien registró en la puerta.
- La moneda no se transfiere ni se vende. `transfer` siempre falla.
