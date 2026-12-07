<p align="center">
  <img src="app/public/og-umbral-2026.png" alt="UMBRAL. Más allá de lo tangible" width="720" />
</p>

<p align="center">
  <a href="https://umbralmuseo.vercel.app"><img alt="Demo en vivo" src="https://img.shields.io/badge/demo-en%20vivo-3B3D28?style=for-the-badge" /></a>
  <a href="https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72"><img alt="Contrato en la red de pruebas de Stellar" src="https://img.shields.io/badge/Stellar-testnet-D6CDB7?style=for-the-badge&labelColor=3B3D28" /></a>
  <a href="#contratos-en-testnet"><img alt="Dos contratos en Soroban" src="https://img.shields.io/badge/Soroban-2%20contratos-3B3D28?style=for-the-badge" /></a>
  <a href="#calidad-y-seguridad"><img alt="Pruebas" src="https://img.shields.io/badge/pruebas-174%20app%20%C2%B7%20128%20contratos%20%C2%B7%2027%20recorridos-6E6A55?style=for-the-badge" /></a>
</p>

# UMBRAL — el museo que le paga a sus artistas

> Ve al museo y deja tu huella en el arte. Cada persona que se emociona frente a una obra deja unas palabras y 5 dólares, y en el mismo pago el artista, el museo y UMBRAL cobran su parte en Stellar. Sin esperas, sin que nadie retenga el dinero y con comprobante público.

