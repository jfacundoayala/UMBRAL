# UMBRAL · Statement of Work (SOW) para el Instaward

**Qué pedimos:** 5.000 USD para llevar UMBRAL de la demo en testnet a **un primer UMBRAL ABIERTO real en un museo de Resistencia, Chaco**, con contratos listos para dinero real, una auditoría externa y una campaña que traiga público.

**Plazo:** 30 días desde la aprobación.

**Equipo:** Facundo Ayala (desarrollo y contratos) y Lucía Paz (diseño, arte y comunicación), de Resistencia, Chaco, Argentina.

**Proyecto:** [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app) · [repositorio (MIT)](https://github.com/jfacundoayala/umbral) · [Stellar Apex](https://stellarapex.org/projects/0d994f67-f13f-47eb-8e7d-9ab767ea9150)

## Por qué ahora

- **El producto ya funciona.** Dos contratos en Soroban en testnet, 7 exposiciones de ejemplo, 29 monedas "Estuve ahí" entregadas, 121 pruebas de contratos, 158 de la web y 27 recorridos en el navegador.
- **La puerta está abierta.** El Instituto de Cultura del Chaco nos pasó el contacto de dos museos de Resistencia, y un escultor premiado nos confirmó el problema.
- **Lo que falta para tener personas reales y dólares reales** es justo lo que cubre este pedido: contratos endurecidos, una auditoría externa, el piloto en la sala y la difusión.

## Qué gana Stellar

- **Pagos reales en USDC** hechos por gente que no es del mundo cripto: cada huella son 5 dólares que se reparten en el acto entre artista, museo y UMBRAL.
- **Cuentas nuevas en Stellar** desde la puerta del museo: cada visitante que recibe su moneda "Estuve ahí" tiene una cuenta, y con passkeys no necesita instalar una billetera.
- **Un caso que se puede mostrar y copiar:** museos, galerías y la Bienal de las Esculturas, que reunió a más de 1,6 millones de personas en 2026. Al 1% serían 16.000 pagos y 80.000 USDC.

## Entregables y evidencia

| # | Entregable | Cómo se comprueba |
|---|---|---|
| 1 | **Contratos listos para dinero real.** Administrador con varias firmas, parte del artista fija en cada obra desde que se expone y cambios con aviso de 24 horas | Release en GitHub con el código, pruebas que pasan en CI y transacciones en testnet con la configuración nueva |
| 2 | **Auditoría externa de los dos contratos** por un revisor independiente con experiencia en Soroban, y corrección de lo que encuentre | Informe publicado en `docs/auditorias/` y commits que cierran cada hallazgo |
| 3 | **Entrar sin billetera.** Passkeys y comisiones pagadas por UMBRAL, para que la persona deje su huella con la huella digital del celular | Video del recorrido y transacciones en la red |
| 4 | **Prueba de paso a pesos con un anchor** (SEP-24, en testnet), para que el artista y el museo vean cómo cobrarían en su moneda | Transacciones y capturas del flujo en `docs/` |
| 5 | **Piloto: un UMBRAL ABIERTO real en un museo de Resistencia**, con placas QR en la sala y monedas con el diseño del museo | Acuerdo con el museo, fotos de la sala, monedas entregadas y huellas, cada una con su comprobante en la red |
| 6 | **Campaña de difusión** del piloto en redes, prensa local y comunidad de artistas | Piezas publicadas, video del piloto y alcance medido |
| 7 | **Informe público de resultados** con números reales en Cuentas claras | Página [Cuentas claras](https://umbralmuseo.vercel.app/cuentas) con datos del piloto e informe en `docs/` |

**Metas del piloto:** 1 museo con acuerdo firmado, 10 artistas que aceptan exponer, 100 monedas entregadas a personas reales y 30 huellas.

**Red del piloto:** si la auditoría no deja hallazgos graves abiertos, el piloto corre en la red principal con USDC real y montos chicos. Si los deja, corre en testnet con personas reales y el paso a la red principal queda para cuando estén cerrados.

## Presupuesto

| Rubro | USD | En qué se gasta |
|---|---|---|
| Auditoría de código | 1.500 | Revisión externa de los dos contratos y del servidor que comprueba los pagos |
| Contratos y uso de Stellar | 1.000 | Horas de desarrollo de varias firmas, parte fija por obra, passkeys, comisiones patrocinadas, prueba con anchor, despliegue y saldo para las comisiones del piloto |
| Piloto en el museo | 1.000 | Placas QR impresas, señalética en la sala, diseño de la moneda del museo, traslados y primeras huellas subsidiadas para que el público pruebe |
| Marketing | 1.500 | Video del piloto, piezas para redes, publicidad local, prensa y un encuentro de lanzamiento con artistas |
| **Total** | **5.000** | |

## Calendario

| Semana | Qué se hace | Qué queda como evidencia |
|---|---|---|
| 1 | Varias firmas y parte fija por obra en los contratos. Contratación del auditor. Acuerdo con el museo | Release, pruebas y acuerdo |
| 2 | Auditoría y correcciones. Passkeys y comisiones patrocinadas. Prueba con anchor en testnet | Informe, commits y transacciones |
| 3 | Montaje del UMBRAL ABIERTO en el museo y campaña de difusión | Fotos, monedas entregadas y piezas publicadas |
| 4 | Piloto abierto al público, medición e informe final | Huellas en la red, Cuentas claras con datos reales e informe |

## Qué viene después

Con el piloto medido, preparamos el Build Award del Stellar Community Fund para llevar UMBRAL a la Bienal de las Esculturas y a más museos de Argentina y Latinoamérica.
