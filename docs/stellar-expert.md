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
| Una huella dentro de una exposición, al 35/35/30 | [tx a890895a…](https://stellar.expert/explorer/testnet/tx/a890895a31404dbdbafe3e9efcd2e178347096e165a73ab0d599c1378a15d833) | `comentar(...)` con 50 XLM sobre una obra expuesta en la sala de un museo: 17,5 al museo, 17,5 a la artista y 15 a UMBRAL. Antes, la sala se abrió ([tx 6845273a…](https://stellar.expert/explorer/testnet/tx/6845273a101dd3a0e9811524f3e2424c2db34bdb68e9ce13ce2cc24efcd23c7c)), UMBRAL abrió la exposición ([tx 614f8a19…](https://stellar.expert/explorer/testnet/tx/614f8a199bb47befc397686356c474fb605f82ae4a83a5cee5e414679c772307)) y la artista la aceptó ([tx 0b4cc284…](https://stellar.expert/explorer/testnet/tx/0b4cc2849c8f56b41b00ed7bded6c481b51cebb7c2bc54cfe8c1a831056f217a)) |
| El museo cobra su parte | [tx 7d27a29e…](https://stellar.expert/explorer/testnet/tx/7d27a29e1f8135cc611f15b906b6f9d5dec28e0389b357c008bc7ae1f6dad769) | `cobrar(...)` firmado por el museo: retira sus 17,5 XLM |
| Se habilita un UMBRAL ABIERTO | [tx 2771629a…](https://stellar.expert/explorer/testnet/tx/2771629a365a0afa120431d5d1bc885609632a9b0044f0452d20d17391684403) | `habilitar(...)` firmado por UMBRAL: "Ejemplo pensado para el Archivo Histórico: cartas de puertas abiertas", tema `archivo` |
| La primera moneda 'Estuve ahí' | [tx d33618b0…](https://stellar.expert/explorer/testnet/tx/d33618b0f465f7a5030af7ac84d01293af80a6cf509de35ff8c38048748cb0ae) | `emitir(...)` firmado por el museo de la sala. La moneda Nº 1 llega a la cuenta de la persona |
| Un apoyo a una obra | [tx 7fb45eb5…](https://stellar.expert/explorer/testnet/tx/7fb45eb5cec53bd5020c10ed0af3794695e081744410772f4901d3f8403cfd1b) | `apoyar(..., CDLZ…CYSC, 20000000)` son 2 XLM. Del contrato `CBPXN2SA…V3TP`, con la misma función |
| El artista cobra cuando quiere | [tx eb193725…](https://stellar.expert/explorer/testnet/tx/eb193725dfba15fbd1c13abc77c6233a4ba9afd590d9f8bae96356dd2c3836ef) | `cobrar(GDNB…Z5WU, CDLZ…CYSC)`: la artista retira sus 32,5 XLM de prueba y su saldo queda en 0 |

Todas son de los contratos actuales, salvo el apoyo, que es de un contrato anterior con la misma función. Las huellas y los cobros se hicieron el 5/12/2026 con cuentas de demo: una fuera de una exposición (65/35) y otra dentro de la exposición de un museo (35/35/30).

Más comprobantes en [txs.md](txs.md).

## Por qué dice unverified

Stellar Expert puede mostrar "Source code: Unavailable" porque no compila el código por su cuenta. La comprobación está hecha y es pública. Los dos contratos tienen instalado código compilado en forma verificable desde un release del repo ([contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) para las monedas, desde el 05/12/2026, y [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7) para el contrato UMBRAL, desde el 06/12/2026). Los dos dieron "Verified" byte a byte: [monedas, corrida 47490905747](https://github.com/jfacundoayala/umbral/actions/runs/47490905747) y [contrato UMBRAL, corrida 47659931068](https://github.com/jfacundoayala/umbral/actions/runs/47659931068). Cualquiera la puede repetir con el flujo [verificar-contrato](../.github/workflows/verificar-contrato.yml).

## Por qué el contrato es la pieza central

- El pago y el reparto pasan en la misma transacción: 35% artista, 35% museo y 30% UMBRAL en una exposición; 65% artista y 35% UMBRAL fuera de una. No hay un paso intermedio.
- Nadie retiene el dinero del artista. Queda a su nombre en el contrato y lo cobra cuando quiere.
- Ninguna función deja que el administrador mueva el saldo del artista: solo el artista firma `cobrar`. Un cambio de código se anuncia en la red antes de aplicarse: con 7 días de aviso en la red principal. En la red de pruebas, los contratos nuevos (contrato-9) no tienen espera, para probar los cambios en el momento; el que hoy corre en testnet tiene 24 horas.
- La moneda 'Estuve ahí' solo la emite el museo de la sala, y solo a quien registró en la puerta.
- La moneda no se transfiere ni se vende. `transfer` siempre falla.