**El problema.** Al 58% de los artistas visuales de Argentina no le alcanza lo que gana con su arte ([AVAA](https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021)). Muchos museos públicos abren gratis y dependen del presupuesto del Estado; en la pandemia, el 82,6% de los museos del mundo esperaba recortar programas y el 12,8% temía cerrar ([ICOM, 2020](https://icom.museum/en/?p=38553)). Y el público mira, se emociona y se va sin forma de devolverle algo a quien hizo la obra.

**El caso de ejemplo.** Resistencia, Chaco, es la Capital Nacional de las Esculturas ([Ley 26.157](https://servicios.infoleg.gob.ar/infolegInternet/anexos/120000-124999/121593/norma.htm)): más de 600 esculturas en la calle, y cada escultor del concurso cobra sus honorarios una sola vez ([Bienal del Chaco](https://bienaldelchaco.org/2026/en-el-dia-del-escultor-chaqueno-presentaron-museo-a-cielo-abierto-la-nueva-plataforma-digital-del-patrimonio-escultorico-de-resistencia/)). Su Bienal reunió a [más de 1,6 millones de personas en 2026](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). **Si el 1% dejara una huella, serían 80.000 dólares en USDC sobre Stellar: 28.000 para los escultores, 28.000 para la Bienal y 24.000 para sostener UMBRAL, repartidos solos y en el momento.** Con el 0,1%, 8.000 dólares.

**La Bienal en números** ([detalle y fuentes](docs/bienal-en-numeros.md)):

| | |
|---|---|
| Público 2026 | Más de 1,6 millones de personas, y 53,7 millones de impactos digitales en 147 países |
| Escultores | 393 postulaciones válidas (439 inscriptas) de 70 países; 10 seleccionados de 10 países |
| Economía (2024) | 7.000 millones de pesos de gasto directo, 100% de hoteles ocupados y 27,5% más de facturación en los rubros ligados al evento |
| Hoteles 2026 | 90% de ocupación en Resistencia, con estadías de 5 a 7 noches |
| Lo que cobra un escultor | 6.000 dólares de honorarios, una sola vez. Con UMBRAL, al 1% del público, serían 2.800 dólares más para cada uno |

![La portada de UMBRAL: una institución abre su exposición, la gente entra gratis con la moneda "Estuve ahí" y cada huella le paga al artista](docs/capturas/portada-2026-12.jpg)

**Hackathon Sin Coordenada · FLAT 2026 (BAF × Stellar)** · Eje I · Arte, cruzado con memoria y territorio · Hecho en Resistencia, Chaco, Argentina

## Links

| | |
|---|---|
| **Demo en vivo** | **[umbralmuseo.vercel.app](https://umbralmuseo.vercel.app)**: portada para instituciones → [exposiciones UMBRAL ABIERTO](https://umbralmuseo.vercel.app/umbral-abierto) → ficha de cada obra con su huella → [Cuentas claras](https://umbralmuseo.vercel.app/cuentas), con el reparto leído en vivo del contrato. Se mira gratis y sin cuenta |
| Contratos | **UMBRAL** [`CDYPDVAV…HK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72) y **monedas "Estuve ahí"** [`CBHTT5RS…ZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB), en Soroban, testnet. Código verificable (SEP-58): corridas públicas para el [contrato UMBRAL](https://github.com/jfacundoayala/umbral/actions/runs/47659931068) y las [monedas](https://github.com/jfacundoayala/umbral/actions/runs/47490905747), las dos "Verified" en GitHub, y releases [contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) y [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7) |
| Demo en la red | **Una exposición completa con el reparto 35/35/30:** [el museo abre su sala](https://stellar.expert/explorer/testnet/tx/6845273a101dd3a0e9811524f3e2424c2db34bdb68e9ce13ce2cc24efcd23c7c) → [UMBRAL abre la exposición con 35% para la sala](https://stellar.expert/explorer/testnet/tx/614f8a199bb47befc397686356c474fb605f82ae4a83a5cee5e414679c772307) → [el artista acepta con su firma](https://stellar.expert/explorer/testnet/tx/0b4cc2849c8f56b41b00ed7bded6c481b51cebb7c2bc54cfe8c1a831056f217a) → [expone su obra](https://stellar.expert/explorer/testnet/tx/bc100a34b0cf07d2511d9447fd8c6c47b0b4b040e1e7f99b00e6ff235e4b7706) → [una huella repartida en el mismo pago: 35% al museo, 35% al artista y 30% a UMBRAL](https://stellar.expert/explorer/testnet/tx/a890895a31404dbdbafe3e9efcd2e178347096e165a73ab0d599c1378a15d833) → [el museo cobra](https://stellar.expert/explorer/testnet/tx/7d27a29e1f8135cc611f15b906b6f9d5dec28e0389b357c008bc7ae1f6dad769) y [el artista cobra](https://stellar.expert/explorer/testnet/tx/faad68eba5ce00cae9db74b1da5feee958a45945a7f7840cdb34e2323b6a6429). **La moneda "Estuve ahí":** [se habilita el encuentro](https://stellar.expert/explorer/testnet/tx/2771629a365a0afa120431d5d1bc885609632a9b0044f0452d20d17391684403) → [la sala entrega la Nº 1](https://stellar.expert/explorer/testnet/tx/d33618b0f465f7a5030af7ac84d01293af80a6cf509de35ff8c38048748cb0ae). **Fuera de una exposición:** [una huella al 65/35](https://stellar.expert/explorer/testnet/tx/c86ca354db1c63b2bce7e77b50aadb1d32740ece669c59216bbf3ef097e8af57). Guía enlace por enlace: [`docs/stellar-expert.md`](docs/stellar-expert.md). Todas las transacciones: [`docs/txs.md`](docs/txs.md) |
| **Repositorio** | **[github.com/jfacundoayala/umbral](https://github.com/jfacundoayala/umbral)**, código abierto con licencia MIT |
| Una moneda, sin billetera | [La moneda Nº 1](https://umbralmuseo.vercel.app/sello/1) |
| Video | Llega con la entrega. Mientras tanto, [el recorrido en 2 minutos](https://umbralmuseo.vercel.app/recorrido) muestra cada paso con su comprobante |
| **El proyecto completo** | **[`docs/proyecto.md`](docs/proyecto.md)**: problema, solución, cómo funciona paso a paso, arquitectura con diagramas, contratos, por qué Stellar, modelo y hoja de ruta |
| **Recorrido en 2 minutos** | **[umbralmuseo.vercel.app/recorrido](https://umbralmuseo.vercel.app/recorrido)**: los cuatro pasos del circuito, cada uno con la página para tocar y su comprobante público |
| Modelo de negocio | Cliente, precios, reparto y escala: [`docs/modelo-de-negocio.md`](docs/modelo-de-negocio.md) |
| Stellar Apex | [Proyecto UMBRAL](https://stellarapex.org/projects/0d994f67-f13f-47eb-8e7d-9ab767ea9150), aprobado. Plan de 30 días para el Instaward, en inglés: [`docs/instaward-sow.md`](docs/instaward-sow.md) |

### Todas las páginas de la demo

| Página | Qué muestra |
|---|---|
| [La portada](https://umbralmuseo.vercel.app/) | Para museos, galerías y encuentros artísticos |
| [Para instituciones](https://umbralmuseo.vercel.app/instituciones) | Qué gana un museo o una galería, con el modelo de 50 a 500 huellas |
| [Qué es UMBRAL](https://umbralmuseo.vercel.app/que-es) | La idea completa, para museos y la Bienal |
| [Exposiciones](https://umbralmuseo.vercel.app/exposiciones) | Las exposiciones UMBRAL ABIERTO |
| [UMBRAL ABIERTO](https://umbralmuseo.vercel.app/umbral-abierto) | Cada exposición con su gente, sus monedas y lo que juntaron sus artistas |
| [Todas las obras](https://umbralmuseo.vercel.app/obras) | La colección completa |
| [Una obra con sus huellas](https://umbralmuseo.vercel.app/obra/26f86b5afed31f2c262a0ec9257cdb4885eec337fcbc797616034ef3e4eb1ad3) | La ficha de una obra, con su hilo de huellas |
| [La placa con QR](https://umbralmuseo.vercel.app/placa/26f86b5afed31f2c262a0ec9257cdb4885eec337fcbc797616034ef3e4eb1ad3) | La placa que va al lado de la obra en la sala |
| [Exponer una obra](https://umbralmuseo.vercel.app/abrir) | El artista sube su obra |
| [Entrar](https://umbralmuseo.vercel.app/entrar) | Conectar la billetera y ver tu UMBRAL |
| [Mis cobros](https://umbralmuseo.vercel.app/cobrar) | El artista retira lo que juntó |
| [Mi colección](https://umbralmuseo.vercel.app/coleccion) | Las monedas Estuve ahí de cada persona |
| [La moneda Nº 1](https://umbralmuseo.vercel.app/sello/1) | Una moneda Estuve ahí, sin billetera |
| [Cuentas claras](https://umbralmuseo.vercel.app/cuentas) | Precios y reparto leídos en vivo del contrato |
| [Recorrido en 2 minutos](https://umbralmuseo.vercel.app/recorrido) | El circuito completo en cuatro pasos, con un comprobante público en cada uno |
| [Opina](https://umbralmuseo.vercel.app/opinion) | Cuéntanos qué te pareció |
| [Términos de uso](https://umbralmuseo.vercel.app/terminos) |  |
| [Política de privacidad](https://umbralmuseo.vercel.app/privacidad) |  |

## Qué hace

Un museo, una galería o la Bienal arma con UMBRAL su **UMBRAL ABIERTO**: una exposición presencial y corta, abierta a quien quiera ir.

1. **La institución abre su sala** (`abrir_sala`) y UMBRAL abre la exposición con la parte acordada (`abrir_muestra`). Desde el 06/12/2026 (contrato-7), la institución elige a sus artistas (`aprobar_artista`); cada uno acepta entrar con su firma (`aceptar_muestra`), viendo su porcentaje. Nadie puede meter una obra sin que su autor acepte, ni sumarse a una exposición sin que la institución lo elija.
2. **La gente entra gratis.** En la puerta la sala registra la llegada y entrega la moneda **"Estuve ahí"** (`emitir`): única por persona y por exposición, numerada, con el diseño del lugar. No se vende ni se transfiere. Es la prueba de que estuvo.
3. **Frente a una obra, deja su huella** (`comentar`), sobre la obra que el artista expuso (`dejar_huella`): unas palabras sobre lo que sintió y 5 dólares en USDC. Puede dejar una en cada obra que le mueva algo.
4. **El contrato reparte en la misma transacción.** En una exposición, 35% a la institución, 35% al artista y 30% a UMBRAL. Fuera de una exposición, 65% al artista y 35% a UMBRAL. El artista nunca recibe menos del 30%, y eso lo garantiza el contrato, no una promesa.
5. **Cada uno cobra cuando quiere**, directo a su cuenta. Ninguna función deja que el administrador mueva esos saldos, y cualquier cambio de código se anuncia en la red con aviso previo, a la vista de todos: 24 horas en la red de pruebas y 7 días en la red principal.

Quien no puede ir acompaña desde el celular: deja su huella o un aporte libre (`apoyar`), con el 65% para el artista y el 35% para UMBRAL. El servidor publica una huella solo después de comprobar en la red que está pagada y que el texto es el que se firmó.

**Resultados en testnet:**
- **7 exposiciones UMBRAL ABIERTO** pensadas para museos de Resistencia, con **29 monedas** entregadas, cada una con su comprobante.
- El recorrido completo funciona desde la web: mirar, exponer, dejar huella, apoyar, cobrar y recibir la moneda en la puerta.
- **128 pruebas** de los contratos, **174** de la web y **27 recorridos** en el navegador, en celular y escritorio.
- Reparto, precios y comprobantes **leídos en vivo del contrato** en [Cuentas claras](https://umbralmuseo.vercel.app/cuentas).

## Por qué Stellar

| Pregunta del track | Respuesta |
|---|---|
| ¿Quién desconfía de quién? | El artista no tiene por qué confiar en que un museo o una plataforma le liquide lo que le corresponde. Hoy lo que le toca de una venta o un premio se negocia a puertas cerradas y se paga tarde |
| ¿Qué evento dispara algo en la red? | Cada huella, cada aporte, cada llegada a una exposición y cada moneda entregada es una transacción firmada |
| ¿Qué pasa si alguien miente? | Nadie puede cobrar el saldo de otro, publicar sin pagar, sumar una obra sin la firma de su autor ni conseguir la moneda de una exposición a la que no fue. Un cambio de reglas se anuncia y recién se aplica después del plazo de aviso (24 horas en la red de pruebas, 7 días en la red principal) |
| ¿Quién paga y cuánto? | La persona paga 5 dólares por huella. El contrato la reparte en el acto: 1,75 a la institución, 1,75 al artista y 1,50 a UMBRAL |

Stellar es la red donde un pago de 5 dólares tiene sentido para un artista de Resistencia: cuesta centavos, confirma en segundos, tiene USDC emitido por Circle y una red de anchors para pasar a pesos en Latinoamérica. Sin Stellar, la huella sería una donación anónima con tarjeta, que paga comisión, tarda días y le llega a la institución, no al artista.

### Qué le trae UMBRAL a Stellar

- **Volumen real en USDC, no especulativo.** Cada huella es un pago en dólares digitales hecho por alguien que no es del mundo cripto. Una sola Bienal al 1% son 16.000 pagos y 80.000 USDC.
- **Usuarios nuevos desde la puerta del museo.** Cada moneda "Estuve ahí" vive en una cuenta de Stellar. La comisión de la red ya la paga UMBRAL (unos centavos por huella, con una transacción patrocinada). Con passkeys, que siguen en la hoja de ruta, cada visitante va a salir con su cuenta sin saber qué es una billetera.
- **Saldos que se quedan en la red.** Artistas e instituciones acumulan USDC en el contrato y lo pasan a pesos con un anchor cuando quieren: más uso de anchors en Argentina y la región.
- **Un modelo que se copia en cada ciudad.** Museos, galerías, ferias y festivales, cada uno con su moneda y su gente. Primero Resistencia, después Corrientes, Mendoza y el resto de Latinoamérica.
- **Una historia que Stellar puede contar:** pagos que llegan al que crea, en el momento y a la vista de todos.

| Componente de Stellar | Para qué |
|---|---|
| Contrato en Soroban (soroban-sdk 30) | Cobra cada huella y la reparte en una sola transacción, con piso del 30% para el artista |
| Segundo contrato en Soroban | La moneda "Estuve ahí", única por persona y por exposición, que solo entrega la sala |
| USDC (y XLM de prueba) | El pago, en dólares digitales |
| Stellar Wallets Kit | Cada persona elige su billetera, con textos en español |
| Firma de mensajes (SEP-53) | Guardar favoritos y firmar la placa con QR sin gastar |
| Contratos verificables (SEP-58) | Cualquiera comprueba que el código en la red es el del repositorio |

## Modelo de negocio

**El cliente es la institución, no cada persona.** Sumarse es gratis: la institución trae el público, el lugar y las obras, y UMBRAL pone la moneda, el cobro y el reparto. El artista paga 10 dólares para exponer una obra fuera de una exposición; si un museo lo invita a su exposición, lo paga el museo.

| Huellas en un UMBRAL ABIERTO | Institución (35%) | Artistas (35%) | UMBRAL (30%) | Total |
|---|---|---|---|---|
| 50 | 87,5 USD | 87,5 USD | 75 USD | 250 USD |
| 100 | 175 USD | 175 USD | 150 USD | 500 USD |
| 200 | 350 USD | 350 USD | 300 USD | 1.000 USD |
| 500 | 875 USD | 875 USD | 750 USD | 2.500 USD |

**La huella es plata nueva.** Hoy una escultura en la calle o una obra en una sala no le deja nada más a su autor después del premio o la venta; con UMBRAL, cada persona que se emociona suma. El 30% de UMBRAL cubre la moneda gratis de cada visitante, los servidores y el acompañamiento de cada institución. Sin anuncios y sin vender datos. El detalle, con clientes ideales y comparación con otros intermediarios, está en [`docs/modelo-de-negocio.md`](docs/modelo-de-negocio.md).

## En qué nos diferenciamos

| | Qué ofrece | Qué le falta frente a UMBRAL |
|---|---|---|
| **Smartify, Bloomberg Connects** | Guías de museo para el visitante | No generan ingresos para el artista |
| **Donaciones con QR o tarjeta** | El visitante dona en la sala | Va a la institución. El artista no cobra y el donante no queda nombrado |
| **POAP y similares** | Insignia de asistencia | Sin pago ni reparto: ni el artista ni el lugar cobran |
| **Plataformas de NFT de arte** | Venta de obras digitales | Venden la obra. UMBRAL no vende la obra ni la moneda |

**Lo que solo junta UMBRAL:** moneda de asistencia gratis que solo entrega la sala cara a cara, un mensaje pagado que nombra a quien acompañó la obra, reparto automático y público con piso para el artista, y nada que instalar para mirar.

## Validación con personas de afuera

| Quién (rol) | Qué pasó | Qué cambiamos o confirmamos |
|---|---|---|
| Trabajador del Instituto de Cultura del Chaco | Entendió la idea y nos abrió el contacto con dos museos | El acuerdo es con cada museo, con su propia identidad y su moneda |
| Escultor ganador de concursos | Contó que muchos escultores premiados la están pasando mal | Confirma el problema. Refuerza las huellas a cada escultor en la Bienal |
| Especialistas en arte y tecnología, en la mentoría | Recomendaron venderlo a museos y a la Bienal, y que la tecnología no se note | El cliente pasó a ser la institución y la web no usa palabras técnicas |

## Arquitectura

```mermaid
flowchart LR
  P["Persona"] --> W["Web UMBRAL<br/>React + Vite"]
  W -- "firma" --> K["Stellar Wallets Kit"]
  W --> R["Stellar RPC"]
  R --> U["Contrato UMBRAL<br/>cobra y reparte"]
  R --> S["Contrato de monedas<br/>Estuve ahí"]
  U --> T["USDC / XLM"]
  S -- "quién llegó" --> U
  W --> B[("Supabase<br/>textos y fotos")]
  F["Funciones del servidor"] -- "comprueban el pago" --> R
  F --> B
```

Cada pago se reparte dentro del contrato en la misma transacción. La base guarda el contenido y la red guarda su código, así nadie puede cambiar una huella sin que se note. Diagramas de cada flujo en [`docs/proyecto.md`](docs/proyecto.md#4-arquitectura).

## Correr

**La web**, contra los contratos ya desplegados en testnet. No hace falta configurar nada.

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm test           # 174 pruebas
npx playwright install chromium && npm run e2e:web   # 27 recorridos en el navegador
```

**Los contratos** (Rust con `wasm32v1-none` y [stellar-cli](https://developers.stellar.org/docs/tools/cli) 30):

```bash
cd contrato
cargo test                     # 128 pruebas de los dos contratos
stellar contract build --locked
```

**Pruébalo en 1 minuto.** Entra a [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app), abre una obra, escribe tu huella y toca "Entrar". Si no tienes ninguna, elige Albedo, que funciona en el navegador. Si tu cuenta es nueva, la web te carga saldo de prueba gratis.

Despliegue, base de datos y funciones del servidor: [`docs/contrato.md`](docs/contrato.md), [`docs/arquitectura.md`](docs/arquitectura.md) y [`docs/mainnet.md`](docs/mainnet.md).

## Real vs de ejemplo

| Real | De ejemplo (y avisado en pantalla) |
|---|---|
| Los dos contratos en Soroban, con cada pago, reparto y moneda en testnet | El dinero: es de la red de pruebas, nada se cobra con dinero real |
| El reparto en la misma transacción, con una exposición 35/35/30 completa en el contrato actual, y el piso del 30% para el artista | Las 7 exposiciones, sus obras y sus 29 monedas |
| La moneda "Estuve ahí" entregada por la cuenta de la sala | Los museos y la Bienal: exposiciones pensadas para esos lugares, listas para el piloto |
| Las entrevistas con el Instituto de Cultura y un escultor | La concurrencia que muestran las exposiciones |

## Contratos en testnet

| Contrato | Id | Qué guarda |
|---|---|---|
| UMBRAL | [`CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72) | Obras, huellas, exposiciones, repartos y saldos de artistas e instituciones |
| Monedas "Estuve ahí" | [`CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB) | Una moneda por persona y por exposición, que no se transfiere |

Cada cambio de código o de reparto se propone en la red y recién se aplica después del plazo de aviso (24 horas en la red de pruebas, 7 días en la red principal), a la vista de todos. Las versiones nuevas se compilan en forma verificable desde su código publicado: [contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) para las monedas y [contrato-6](https://github.com/jfacundoayala/umbral/releases/tag/contrato-6) para el contrato principal, instaladas el 05/12/2026 y verificadas byte a byte en corridas públicas. Desde ese día, fuera de una exposición el artista recibe el 65%. El 06/12/2026 se aplicó la versión siguiente, [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7) (el museo elige a sus artistas), y la parte de UMBRAL pasó a un tesoro separado de la cuenta de administración; una tarea automática vigila cada 6 horas que no aparezca ninguna propuesta sin anunciar. Detalle en [`docs/contrato.md`](docs/contrato.md#compilar-igual-que-lo-desplegado).

## Calidad y seguridad

- **Contratos.** 106 pruebas del principal (repartos, piso del artista, exposiciones, firmas, montos extremos, moderación, cambios en dos pasos) y 18 del de monedas.
- **Web.** 174 pruebas y 27 recorridos en el navegador. El navegador no puede publicar sin pago ni cambiar ni borrar nada en la base.
- **Revisión de seguridad** de los dos contratos y la web con Stellar Raven, las guías de seguridad de Soroban y la documentación oficial. Lo que surgió se resolvió en el código y lo que corresponde a la red principal ya está en el plan.

## Estructura

```
contrato/    Los dos contratos Soroban (Rust) y sus pruebas
app/         Web en React + Vite + TypeScript, pruebas y recorridos
supabase/    Base de datos y funciones del servidor que comprueban cada pago en la red
docs/        El proyecto completo, contrato, transacciones, arquitectura, negocio y legales
```

## Límites

- **Hoy corre en la red de pruebas de Stellar.** Cada pago, reparto y moneda pasa de verdad en la red, con dinero de prueba.
- **Las exposiciones de la demo son de ejemplo**, pensadas para museos reales de Resistencia. El primero llega con el piloto.

## Lo que ya está resuelto para la red principal

- **Cambios a la vista de todos.** Cada cambio de código o de reparto se anuncia en la red y recién se aplica después del plazo de aviso: 24 horas en la red de pruebas y 7 días en la red principal.
- **Piso garantizado.** El artista nunca recibe menos del 30% de su huella, y eso lo hace cumplir el contrato.
- **Código verificable.** Cualquiera puede comprobar que lo que corre en la red es el código de este repositorio.
- **Próximo paso:** la llave del administrador en varias firmas y la parte del artista fija en cada obra, ya planificadas en el [plan de 30 días](docs/instaward-sow.md). Después, la auditoría del Audit Bank.

## Lo que sigue

1. **El plan de 30 días, en la red de pruebas:** la administración en varias firmas con una revisión de seguridad publicada, y la visita completa desde el celular en una demo pública. Es el [plan de 30 días](docs/instaward-sow.md).
2. **Entrar con la huella digital del celular** (passkeys), para que nadie tenga que instalar una billetera. Es parte del mismo plan. La comisión de la red ya la paga UMBRAL desde el 05/12/2026.
3. **Primera muestra piloto en Resistencia**, en la red principal y con USDC real, después de la auditoría del Audit Bank.
4. **Pasar de dólares digitales a pesos** con un anchor local para museos y artistas.
5. **Noches de los museos y eventos de galerías** en Resistencia, el resto del Chaco y la región NEA: Corrientes, Misiones y Formosa.
6. **La Bienal de las Esculturas**, con un proyecto serio para la Fundación Urunday: huellas a cada escultor mientras talla en vivo.
7. **Los grandes polos del arte argentino:** Buenos Aires, Córdoba, Santa Fe y Mendoza, las provincias con más artistas, galerías y espacios culturales.
8. **Latinoamérica**, ciudad por ciudad, cada museo y galería con su propia moneda.

**Lo que no hacemos.** No lanzamos una moneda que cotice ni vendemos fracciones de obras.

## Cómo usamos Stellar Raven

[Stellar Raven](https://raven.stellar.org) nos acompañó desde la idea hasta la auditoría: de ahí salió repartir el pago dentro del contrato en la misma transacción, cobrar en USDC con montos chicos y firmar mensajes con SEP-53. Con él revisamos proyectos parecidos financiados por el Stellar Community Fund y revisamos la seguridad de los dos contratos.

## Equipo

Facundo Ayala (desarrollo) y Lucía Paz (diseño y arte), de Resistencia, Chaco. Lucía dibujó la identidad y cada moneda. Cuidado de las personas en los [términos de uso](docs/terminos.md) y la [política de privacidad](docs/privacidad.md).

**Código abierto con [licencia MIT](LICENSE).** Úsalo, cópialo y mejóralo. Solo el logo de UMBRAL queda reservado ([LOGO.md](LOGO.md)).
