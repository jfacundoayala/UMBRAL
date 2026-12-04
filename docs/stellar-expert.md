# Verificalo en Stellar Expert

Esta guía te muestra, link por link, que todo lo que dice UMBRAL pasa de verdad en la red de pruebas de Stellar.

## El recorrido

```mermaid
flowchart LR
    P[Público con su celular] --> W[Web en React, en Vercel]
    W --> B[Billetera con Stellar Wallets Kit]
    B --> U["Contrato UMBRAL<br/>CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72<br/>dejar_huella: exponer una obra<br/>comentar: dejar huella<br/>apoyar · cobrar<br/>reparto 80/20 · saldo del artista"]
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
| Una huella pagada, con el 80% al artista en el mismo pago | [tx 63e11a66…](https://stellar.expert/explorer/testnet/tx/63e11a6634b0a6f2f8900169181bf7c24c1578d228ac08a74bffff69145294f8) | `comentar(...)` con 20 XLM de prueba. CDLZ…CYSC es el XLM nativo. En la misma transacción el 20% va a UMBRAL y el 80% queda en el saldo del artista |
| Se habilita un UMBRAL ABIERTO | [tx 201f0c00…](https://stellar.expert/explorer/testnet/tx/201f0c004a28f055b1eae54c92acc1ffb6f855cfe82d49fa89345c462a018e08) | `habilitar(d6d426a5…, "Ejemplo: esculturas a cielo abierto", escultura)` firmado por UMBRAL |
| La primera moneda 'Estuve ahí' | [tx ea9bb875…](https://stellar.expert/explorer/testnet/tx/ea9bb875bafa255d3d6758c88e79080e9414d7a23c3f1e02d938a2c64e30960e) | `emitir(d6d426a5…, GA3Q…44QC)` firmado por el museo de la sala. La moneda llega a la cuenta de la persona |
| Un apoyo a una obra | [tx 7fb45eb5…](https://stellar.expert/explorer/testnet/tx/7fb45eb5cec53bd5020c10ed0af3794695e081744410772f4901d3f8403cfd1b) | `apoyar(..., CDLZ…CYSC, 20000000)` son 2 XLM. Está en el contrato anterior de UMBRAL, `CBPXN2SA…V3TP`, con las mismas funciones |
| El artista cobra cuando quiere | [tx 6c09fa05…](https://stellar.expert/explorer/testnet/tx/6c09fa0516a570510a35f1c941924d55e2d4edeaba6723d8a193237165575a33) | `cobrar(GAUU…IMMB, CDLZ…CYSC)`: la artista retira su saldo de 10,5 XLM y queda en 0. Es del contrato anterior, `CBPXN2SA…V3TP` |

La huella pagada es del sistema actual. Las otras cuatro transacciones son del contrato anterior (`CBE4RP5R…J4ZM`), que se reemplazó el 3/12/2026 al pasar el precio de la huella a 2 USD. Siguen en la red y se pueden abrir igual.

Más comprobantes en [txs.md](txs.md).

## Por qué dice unverified

Stellar Expert muestra "Source code: Unavailable" porque no verifica el código por su cuenta. La versión anterior del contrato se verificó idéntica al repo en esta corrida pública: [Verificar contrato, corrida 46139902038](https://github.com/jfacundoayala/umbral/actions/runs/46139902038). El contrato de monedas recibe el 04/12 la versión recompilada con su código fuente publicado ([release contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5)). El contrato principal recibe el 05/12 la del [release contrato-6](https://github.com/jfacundoayala/umbral/releases/tag/contrato-6), que además reparte los aportes como una huella fuera de una exposición. En los dos casos se corre la misma verificación al instalarla. Cualquiera la puede repetir con el flujo [verificar-contrato](../.github/workflows/verificar-contrato.yml).

## Por qué el contrato es la pieza central

- El pago y el reparto 80/20 pasan en la misma transacción. No hay un paso intermedio.
- Nadie retiene el dinero del artista. Queda a su nombre en el contrato y lo cobra cuando quiere.
- El administrador no puede tocar el saldo del artista. Solo el artista firma `cobrar`.
- La moneda 'Estuve ahí' solo la emite el museo de la sala, y solo a quien registró en la puerta.
- La moneda no se transfiere ni se vende. `transfer` siempre falla.
