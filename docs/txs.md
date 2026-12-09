# Transacciones en la red de pruebas de Stellar

Red: Stellar Testnet. El USDC y el XLM usados no tienen valor real.

## Contratos actuales (desde el 3/12/2026)

Son los que usa la app. Los dos se crearon el 3/12/2026 y el 5/12/2026 recibieron su código verificable, compilado desde un release público del repo.

**Contrato UMBRAL:** `CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72` · [Ver en Stellar Expert](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72)
Obras, huellas, exposiciones, repartos y saldos de artistas e instituciones.

**Contrato de monedas "Estuve ahí":** `CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB` · [Ver en Stellar Expert](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB)
Una moneda única por persona y por UMBRAL ABIERTO, que no se transfiere.

### Cómo se armaron

| Acción | Quién firma | Comprobante |
|---|---|---|
| Instalar el código del contrato UMBRAL | UMBRAL | [2e1813f2…](https://stellar.expert/explorer/testnet/tx/2e1813f2b64a305370d2b86cfe7bd7b6d9e065c422166fb7f9eb9cb39ea9674d) |
| Crear el contrato UMBRAL | UMBRAL | [d8f0f5c5…](https://stellar.expert/explorer/testnet/tx/d8f0f5c5021a45542e25fe915790f8d754032df226a5469ef9843918bf9dd949) |
| Fijar precios (dólares digitales de prueba y XLM) | UMBRAL | [a2142a99…](https://stellar.expert/explorer/testnet/tx/a2142a996dfda2d99253efe0c7c34ed4041d3f865be08a705ccdba6e62d31e91) · [3fae79bf…](https://stellar.expert/explorer/testnet/tx/3fae79bf9e13bc74ac7dcaee8f07518ed0aa2e9ce1ad67607acdba2dc926e85b) |
| Instalar el código del contrato de monedas | UMBRAL | [60a0c930…](https://stellar.expert/explorer/testnet/tx/60a0c9304e9ea457bf959dac03b2a3e5f8ed1ebf04d971fcfbff8d836cfb348c) |
| Crear el contrato de monedas, unido al contrato UMBRAL | UMBRAL | [25c13acd…](https://stellar.expert/explorer/testnet/tx/25c13acd14fcb7f5f631cbebe231b4ad53996d54cc17d0cba0b80c84deb497b5) |

### Lo que pasó adentro

| Qué | Cuántas veces | Un comprobante |
|---|---|---|
| Un museo abre su sala | 8 | [b4c53ea1…](https://stellar.expert/explorer/testnet/tx/b4c53ea11b092fdb4af5214397f9f99023fcdcf5f3ee0328d2511def780218f6) |
| La sala invita y registra a quien llega | 52 | [8c13c86e…](https://stellar.expert/explorer/testnet/tx/8c13c86e4be57aea7ab03212938b8701503a7df3c1b70f33dc3e7e0ae879cf35) |
| Una obra expuesta, pagada con el fondo de la sala | 23 | [fe7de155…](https://stellar.expert/explorer/testnet/tx/fe7de155970e2d1b7064bf99d01fb802086de374f998a50e4438f020db825b07) |
| Una huella, repartida en el mismo pago y acreditada al artista | 88 | [0bf30b51…](https://stellar.expert/explorer/testnet/tx/0bf30b510ba5b0643c2e50f11709469efbef585bc3b4d9a21925ae439516efaf) |
| Se habilita un UMBRAL ABIERTO | 7 | [2771629a…](https://stellar.expert/explorer/testnet/tx/2771629a365a0afa120431d5d1bc885609632a9b0044f0452d20d17391684403) |
| La sala entrega una moneda Estuve ahí (la Nº 1) | 29 | [d33618b0…](https://stellar.expert/explorer/testnet/tx/d33618b0f465f7a5030af7ac84d01293af80a6cf509de35ff8c38048748cb0ae) |

Las monedas se ven sin billetera, una por una, desde [la Nº 1](https://umbralmuseo.vercel.app/sello/1).

### El circuito completo con el reparto de 65% (5/12/2026)

Con dos cuentas de demo de la red de pruebas, una artista y una visitante, pagando en XLM de prueba.

| Paso | Qué pasa | Comprobante |
|---|---|---|
| La artista expone su obra | Paga 100 XLM de prueba | [f63115d3…](https://stellar.expert/explorer/testnet/tx/f63115d37af64c4c79e587fd721bfedc0f6cd8c0af0a020920fc0488490b58a9) |
| La visitante deja su huella | Paga 50 XLM de prueba. En el mismo pago, 32,5 quedan a nombre de la artista (65%) y 17,5 van a UMBRAL (35%) | [c86ca354…](https://stellar.expert/explorer/testnet/tx/c86ca354db1c63b2bce7e77b50aadb1d32740ece669c59216bbf3ef097e8af57) |
| La artista cobra | Retira sus 32,5 XLM de prueba y su saldo queda en 0 | [eb193725…](https://stellar.expert/explorer/testnet/tx/eb193725dfba15fbd1c13abc77c6233a4ba9afd590d9f8bae96356dd2c3836ef) |

### Una exposición completa con el reparto 35/35/30 (5/12/2026)

Con tres cuentas de demo de la red de pruebas (un museo, una artista y una visitante), pagando en XLM de prueba.

| Paso | Qué pasa | Comprobante |
|---|---|---|
| El museo abre su sala | `abrir_sala`, firmado por la cuenta del museo | [6845273a…](https://stellar.expert/explorer/testnet/tx/6845273a101dd3a0e9811524f3e2424c2db34bdb68e9ce13ce2cc24efcd23c7c) |
| UMBRAL abre la exposición | `abrir_muestra`: 30 días, con 35% para la sala | [614f8a19…](https://stellar.expert/explorer/testnet/tx/614f8a199bb47befc397686356c474fb605f82ae4a83a5cee5e414679c772307) |
| La artista acepta | `aceptar_muestra`: firma viendo las fechas y el 35% de la sala | [0b4cc284…](https://stellar.expert/explorer/testnet/tx/0b4cc2849c8f56b41b00ed7bded6c481b51cebb7c2bc54cfe8c1a831056f217a) |
| La artista expone su obra en la sala | `dejar_huella` con la sala | [bc100a34…](https://stellar.expert/explorer/testnet/tx/bc100a34b0cf07d2511d9447fd8c6c47b0b4b040e1e7f99b00e6ff235e4b7706) |
| La visitante deja su huella | Paga 50 XLM. En el mismo pago, 17,5 quedan a nombre del museo (35%), 17,5 a nombre de la artista (35%) y 15 van a UMBRAL (30%) | [a890895a…](https://stellar.expert/explorer/testnet/tx/a890895a31404dbdbafe3e9efcd2e178347096e165a73ab0d599c1378a15d833) |
| El museo cobra | Retira sus 17,5 XLM | [7d27a29e…](https://stellar.expert/explorer/testnet/tx/7d27a29e1f8135cc611f15b906b6f9d5dec28e0389b357c008bc7ae1f6dad769) |
| La artista cobra | Retira sus 17,5 XLM | [faad68eb…](https://stellar.expert/explorer/testnet/tx/faad68eba5ce00cae9db74b1da5feee958a45945a7f7840cdb34e2323b6a6429) |

### La exposición de ejemplo del Museo de Medios queda abierta con 35/35/30 (7/12/2026)

Es la exposición que usa la demo de la portada. UMBRAL abrió la muestra Nº 1 de su sala con 35% para la institución, hasta el 4/6/2027. El museo aprobó a sus 4 artistas y cada uno firmó el reparto. Desde ahí, una huella a cualquiera de sus obras se reparte 35% a quien hizo la obra, 35% al museo y 30% a UMBRAL. Lo firmaron las cuentas de la siembra con `app/scripts/sumar-artistas.mjs`.

| Paso | Comprobante |
|---|---|
| UMBRAL abre la muestra (`abrir_muestra`, 35% para la sala) | [ed8f2058…](https://stellar.expert/explorer/testnet/tx/ed8f205833e0b6c41f6791e3946fee442ace48c805c88b1b93b7c63f4c414a5c) |
| El museo aprueba a Martín Ojeda y él acepta | [283f922a…](https://stellar.expert/explorer/testnet/tx/283f922a84c514ebc1ece83416208b9dc6424898c7f03f35f21e94663223569e) · [58d954be…](https://stellar.expert/explorer/testnet/tx/58d954bec86db19282c46694ad74313058288d28b4b370916fb9bb31cdf911b5) |
| El museo aprueba a Estela y ella acepta | [5c0f1a66…](https://stellar.expert/explorer/testnet/tx/5c0f1a6672a5bcb00f8676cc339c228a1bdf43e375cbe489bfb198a159b1e87f) · [5b32927f…](https://stellar.expert/explorer/testnet/tx/5b32927f4375875c4be184189525d3ec53acbad3ddd71f67486e09820af35f7c) |
| El museo aprueba a Marcela y ella acepta | [3c9e9600…](https://stellar.expert/explorer/testnet/tx/3c9e960073a0d9836743b403275555f789da8ddb276ab057e2f794f1298aa08d) · [3874a234…](https://stellar.expert/explorer/testnet/tx/3874a23462552094cb5f94e83c0302915cbbd39e78a69632fb3256d988827d1f) |
| El museo aprueba a Hernán y él acepta | [5c64ae71…](https://stellar.expert/explorer/testnet/tx/5c64ae711d4e7c94ae2d35fb74b047e4cbda89f28603e047eed3222fe21efdac) · [da681415…](https://stellar.expert/explorer/testnet/tx/da68141567edfe6854c78affbb8c5bdb1d626e49785455010e6f991cf7c685da) |

### Todas las exposiciones de ejemplo quedan abiertas con 35/35/30 (9/12/2026)

UMBRAL abrió la muestra Nº 1 de cada sala de ejemplo que faltaba, con 35% para la institución, hasta el 6/6/2027. Cada museo aprobó a sus artistas y cada artista firmó el reparto. Desde ahí, una huella a cualquiera de estas obras se reparte 35% a quien hizo la obra, 35% al museo y 30% a UMBRAL. La demo de la portada pasa a *Trama de algodón*, del Museo del Hombre Chaqueño. Lo firmaron `umbral-admin` y las cuentas de la siembra con `app/scripts/abrir-todas.mjs`.

| Exposición | Obras | UMBRAL abre la muestra | El museo aprueba y cada artista acepta |
|---|---|---|---|
| Museo del Hombre Chaqueño | Cestería de palma (Ana Galarza), Guarda del mediodía (Inés Cabrera), Trama de algodón (Rosa Benítez) | [df85b8b9…](https://stellar.expert/explorer/testnet/tx/df85b8b98a7a4fae5c0392b7f12566ef7a9179516c319219c1c1b999790b7ed5) | [4572d0f0…](https://stellar.expert/explorer/testnet/tx/4572d0f0c96e049b59a66417d8d82d48eededbc345a6dea46c68fe1ea04e951c) · [2b380d85…](https://stellar.expert/explorer/testnet/tx/2b380d85bbb5d7dab808811e4ee10fdba7e4f43c63031e887f4041a12e434566) · [b55a6043…](https://stellar.expert/explorer/testnet/tx/b55a6043e5789e4c94da96308bc92f36ec8d705a18b5e385550414ddc630db28) · [94295182…](https://stellar.expert/explorer/testnet/tx/942951825ee23d3dafe7f324510862096630b523c12e1b395f7630f39359488e) · [ad7b1a45…](https://stellar.expert/explorer/testnet/tx/ad7b1a4545d93499dff8e2ff4ccaf1633bbe52ccfd7d2015d50b7056425c5cca) · [fec52a9a…](https://stellar.expert/explorer/testnet/tx/fec52a9a6c5620b4f07b1390d9742d7072be0e411e534bc61b03351b6da359d8) |
| Museo de Bellas Artes René Brusau | Siesta (Pablo Gómez), Cianotipo del patio (Nicolás Vera), Atardecer en el estero (Ramona) | [a6883940…](https://stellar.expert/explorer/testnet/tx/a6883940b95495607e76eb418929b522a153907a702aa05c72eea76d2354f369) | [4ed370f8…](https://stellar.expert/explorer/testnet/tx/4ed370f8df6bf454f3ca2e48ebad5b1414b599cc04edf7014abfed902430605f) · [7e815998…](https://stellar.expert/explorer/testnet/tx/7e8159988c881d215fb04b9abf5e4ce515b0cacffeefee2738058cfcc31e3d88) · [e98b79a1…](https://stellar.expert/explorer/testnet/tx/e98b79a1203e2121d66a4419682751c3e62efe24472dd02a91d8f2b1fc9f3f35) · [cb7a9ceb…](https://stellar.expert/explorer/testnet/tx/cb7a9cebe9a224f394658e01ee563795d0cb7c56690c6ade157a5304477466f2) · [d5b28517…](https://stellar.expert/explorer/testnet/tx/d5b28517fc1bc07d1f30f731188a21e673b675acd9c34f86e2e0d06cd4b0f3a9) · [0120d035…](https://stellar.expert/explorer/testnet/tx/0120d0354258abd46a49e09e462af565cb19a69e455b9e8389b6d1abb925323f) |
| Museo Histórico Ichoalay | El dorso de la postal (Aldo), Quebracho al atardecer (Graciela Ferreyra), Vereda de lapacho (Sofía Ledesma) | [e7c1edad…](https://stellar.expert/explorer/testnet/tx/e7c1edad3cdacf9a01623a08956150193266351eecdd18e5211ddfc7e95f5b5f) | [06ac0341…](https://stellar.expert/explorer/testnet/tx/06ac0341ef3686c5f88560807833227cf636273015ad07d7d1240d0ff0e15ab0) · [3324d4da…](https://stellar.expert/explorer/testnet/tx/3324d4dafebdb59e7ff70633d3d4eab10e5b2760d30c1af1be303fc51e5f6611) · [d2d4098f…](https://stellar.expert/explorer/testnet/tx/d2d4098fc57565e3ae927808823bd674cc2e2f5f3b3955b5fa964fc9e6dec802) · [0e3630bc…](https://stellar.expert/explorer/testnet/tx/0e3630bcfda22766ffa3a558e3aea17e125a646d9059ca0421a012d2e4b91def) · [8572a3f5…](https://stellar.expert/explorer/testnet/tx/8572a3f54da89d91d344105c5ebc5e6040caf58badbf27fe3079476a88e81294) · [52f991bd…](https://stellar.expert/explorer/testnet/tx/52f991bd5de49f4b4fc55e554ee0c2a08275f3e4652a4c86d1909479c9776df8) |
| Archivo Histórico | Cuando las puertas quedaban abiertas (Marta Ríos), Carta a quienes todavía no llegaron (Victoria Acosta), Frida (Carla Méndez) | [75bc0f10…](https://stellar.expert/explorer/testnet/tx/75bc0f10eb60b135438071c829a522235953b2d5e33aff4ac2eca95d06dde801) | [a9d77d65…](https://stellar.expert/explorer/testnet/tx/a9d77d650aa2de908ede08f643f5ceb51ab707cb4967380e2437b4f0d7e06e51) · [b3e4b3b0…](https://stellar.expert/explorer/testnet/tx/b3e4b3b0a58d3c87a012bcab670a0c21ef500a259372ec85c0f619123a83b18d) · [a53354f5…](https://stellar.expert/explorer/testnet/tx/a53354f557a446446fe0a955859e05adb32ab37fc2c65299ebbfebb8b5046c77) · [dc771ef3…](https://stellar.expert/explorer/testnet/tx/dc771ef3eeedce4f5e5d825b172c3aeab4ecdb2854ad09b2b53df70e19c5c134) · [44b032f9…](https://stellar.expert/explorer/testnet/tx/44b032f9f81941e73956511c6d4bdf9c6979a8e8bd7feb9ae9409e82a086b514) · [0a3e320b…](https://stellar.expert/explorer/testnet/tx/0a3e320be597e125e5c048c7ce2d1f99559d5b5546e4cf04b30d3b552e5d12c8) |
| Archivo Histórico | Estuve en la puerta (Lorena Acuña) | [8e235719…](https://stellar.expert/explorer/testnet/tx/8e2357190f08904178918890f3fa0e6cec5d4c211dd4ac00568dfe97658b5370) | [047231d5…](https://stellar.expert/explorer/testnet/tx/047231d5b296aeed6b9d283c1e4cb8df09907161663082394d0d5db387d9301b) · [537fb510…](https://stellar.expert/explorer/testnet/tx/537fb5103a78e4bfe257e43ec7a879232f9181ae750507549e347ae39e791e8f) |
| Museo de Ciencias Naturales | Los cerros desde el pueblo (Delia), La costanera del Paraná (Valentina Sosa), Noche de verano en el barrio (Hugo Maidana) | [1767371b…](https://stellar.expert/explorer/testnet/tx/1767371b29ff5670d0b866af88db7485fc731a5d313c459f1d1e65fda329a4c1) | [d63becdc…](https://stellar.expert/explorer/testnet/tx/d63becdcdbaae91bc338fd2e4dcbe07b983199d7b5369c6aa3da985b14d92066) · [36916a06…](https://stellar.expert/explorer/testnet/tx/36916a06324e131fbf5a34463275d1bb71160d8ae79d3552fbd06606b1e81848) · [a5c9cb55…](https://stellar.expert/explorer/testnet/tx/a5c9cb55d022b11ba99e0922c54dbbacff8535c3e617306d0a6d80c0cb432806) · [bcdca5f1…](https://stellar.expert/explorer/testnet/tx/bcdca5f1ff2c7eeb4acb8d8cea687d50fd43f198382c5bcb228f3b5f9f593bcd) · [7de50a2a…](https://stellar.expert/explorer/testnet/tx/7de50a2a76b0c336a757cf0e1020812c1ba72390962ca25aedd5a61a046f87bb) · [8e06f90f…](https://stellar.expert/explorer/testnet/tx/8e06f90f9d2e30f6b12aaf27d8e5b174b66d8bdcd5394729841007bc32f0fe0c) |
| Bienal | Entre raíces (Julián Romero), El río que se mueve (Tomás Aguirre), La escalinata del museo (Graciela) | [b5223330…](https://stellar.expert/explorer/testnet/tx/b52233301f0f151b8491f4ec061bcbcb41b75ef89bc65b63a02a02ca37d051a4) | [23a686d9…](https://stellar.expert/explorer/testnet/tx/23a686d95c686d6d4599ae9f995350f3b1b644bf0d90fc9a5d7d81f358487c4f) · [e7d1ad86…](https://stellar.expert/explorer/testnet/tx/e7d1ad869d8617f2852fe9357ba5e41159b02de5e9b5192cd319df9857d9f6f5) · [131ad8b4…](https://stellar.expert/explorer/testnet/tx/131ad8b438c19b63fc52dc4a52711f1e02837e47042ab115f6d1dcb22d33a4db) · [05d9f54d…](https://stellar.expert/explorer/testnet/tx/05d9f54d08dfe0931ff6cc5d18e56a0d6773d4478545574fe0ff6402b5a52192) · [1cb8f600…](https://stellar.expert/explorer/testnet/tx/1cb8f6007b63f4a563249893caea05fb897c84f5f0627cc8bd5c15bbb621ba1e) · [27bbf471…](https://stellar.expert/explorer/testnet/tx/27bbf471f81ebc108b57af3f60f7a9ad00b585bd3bc06903e0ce4508ba95ac4e) |

Seis obras de estas exposiciones no tienen sala en el contrato y siguen con el reparto de la web (65% al artista y 35% a UMBRAL).

### El contrato anterior deja de cobrar (5/12/2026)

El contrato principal anterior (`CBKBVDVM…`) ya no acepta USDC ni XLM para pagos nuevos (`quitar_moneda`): [7074d2ac…](https://stellar.expert/explorer/testnet/tx/7074d2ac5105e59221c2b6dc0ad6b48a2422d1a64cd5ae905ef203c3cb3fc454) y [64fa42bb…](https://stellar.expert/explorer/testnet/tx/64fa42bbe7876e2357628e989eb69be27e4aec15a8923f9112cdad7d3ff968ff). Sus saldos se siguen pudiendo cobrar.

### Código verificable y reparto de 65% (5/12/2026)

Cada cambio sensible se propone con un día de aviso público y recién después se aplica.

| Cambio | Propuesta | Aplicado el 5/12/2026 |
|---|---|---|
| Contrato de monedas: código verificable del [release contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) | [f45c5fe4…](https://stellar.expert/explorer/testnet/tx/f45c5fe438ce62e54a8ba910301fcbbb047144293d5ea768902ee461b25fa8fb) | [6cafae37…](https://stellar.expert/explorer/testnet/tx/6cafae37872156b2becc50af23dde6e645c0d3e131f8cc5aa371f0ce6350e4be) |
| Contrato UMBRAL: código verificable del [release contrato-6](https://github.com/jfacundoayala/umbral/releases/tag/contrato-6), con los aportes repartidos igual que una huella | [a8532728…](https://stellar.expert/explorer/testnet/tx/a8532728255a650c4bf9c872271a16cc405386fbe48500fa05498e8fc207dc92) | [439c3c5f…](https://stellar.expert/explorer/testnet/tx/439c3c5f5af493f6339817dd5d756bafda9cc5ab5e42b9bc670fe03ab6e23e8c) |
| Contrato UMBRAL: fuera de una exposición, 65% para el artista y 35% para UMBRAL | [d8f79a75…](https://stellar.expert/explorer/testnet/tx/d8f79a75baeced0b599df6abc0cf54d052bf8cb03b6453c1c11f4758c8e79d6d) | [30c18e86…](https://stellar.expert/explorer/testnet/tx/30c18e8640e18b21ffed15835d39499504fa26ac0cf55439daf63e4c22efdd9b) |

**Verificación pública:** las dos versiones dieron "Verified" byte a byte en el flujo [verificar-contrato](../.github/workflows/verificar-contrato.yml): monedas `270ea613…4668` en la [corrida 47490905747](https://github.com/jfacundoayala/umbral/actions/runs/47490905747) y contrato UMBRAL `f691ffc6…5444` en la [corrida 47490913028](https://github.com/jfacundoayala/umbral/actions/runs/47490913028).

### Contrato-7 y tesoro aparte (6/12/2026)

Propuestos el 5/12/2026 y aplicados al día siguiente, cuando pasó el plazo de aviso.

| Cambio | Propuesta | Aplicado el 6/12/2026 |
|---|---|---|
| Contrato UMBRAL: el museo aprueba a cada artista antes de que entre a su exposición ([release contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7); código subido en [b9d32f2a…](https://stellar.expert/explorer/testnet/tx/b9d32f2a3c0ea4de99de1009220a9b7ef053fce6dc1ab3c33967c4c2ae745bdc)) | [12e1059d…](https://stellar.expert/explorer/testnet/tx/12e1059db19e0dcb43d9d5e18f00dbd5b9b13af9c089444a641850b3baf38c17) | [3325c6b7…](https://stellar.expert/explorer/testnet/tx/3325c6b72c249b5384dd13be72294cf7b1c715e6dce9973e309781e7d0eba67c) |
| La parte de UMBRAL va a una cuenta propia (`GCZZ…NQHY`), separada de la de administración | [57a897ed…](https://stellar.expert/explorer/testnet/tx/57a897eda83acb70e56bc9dd458c0af9bad8f5554096c86e2e4a7906f495752b) | [54d37531…](https://stellar.expert/explorer/testnet/tx/54d37531de22c56c77d111b99a0b724090f0276af7f6034da1ce556fb4184a7b) |

**Verificación pública:** contrato-7 dio "Verified" byte a byte (`c3672b04…2e4a`) en la [corrida 47659931068](https://github.com/jfacundoayala/umbral/actions/runs/47659931068).

| Cambio | Propuesta | Aplicable desde |
|---|---|---|
| Contrato UMBRAL: el fondo de una sala solo paga precios que el museo vio ([release contrato-8](https://github.com/jfacundoayala/umbral/releases/tag/contrato-8); código subido en [0509fb20…](https://stellar.expert/explorer/testnet/tx/0509fb20f8fad85d7888e23e2ecea27c1f8be6753bbcd15e69d127939377ef90); "Verified" en la [corrida 47691627870](https://github.com/jfacundoayala/umbral/actions/runs/47691627870)) | [d91e9340…](https://stellar.expert/explorer/testnet/tx/d91e9340ebefb15355a8e246e5bef3990d5add166e23c32d9e55666f485be047) | 7/12/2026, 19:39 UTC |

## Contrato principal anterior (28/11 al 3/12/2026)

Contrato: `CBE4RP5RRN7HKZLQKYZKNZFVCGDOFB74JPWGGWSIAUNNLR3R3IUXJ4ZM`
[Ver el contrato en Stellar Expert](https://stellar.expert/explorer/testnet/contract/CBE4RP5RRN7HKZLQKYZKNZFVCGDOFB74JPWGGWSIAUNNLR3R3IUXJ4ZM)

Lo usó la app hasta el 3/12/2026. Sumaba todo lo que salió de las auditorías. Los cambios sensibles van en dos pasos con un día de aviso, se puede cambiar el administrador y el tesoro, moderar una obra corta los pagos sobre ella, un artista puede salir de una muestra y solo quien fue invitado puede nombrar una sala.

**Código verificado.** El código publicado en este repo es el que corre en la red, y cualquiera lo puede comprobar.

- Código instalado (sha256): `b20adb9a7ed35042f4637aa59a96048319c920bddc4053b506953ab63301afbd`
- Fuente: commit `08b2773`, archivo [umbral-contrato-src.tar.gz](https://github.com/jfacundoayala/umbral/releases/download/contrato-4/umbral-contrato-src.tar.gz), sha256 `8059190854b0d1c7700ed5b9f838282b2205be900ed526ab845fc13d51a4a295`
- Imagen de compilación: `ghcr.io/jfacundoayala/umbral/stellar-cli@sha256:0aa57a02467a60d940d09e5e008144f158b924e83c34051aa3ad139391ba3eda`
- Resultado: [Verified, 42593 bytes](https://github.com/jfacundoayala/umbral/actions/runs/46139902038). Se repite con el flujo [verificar-contrato](../.github/workflows/verificar-contrato.yml).

| Acción | Quién firma | Detalle | Comprobante |
|---|---|---|---|
| Instalar el código del contrato | UMBRAL | Código `b20adb9a…afbd` | [9df9fb80…](https://stellar.expert/explorer/testnet/tx/9df9fb80babb57971ea9c78b5e148b1d952431a679c976902f883b8d2089a7b0) |
| Desplegar el contrato | UMBRAL | Artista 80%, UMBRAL 20%, aviso de 1 día | [165c04fd…](https://stellar.expert/explorer/testnet/tx/165c04fd1a2e3c854766b8cf064156ede238350460574b09628e5c46ae524368) |
| Fijar precios en USDC | UMBRAL | Exponer una obra 2, continuar 1 | [d111d69b…](https://stellar.expert/explorer/testnet/tx/d111d69b53f8b35ab5ba39c6ee213061d35fcc6427e4d440625cad3e72d8be08) |
| Fijar precios en XLM | UMBRAL | Exponer una obra 20, continuar 10 | [c1a7822d…](https://stellar.expert/explorer/testnet/tx/c1a7822d48d82b3bfa5679a1e5253320aa069b702b36f9ed77ea17290ef2594e) |

Algunos ejemplos de ese contrato.

| Qué | Comprobante |
|---|---|
| Exponer "Entre raíces" | [9ccd61bd…](https://stellar.expert/explorer/testnet/tx/9ccd61bdfb2ca965202c59fe25570890a5e815f4a0f53abd0011a4d6925408bd) |
| Dejar una huella sobre "Entre raíces" (80% a quien la hizo) | [3d5f7440…](https://stellar.expert/explorer/testnet/tx/3d5f74409bef45528dc5a40618fafbc708537e4f77a93187460414b3cbe8e141) |
| Exponer "La sopa paraguaya de Mirta" | [dec14e22…](https://stellar.expert/explorer/testnet/tx/dec14e22f5892a078e569e91bc490d453ce087f07ea6508bdea6adcfd755353c) |
| Una sala abre su fondo y registra a quien llega | [d9856b0d…](https://stellar.expert/explorer/testnet/tx/d9856b0d51ed840e6a799c5d830a2977820f9b6d1a08eff634d57e63ecdde86d) |
| Obra de quien la sala registró, con el sello "Estuve ahí" | [8eaeda71…](https://stellar.expert/explorer/testnet/tx/8eaeda7130d705391cc0fa7241ae81b427231446d4dae947951a85f5e218a1f8) |

## Contrato de monedas anterior (28/11 al 3/12/2026)

Contrato: `CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4`
[Ver el contrato en Stellar Expert](https://stellar.expert/explorer/testnet/contract/CCBMAJDXWRI56O2L744KQ74XQ4F5IVWZPO4T5Q3NVZFJXA5QU7DRI3H4)

Es el segundo contrato. Emite una moneda única por persona y por UMBRAL ABIERTO, que no se transfiere. Lee del contrato principal quién es el museo de cada sala y a quién registró. Cómo funciona en [contrato.md](contrato.md#contrato-de-los-nft-estuve-ahí).

- Código instalado (sha256): `fa2d22bdc75c9d6e3a994b4ca2147f530c26c939d0517e333054db9dfd3c817a`

| Acción | Quién firma | Detalle | Comprobante |
|---|---|---|---|
| Instalar el código del contrato | UMBRAL | Código `fa2d22bd…817a` | [1870dd95…](https://stellar.expert/explorer/testnet/tx/1870dd951bfeee42643edb74c730b7d30108dd5a4a225f83b97acdd4658e2cde) |
| Desplegar el contrato | UMBRAL | Unido al contrato principal `CBE4RP5R…J4ZM` | [d5f1b6eb…](https://stellar.expert/explorer/testnet/tx/d5f1b6eb33ed7ab9c0047867c245ce7276d3de2db5a47cf6b7f36ac9d5c66a27) |

Hay 7 ejemplos (6 UMBRAL ABIERTO y la Bienal) con 29 monedas emitidas, que se ven en [Exposiciones](https://umbralmuseo.vercel.app/#/exposiciones). Cada uno lo habilita UMBRAL con su nombre y su tema, y cada moneda la emite el museo de la sala a alguien que la sala registró.

| Ejemplo (primer nombre) | Tema de la moneda | Habilitación (UMBRAL) | Una moneda emitida (museo) |
|---|---|---|---|
| Ejemplo: esculturas a cielo abierto | escultura | [201f0c00…](https://stellar.expert/explorer/testnet/tx/201f0c004a28f055b1eae54c92acc1ffb6f855cfe82d49fa89345c462a018e08) | [ea9bb875…](https://stellar.expert/explorer/testnet/tx/ea9bb875bafa255d3d6758c88e79080e9414d7a23c3f1e02d938a2c64e30960e), la primera |
| Ejemplo: noche de cámaras y radio | camara | [a529b70a…](https://stellar.expert/explorer/testnet/tx/a529b70a53986cf7007eaa13bd2edd887511d13cac174f388d74d31a6e22f11c) | [8748c8e9…](https://stellar.expert/explorer/testnet/tx/8748c8e981c81485e00ee68ccfd93dd7686216a237ba5f5859306eb1484d765e) |
| Ejemplo: fósiles y meteoritos | fosil | [2654fca8…](https://stellar.expert/explorer/testnet/tx/2654fca8556ba99f051e5dfec4e91a988e16a4c8140ac8d7884a6d03a814814c) | [ddca38a2…](https://stellar.expert/explorer/testnet/tx/ddca38a2ac707d3e040d9e28767c2e25497461b2dea16617ca4833c0abfa1b9d) |
| Ejemplo: pintura chaqueña | pintura | [57b29514…](https://stellar.expert/explorer/testnet/tx/57b2951436f8690f2c2f87373ed6056d2a9be02c10bf066fef3a0b24b46efd16) | [7b41e1d0…](https://stellar.expert/explorer/testnet/tx/7b41e1d08922982d9d838d6afa8d157bd57ca039b8ff628cf5f200cb23b752a9) |
| Ejemplo pensado para la Bienal: tallar en vivo | bienal | [2138af06…](https://stellar.expert/explorer/testnet/tx/2138af0671fd1c98db9b7217cf702b666b577c95a3f5ba1b9ad031c307472f6a) | [57490abe…](https://stellar.expert/explorer/testnet/tx/57490abe63802420c36125cca6c99dd21b95ef015d193785bf355058c89125ae) |
| Ejemplo pensado para el Museo del Hombre Chaqueño: manos del monte | vasija | [7b8e4646…](https://stellar.expert/explorer/testnet/tx/7b8e46460e591e927db981f68eff9ea514d037dcc1134d834666cb44fed17e41) | [9a7f12e2…](https://stellar.expert/explorer/testnet/tx/9a7f12e2580d17fda744e6a9e3e8a01eab905b59bbe4143757b2f47dffc43567) |
| Ejemplo pensado para una galería: grabado y estampa | grabado | [3e4a7836…](https://stellar.expert/explorer/testnet/tx/3e4a783662a99706b151178c514818acd3231831216f979aeff15f0513c60fb4) | [c3eb2838…](https://stellar.expert/explorer/testnet/tx/c3eb283807b54bc09321dadba24262136ba691d4a1155b8c0401fc735362b120) |

Después se renombraron los 4 primeros UMBRAL ABIERTO para mostrar a qué museo de Resistencia apunta cada uno. Los 3 últimos se habilitaron directamente con su nombre. Los ejemplos son de la red de pruebas, pensados para esos lugares.

| Nombre nuevo | Tema | Renombre (UMBRAL) |
|---|---|---|
| Ejemplo pensado para el MUSEUM: esculturas a cielo abierto | escultura | [833cfbad…](https://stellar.expert/explorer/testnet/tx/833cfbade19070900e57d833262207cb192deac052cc8458653a34d52ccc79b8) |
| Ejemplo pensado para el Museo de Medios: cámaras y radio | camara | [2067b173…](https://stellar.expert/explorer/testnet/tx/2067b1730b374dd82e14f291b7851c1b72439e58a93ae082b84fb68025fd9ce7) |
| Ejemplo pensado para el Museo de Ciencias Naturales: fósiles | fosil | [68926e30…](https://stellar.expert/explorer/testnet/tx/68926e306b8d3109c7fa4442f18f92ffed9e294f85c6d1dbfde061e42484a668) |
| Ejemplo pensado para el MUBA: pintura chaqueña | pintura | [0f8530cd…](https://stellar.expert/explorer/testnet/tx/0f8530cdff0337016134c806e71dc23305a9fe5f0db930fdad85797ada0d5aa6) |
| Ejemplo pensado para el Museo de Ciencias Naturales: el monte y sus sonidos (segundo cambio de nombre) | fosil | [eb63e639…](https://stellar.expert/explorer/testnet/tx/eb63e639ef3de70c99d19a679811cc21ab955a8dbe2df82c6afc1713b431ac88) |

Después hubo dos cambios más. El 28/11 a las 22:32, la sala del primer ejemplo pasó a ser "Ejemplo pensado para el Archivo Histórico: cartas de puertas abiertas", con tema archivo (tx 60a5370a…), porque el Instituto de Cultura del Chaco no es un museo. Y el ejemplo de la galería pasó a ser el del Museo Histórico Ichoalay. Cada moneda guarda el nombre que tenía su UMBRAL ABIERTO cuando se emitió. Por eso, en Stellar Expert, los Nº 1 a 5 dicen "pensado para el MUSEUM: esculturas a cielo abierto" y los Nº 26 a 29 dicen "una galería: grabado", y la web los muestra con el nombre actual de su sala.

Las 29 monedas se volvieron a emitir en el contrato de monedas actual, y los enlaces de abajo abren la moneda con ese número en él. Cada moneda tiene su página pública en la web, con el nombre del anfitrión en el borde, su UMBRAL ABIERTO, la sala que la emitió, la fecha y el enlace a la colección de quien la recibió. Se ven sin billetera.

| Ejemplo | Monedas |
|---|---|
| Ejemplo pensado para el MUSEUM: esculturas a cielo abierto | [Nº 1](https://umbralmuseo.vercel.app/#/sello/1) · [Nº 2](https://umbralmuseo.vercel.app/#/sello/2) · [Nº 3](https://umbralmuseo.vercel.app/#/sello/3) · [Nº 4](https://umbralmuseo.vercel.app/#/sello/4) · [Nº 5](https://umbralmuseo.vercel.app/#/sello/5) |
| Ejemplo pensado para el Museo de Medios: cámaras y radio | [Nº 6](https://umbralmuseo.vercel.app/#/sello/6) · [Nº 7](https://umbralmuseo.vercel.app/#/sello/7) · [Nº 8](https://umbralmuseo.vercel.app/#/sello/8) · [Nº 9](https://umbralmuseo.vercel.app/#/sello/9) |
| Ejemplo pensado para el Museo de Ciencias Naturales: el monte y sus sonidos | [Nº 10](https://umbralmuseo.vercel.app/#/sello/10) · [Nº 11](https://umbralmuseo.vercel.app/#/sello/11) · [Nº 12](https://umbralmuseo.vercel.app/#/sello/12) |
| Ejemplo pensado para el MUBA: pintura chaqueña | [Nº 13](https://umbralmuseo.vercel.app/#/sello/13) · [Nº 14](https://umbralmuseo.vercel.app/#/sello/14) · [Nº 15](https://umbralmuseo.vercel.app/#/sello/15) |
| Ejemplo pensado para la Bienal: tallar en vivo | [Nº 16](https://umbralmuseo.vercel.app/#/sello/16) · [Nº 17](https://umbralmuseo.vercel.app/#/sello/17) · [Nº 18](https://umbralmuseo.vercel.app/#/sello/18) · [Nº 19](https://umbralmuseo.vercel.app/#/sello/19) · [Nº 20](https://umbralmuseo.vercel.app/#/sello/20) · [Nº 21](https://umbralmuseo.vercel.app/#/sello/21) |
| Ejemplo pensado para el Museo del Hombre Chaqueño: manos del monte | [Nº 22](https://umbralmuseo.vercel.app/#/sello/22) · [Nº 23](https://umbralmuseo.vercel.app/#/sello/23) · [Nº 24](https://umbralmuseo.vercel.app/#/sello/24) · [Nº 25](https://umbralmuseo.vercel.app/#/sello/25) |
| Ejemplo pensado para una galería: grabado y estampa | [Nº 26](https://umbralmuseo.vercel.app/#/sello/26) · [Nº 27](https://umbralmuseo.vercel.app/#/sello/27) · [Nº 28](https://umbralmuseo.vercel.app/#/sello/28) · [Nº 29](https://umbralmuseo.vercel.app/#/sello/29) |

Los anfitriones y las personas son de ejemplo. Los ejemplos son de la red de pruebas, pensados para esos lugares.

## Contratos más antiguos

Siguen en la red con sus comprobantes, pero la app ya no los usa. El tercero, `CAQP7FGUBFA4RLDAZDLW4J4WVWIKJBBZZ72VRY4FHD2WP4VQIHMLB755`, fue un ensayo del contrato principal anterior.

### Segundo contrato (27/11/2026)

Contrato: `CBPXN2SA3RPEUXQIOSWVBSQQ2ENJCZWT2E4ZPUEG3SR34RMANEMFV3TP`
[Ver el contrato en Stellar Expert](https://stellar.expert/explorer/testnet/contract/CBPXN2SA3RPEUXQIOSWVBSQQ2ENJCZWT2E4ZPUEG3SR34RMANEMFV3TP)

Es el segundo contrato. El primero, `CCFQDRBGXVE4EIXZMBKA4GXXJV3BV6IZNSNXLPJHTDKEGN3SYYIW4N66`, sigue en la red con sus comprobantes, pero la app ya no lo usa. El segundo suma los arreglos de la auditoría: la firma del artista vale solo para la muestra exacta que vio, el museo puede retirar lo que no se usó del fondo y el administrador puede actualizar el código.

**28/11/2026: reparto nuevo.** El mismo contrato se actualizó con `actualizar`, que conserva todas las obras, huellas y saldos. Desde ese cambio, quien hizo la obra recibe el 80% y UMBRAL el 20%, también en los apoyos. En una muestra con una sala, UMBRAL se queda con el 30%, la sala con su parte (hasta 40%) y el artista con el resto, nunca menos del 30%. Las transacciones de abajo son anteriores y muestran el reparto 70/30 de ese momento.

| Acción | Quién firma | Detalle | Comprobante |
|---|---|---|---|
| Instalar el código nuevo y actualizar el contrato | UMBRAL | Código `54c8d2b3…a105` | [8ce25766…](https://stellar.expert/explorer/testnet/tx/8ce25766157fef6702d69d5ef1a4c00bf132d75c2a452fb29f5f8fe7d74cd3d7) |
| Fijar la parte del artista en 80% | UMBRAL | `parte_autor` = 8000 | [b45ff446…](https://stellar.expert/explorer/testnet/tx/b45ff446aa3fd4473f80c7564dbca120621055e493bffad29fc415f8574abc89) |

Monedas aceptadas:

- USDC de prueba: emisor `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`, contrato del activo `CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA`.
- XLM: contrato del activo `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC`.

Las cuentas (UMBRAL, tesoro, Ana, Beto, Caro y el museo) son de prueba. Compraron su USDC en el mercado de la red de pruebas.

| Acción | Quién firma | Monto | Reparto | Comprobante |
|---|---|---:|---|---|
| Instalar el código del contrato | UMBRAL | — | Código `276f4d85…0fc7` | [b84d586b…](https://stellar.expert/explorer/testnet/tx/b84d586b74837dd636bd9d76dcee533df85e18fabda0247ac3cf768648bfe3bc) |
| Desplegar el contrato | UMBRAL | — | Artista 70%, UMBRAL 30% | [829a5827…](https://stellar.expert/explorer/testnet/tx/829a5827ce40f45b104088a01a9e7e922553b64a61c09b7baa9c1cb67130820d) |
| Fijar precios en USDC | UMBRAL | 2 y 1 USDC | Exponer una obra 2; continuar 1 | [b360fade…](https://stellar.expert/explorer/testnet/tx/b360fade88df293127fd8ca72992e0056bcb17459fdac9e2f1ccc318d4905844) |
| Fijar precios en XLM | UMBRAL | 20 y 10 XLM | Exponer una obra 20; continuar 10 | [3de5b2d8…](https://stellar.expert/explorer/testnet/tx/3de5b2d879308227556ebe756c1895e9d75de58a5c2e528564c6c4aa8165aa91) |
| Exponer una obra | Ana (artista) | 2 USDC | 2 USDC para UMBRAL | [a5837533…](https://stellar.expert/explorer/testnet/tx/a58375336fb73c41f72e904125aaeacf9e408eb38e82e3bfee3512a0c3b11d43) |
| Continuar la obra | Beto | 1 USDC | 0,70 para Ana; 0,30 para UMBRAL | [faae8bd6…](https://stellar.expert/explorer/testnet/tx/faae8bd6772af654545ee66a596b9103154bb6e3e0cdb810f58865885110df47) |
| Continuar la respuesta de Beto | Caro | 1 USDC | 0,70 para Ana; 0,30 para UMBRAL. Beto no cobra | [ab1da7ac…](https://stellar.expert/explorer/testnet/tx/ab1da7acb868a34f8022280a0c1e3c0e1f66576c0efe2d1a5aacaeb08eb33be5) |
| Apoyar la obra | Beto | 1 USDC | 0,70 para Ana; 0,30 para UMBRAL | [f706696f…](https://stellar.expert/explorer/testnet/tx/f706696f07603ad710cfa971c4bfdd5db448e6c52f571b130bd22c2f65cceba5) |
| Continuar pagando en XLM | Caro | 10 XLM | 7 XLM para Ana; 3 XLM para UMBRAL | [ab312b0c…](https://stellar.expert/explorer/testnet/tx/ab312b0c0605682d0ce42b37ff75e365311311ce05cd02fd89009933ba42247c) |
| La artista cobra | Ana | 2,10 USDC | Pasan a su cuenta; su saldo queda en 0 | [2569212d…](https://stellar.expert/explorer/testnet/tx/2569212d4047f4debfa49cdd8b5a596ee470c35861b8dfb1d84e7ae0ae8e1197) |
| El museo abre su sala | Museo | — | Sala creada | [3629939a…](https://stellar.expert/explorer/testnet/tx/3629939a23d67557a2f501005efa5b1025ef1a468048df951b0a6cdb4ccdb0a2) |
| El museo carga el fondo | Museo | 4 USDC | Quedan en el fondo de la sala | [1e317095…](https://stellar.expert/explorer/testnet/tx/1e31709523f59d849073d485e22e6c6bd7ae7467ea1bdee267bda291689e17e0) |
| El museo invita a la artista | Museo | — | Una huella paga para Ana | [49cd3a58…](https://stellar.expert/explorer/testnet/tx/49cd3a580650cddd0b122107ed50dc686599c4efbcab5eec25220b865c1a7ffe) |
| UMBRAL abre la muestra de la sala | UMBRAL | — | 7 días, 20% para la sala | [bd5f3871…](https://stellar.expert/explorer/testnet/tx/bd5f3871b8c3134719a501480b0287ab04a166c7695156a79bfbe65d92d18b9f) |
| La artista acepta la muestra | Ana | — | Firma las fechas y el 20% que vio | [a4348e55…](https://stellar.expert/explorer/testnet/tx/a4348e552781ab5ce262701a59cf0297d3160434aecd98fd4c2e225858d839a5) |
| Obra invitada en la sala | Ana | 2 USDC | Los paga el fondo de la sala, no Ana | [1ea298c9…](https://stellar.expert/explorer/testnet/tx/1ea298c93897431fbf3087c7966c035b66b05685b6a2d1144b47abd376ae04e4) |
| Continuar durante la muestra | Beto | 1 USDC | 0,50 para Ana; 0,20 para el museo; 0,30 para UMBRAL | [23500231…](https://stellar.expert/explorer/testnet/tx/23500231d9134deff73292741f6623859b910c84c44a489b25b30c5cdd43b9a2) |
| El museo cobra su parte | Museo | 0,20 USDC | Pasan a su cuenta | [1addef95…](https://stellar.expert/explorer/testnet/tx/1addef95d1792c30aaaeea31d43224a0f83c94f7b44d9affddd5433ff54b202c) |
| El museo retira lo que no se usó del fondo | Museo | 2 USDC | Pasan a la cuenta del museo; el fondo queda en 0 | [0c2cc774…](https://stellar.expert/explorer/testnet/tx/0c2cc7747443d5a9b45e20008a6545ef52992f820eef7afbf17b768a8850b5f5) |

#### Comprobación posterior

Después de la última transacción consultamos el contrato y las cuentas:

| Qué | Esperado | Leído en la red |
|---|---|---|
| Tesoro de UMBRAL, en USDC | 5,20 más que antes del segundo contrato: 2 + 0,30 + 0,30 + 0,30 + 2 + 0,30 | 10,40 (5,20 del primer contrato + 5,20 de este) |
| Saldo de Ana a cobrar, en USDC | 0,50 (de la muestra) | 0,50 |
| Saldo de Ana a cobrar, en XLM | 7 | 7 |
| Saldo de Beto y de Caro a cobrar | 0: el público no cobra | 0 |
| Saldo del museo a cobrar | 0 (ya cobró 0,20) | 0 |
| Fondo de la sala | 4 − 2 de la obra invitada − 2 retirados = 0 | 0 |
| USDC guardado en el contrato | 0,50 de Ana | 0,50 |
| XLM guardado en el contrato | 7 de Ana | 7 |

El dinero guardado en el contrato coincide exactamente con lo que se debe: saldos a cobrar más fondos de sala (que ahora es 0).

#### Hechas desde la web

La tabla de arriba se hizo con la línea de comandos de Stellar. Estas cuatro se hicieron desde la app, con la prueba de punta a punta (`npm run e2e`, ver [pruebas-e2e.md](pruebas-e2e.md)), el 27/11/2026 a las 22:52 UTC. En cada una la app simula, pide la firma, manda la transacción y espera la respuesta de la red: recién con "salió bien" publica y muestra el comprobante.

Pagan en XLM, con dos cuentas de prueba nuevas: una artista y una persona del público. La obra y la huella de prueba se borraron de la base después; los comprobantes siguen en la red.

| Acción | Quién firma | Qué mostró la app | Comprobante |
|---|---|---|---|
| Exponer una obra con foto | Artista | "Listo, tu obra ya está en la colección." | [7a905a44…](https://stellar.expert/explorer/testnet/tx/7a905a442a3542e1adb2bf7741d92d209235896d540e4967dbf13085478818a9) |
| Continuar la obra | Público | "Listo, tu huella ya está en el hilo de esta obra." | [e5e682c8…](https://stellar.expert/explorer/testnet/tx/e5e682c858cb4f0a4d71758ed9dfd540072d9bb1978db313ae608f4f8d573449) |
| Apoyar la obra | Público | "Gracias: tu apoyo llegó." | [a5323cea…](https://stellar.expert/explorer/testnet/tx/a5323cea9a0206c50a8027f07dfba116991974d7376fe8d6fa3c7dfcc219f2bb) |
| La artista cobra | Artista | Saldo de 10,5 XLM a 0 | [6c09fa05…](https://stellar.expert/explorer/testnet/tx/6c09fa0516a570510a35f1c941924d55e2d4edeaba6723d8a193237165575a33) |

#### UMBRAL ABIERTO, presencial (28/11/2026)

Un museo abre su sala, carga el fondo y registra a una visitante al llegar, que expone "[Estuve en la puerta](https://umbralmuseo.vercel.app/#/obra/1b6a7197a9cd3f4d5f0d27d39cdfe37d042f3344650dd562b54939cac02a5bc6)" sin pagar: la paga el fondo y la obra lleva el sello "Estuve ahí". Se hizo desde la app con dos cuentas de prueba nuevas, pagando en XLM.

| Acción | Quién firma | Monto | Detalle | Comprobante |
|---|---|---:|---|---|
| El museo abre su sala | Museo | — | Sala creada | [e9352afa…](https://stellar.expert/explorer/testnet/tx/e9352afa7c9e4f939678c2d7067cd4389173ce09a018423c21def0af3743b50e) |
| El museo carga el fondo | Museo | 20 XLM | Quedan en el fondo de la sala | [2512746a…](https://stellar.expert/explorer/testnet/tx/2512746a7223c514e085c60b06eae1d760ab615ed682df836e7db7f0afcf4063) |
| El museo registra a quien llega | Museo | — | Escanea el código de la visitante | [e782c0ad…](https://stellar.expert/explorer/testnet/tx/e782c0ad6d3e8c7275d2318af91f37cb987d6c3276500c6b67743271c858b094) |
| La visitante expone su obra | Visitante | 20 XLM | Los paga el fondo de la sala; la obra lleva el sello | [f81e8396…](https://stellar.expert/explorer/testnet/tx/f81e83968ac728b7e934e885878254428577076e9a663ee7cc3375800a8b1da4) |

#### Primera carga de la colección (28/11/2026)

Se hizo en el segundo contrato. Después la colección se volvió a exponer en los contratos siguientes; hoy está en los contratos actuales (ver arriba). Estas obras siguen abiertas para leer.

Dieciocho obras expuestas desde la web, cada una con su foto (y su audio cuando tiene) y 20 XLM. "La sopa paraguaya de Mirta" la expone Lucía P.

| Obra | Expone | Comprobante |
|---|---|---|
| [La sopa paraguaya de Mirta](https://umbralmuseo.vercel.app/#/obra/8d78f8c880d97a97b4cc6127719c086707843d79a933e3b1c59ec3e6753d551b) | Lucía P. | [814c8f44…](https://stellar.expert/explorer/testnet/tx/814c8f44a8792536cc2a830da3f2948ae6a4f7e54be04d159a343ba0a447c20a) |
| [Entre raíces](https://umbralmuseo.vercel.app/#/obra/84dae87eddfb37fb8ec42cd8b82e01ac816e0806f5f44925e2032bb9459e70e5) | Julián Romero | [bf9414b9…](https://stellar.expert/explorer/testnet/tx/bf9414b9fbc126356afbd205f5c5f54ab10f4f1844ae91b91c9a285e56f82e81) |
| [Trama de algodón](https://umbralmuseo.vercel.app/#/obra/3659f7c92201365481b7156ed5a298383a87e1252b75b52af741ed25370cd7e6) | Rosa Benítez | [9a117d3b…](https://stellar.expert/explorer/testnet/tx/9a117d3baf46ccbcdf4dfe83dce8628fca256ec6592400750d367fbef0101f56) |
| [Las voces del Impenetrable](https://umbralmuseo.vercel.app/#/obra/a02fc7a515f3743d7c34c7da2b98c8ea4875672f726ff87f5be25160e3fa2b57) | Martín Ojeda | [53e73c4c…](https://stellar.expert/explorer/testnet/tx/53e73c4c1d090065467ce68a5819a5e6c52f3b177aa4b1a8fc3ad8dc37b008f0) |
| [Frida](https://umbralmuseo.vercel.app/#/obra/a3ea7865bc61ab8657234ed0aaed8de2e39c3d5f43596085c9f808d072016550) | Carla Méndez | [cc36c567…](https://stellar.expert/explorer/testnet/tx/cc36c567d75919251973d9582fa627b36cc592088705ee3b63c23baf91254d2c) |
| [Cestería de palma](https://umbralmuseo.vercel.app/#/obra/73be8241b594c38d7ca9eed03fa2dde34c0563181810c9dad7b9c2973b63bafa) | Ana Galarza | [d1cbaa00…](https://stellar.expert/explorer/testnet/tx/d1cbaa001380cf9c440d846d1aeccb86f3d8301b511ea1841b73ce9a4ebbb595) |
| [Lluvia en el techo de chapa](https://umbralmuseo.vercel.app/#/obra/12175dffb8a0af6949af4a4abd0823e8f016b86ffc555e7dc713014211de5532) | Beatriz Leiva | [5655602f…](https://stellar.expert/explorer/testnet/tx/5655602f72fe052a2f1f9fc5615efd6cec51a5f4130f30cbc87537368af1a68b) |
| [Noche de verano en el barrio](https://umbralmuseo.vercel.app/#/obra/697b592a36591b0c58130e2641aa547193d916b7ff806032dd329cf6c36ff6a2) | Hugo Maidana | [674c1b4b…](https://stellar.expert/explorer/testnet/tx/674c1b4bc2dd47f02d1be6dc372b2f72570f90a4ae1f776558527de63096bcce) |
| [La costanera del Paraná](https://umbralmuseo.vercel.app/#/obra/554e2cd3ff41b6cf65da785d0242dd1075d9f280e248ebd4ca59b1c9dc4e301f) | Valentina Sosa | [5baeb967…](https://stellar.expert/explorer/testnet/tx/5baeb967e3bdb7aeb859301a5b7d46c8ceaf08e5ac5bf29281ec3d20bc16ead8) |
| [La pava de la mañana](https://umbralmuseo.vercel.app/#/obra/58d19220750df68029b6bc94cc4450f1d1201d20fa8cf0632824d1ebf6431504) | Ernesto Duarte | [0ebe5474…](https://stellar.expert/explorer/testnet/tx/0ebe54741f8512896587e010d6c00f849d912e0fafc0c07c508ceb7bde919603) |
| [Carta a quienes todavía no llegaron](https://umbralmuseo.vercel.app/#/obra/609a3c9382621db501214c9174d340a540f48eb50dbf9cc84c853b7258781811) | Victoria Acosta | [f5cbf660…](https://stellar.expert/explorer/testnet/tx/f5cbf6601f19b4c355c3d183a4f8c010fba8e4170bdc04117b2cc4cbc562a350) |
| [Cuando las puertas quedaban abiertas](https://umbralmuseo.vercel.app/#/obra/81a25c9fcaf2eea0093df4c63e3262b19c595745a6b14a3e5777df5f5e2e579a) | Marta Ríos | [50fd81d1…](https://stellar.expert/explorer/testnet/tx/50fd81d15ff8f1b6df45499b5cd92516fd13bf634162588f706ae7fa4e58fbd8) |
| [El río que se mueve](https://umbralmuseo.vercel.app/#/obra/467bc2e4bade846e1f903792c86758080b10abb0d0297b0b8e7990b79cb0f589) | Tomás Aguirre | [9d0726f4…](https://stellar.expert/explorer/testnet/tx/9d0726f41f67c403311770000091125ba506c4fd0239ffb7ed20e3b5e5db7c0b) |
| [Quebracho al atardecer](https://umbralmuseo.vercel.app/#/obra/c8986e17ee839fb2dcd914b3f3573e344d724abbf6e8ecfce7d0ae646f3a09df) | Graciela Ferreyra | [0ac2802a…](https://stellar.expert/explorer/testnet/tx/0ac2802a7ccd0ccff40b0226c1e951964cee2f4dbc5b890bf7a1a7dc0b505856) |
| [Siesta](https://umbralmuseo.vercel.app/#/obra/6d081996f7d5df387359302e297f232b3ace442173b000f36b7137cf2bd396a3) | Pablo Gómez | [91c72dd3…](https://stellar.expert/explorer/testnet/tx/91c72dd3cc7eab91daaf9a6459654b2b9a58ba5baa6bb40350f605918a21bf2c) |
| [Vereda de lapacho](https://umbralmuseo.vercel.app/#/obra/ba3226387ce391d99cc63acc9f902596e936bb4543f37e556cb41ebe05e119cb) | Sofía Ledesma | [50811adb…](https://stellar.expert/explorer/testnet/tx/50811adb7831417409cae2f9e24bfac02096ec826ce45bfb39db3a878c70de1e) |
| [Cianotipo del patio](https://umbralmuseo.vercel.app/#/obra/b763135027f7e38cc8df4d812f6eb1571e968b618e792b5cb8341978b6813710) | Nicolás Vera | [4fa9d904…](https://stellar.expert/explorer/testnet/tx/4fa9d904bff26ce7234f5873afdc1cdef5dcd0619d57e176e1ac00693f13b147) |
| [Guarda del mediodía](https://umbralmuseo.vercel.app/#/obra/004c75547fd4f26a7525eccc1cdde7f809cfda2153fdea6616d2ec5be3b7e266) | Inés Cabrera | [f89c8954…](https://stellar.expert/explorer/testnet/tx/f89c8954dac8b3fde8a9c0d66b31bcf7abb3cb767285d6e543c8791800ab21ac) |

##### Huellas y apoyos

Pagados en la red de pruebas desde varias cuentas, a través de la app.

| Obra | Qué | Dónde | Comprobante |
|---|---|---|---|
| Entre raíces | Huella de Elena | continúa la obra | [af642a4a…](https://stellar.expert/explorer/testnet/tx/af642a4aea6357b20aedc74944e83c3dc3fcc9288f2df9717469ae9aab21eecf) |
| Entre raíces | Huella de Mateo | continúa a Elena | [1ac916d1…](https://stellar.expert/explorer/testnet/tx/1ac916d1ef04b0c26332a737cc438b3a7ad716acb33323db9f941cb5d2bf8b4e) |
| Entre raíces | Huella de Valentina | continúa la obra | [8f674e63…](https://stellar.expert/explorer/testnet/tx/8f674e63d4f2793585aae714821ebf16c287e68d7a47fc9d946da058673a8347) |
| Entre raíces | Huella de Rocío | continúa a Mateo | [a8fbbcc9…](https://stellar.expert/explorer/testnet/tx/a8fbbcc9ec828bd77b772598cbb5a636c874a0a8cbab94a88e8d3c2f8c22f2aa) |
| Entre raíces | Huella de Joaquín | continúa la obra | [2fd81567…](https://stellar.expert/explorer/testnet/tx/2fd81567e937084585f27a05abd1b42b06ea20385dfe785302bc8de0ef52bd1f) |
| Entre raíces | Apoyo de 5 XLM | a la obra | [10be5e3a…](https://stellar.expert/explorer/testnet/tx/10be5e3aa892fb2b03f325cec54c7b93a66085806a990a16be1c7e4bafa75894) |
| Trama de algodón | Huella de Marta | continúa la obra | [79360440…](https://stellar.expert/explorer/testnet/tx/79360440aa916e10f1e86b0af011ce4cb13b813925f368b6c600fef72fa11c2a) |
| Trama de algodón | Huella de Lautaro | continúa a Marta | [f55af8dd…](https://stellar.expert/explorer/testnet/tx/f55af8dd9512cd5ed13c3a66412fbb58f1009fef656ab54fce544faa149832c1) |
| Trama de algodón | Huella de Sofía | continúa la obra | [a153bc2d…](https://stellar.expert/explorer/testnet/tx/a153bc2dfec5af7ed3c09475c803c14a01f1ef5f0e98bac5d3a02a882803090e) |
| Trama de algodón | Huella de Gonzalo | continúa a Sofía | [f081241f…](https://stellar.expert/explorer/testnet/tx/f081241f94dcec7fe1a236017e7f2a1aa0cc9d463c479a27a23e3dad429938ec) |
| Trama de algodón | Huella de Ana | continúa a Gonzalo | [dc844075…](https://stellar.expert/explorer/testnet/tx/dc844075484decbf3339020420a39c58d0b6e8c610d0997b2552e086a35a536c) |
| Las voces del Impenetrable | Huella de Ramiro | continúa la obra | [68e60264…](https://stellar.expert/explorer/testnet/tx/68e60264475bf160a2a4c66a3a9178eec6e6fd381cefa95a963f7414ac66f665) |
| Las voces del Impenetrable | Huella de Luz | continúa a Ramiro | [319502c1…](https://stellar.expert/explorer/testnet/tx/319502c1b49d09bf3c98b383a037a1d579ecee1187e4b244728d88849b3f4302) |
| Las voces del Impenetrable | Huella de Ramiro | continúa a Luz | [bf5355cf…](https://stellar.expert/explorer/testnet/tx/bf5355cfff53930bc0e949feb551336624a68cf1e82d1b106bae7f7de3cd4975) |
| Las voces del Impenetrable | Huella de Carla | continúa la obra | [49c6fdea…](https://stellar.expert/explorer/testnet/tx/49c6fdea4b5d9406d081892ef697d11c26d5474fcd561784ca944b10788f4b21) |
| Frida | Huella de Nico | continúa la obra | [9d300be2…](https://stellar.expert/explorer/testnet/tx/9d300be229e85033f4f36dbd6f1e3e568643a42d9d40ee394bea212330d9f194) |
| Frida | Huella de Belén | continúa a Nico | [8118db59…](https://stellar.expert/explorer/testnet/tx/8118db594f402ee8a10d4605fdee9ee49d5a3c066652a252f538d2f1a85ff2df) |
| Frida | Huella de Tomás | continúa la obra | [86e2e990…](https://stellar.expert/explorer/testnet/tx/86e2e99015e3b88ad29ee050fb2159add72c500001640f6044ed9f1f73527712) |
| Frida | Huella de Paula | continúa la obra | [f5b3c0a3…](https://stellar.expert/explorer/testnet/tx/f5b3c0a3ed8e77f11010624b4f4fba022a4d947d23191379859e9e21759d57dc) |
| Frida | Huella de Mica | continúa a Paula | [3a6df8ee…](https://stellar.expert/explorer/testnet/tx/3a6df8ee96071d28b0524910ca268f32616ad184982e5c643a5c5b0eedf8bb6d) |
| Frida | Apoyo de 3 XLM | a la obra | [c9fff56a…](https://stellar.expert/explorer/testnet/tx/c9fff56a6c8c793c7165a9c42cd3400e5ec94429cc4cfe02b5e5bb5c3033c238) |
| Cestería de palma | Huella de Teresa | continúa la obra | [56ac9662…](https://stellar.expert/explorer/testnet/tx/56ac9662660858a0df415c1d1320029144f66641fdb6bbaa86cb907cee796e79) |
| Cestería de palma | Huella de Julieta | continúa a Teresa | [cbf97880…](https://stellar.expert/explorer/testnet/tx/cbf978803968ba6ed56d7499be5e5f170669464d1430f3b6d74c42beda2d64d5) |
| Cestería de palma | Huella de Teresa | continúa a Julieta | [87bcf58c…](https://stellar.expert/explorer/testnet/tx/87bcf58ce8f073cbfdd74b6882fa8813a606a352c5196c2b7137c4ac88d038d4) |
| Cestería de palma | Huella de Martín | continúa la obra | [6d95a13a…](https://stellar.expert/explorer/testnet/tx/6d95a13af492920e88926270c30953fbe57e9ccce3fbcd6fc4fe4a92f56cdad8) |
| Lluvia en el techo de chapa | Huella de Carolina | continúa la obra | [cc817c2e…](https://stellar.expert/explorer/testnet/tx/cc817c2e70a7ec2668d9e64f7b2352ff5d3ed90f6d0c53d1b938d672cbea330e) |
| Lluvia en el techo de chapa | Huella de Diego | continúa a Carolina | [ba54ce0e…](https://stellar.expert/explorer/testnet/tx/ba54ce0ea783d67e06db729ad553eaee123a8bdceb1ba0db75028134587afe10) |
| Lluvia en el techo de chapa | Huella de Flor | continúa la obra | [dffbbf00…](https://stellar.expert/explorer/testnet/tx/dffbbf00e81b94ba1f4ff8d5f367463292bdf57556c2e6b61ad99798f9b36931) |
| Noche de verano en el barrio | Huella de Pablo | continúa la obra | [3b1ac5c5…](https://stellar.expert/explorer/testnet/tx/3b1ac5c55eab75d5929437a841e592d686a9d87e7c9b32f10ba4b892193812a5) |
| Noche de verano en el barrio | Huella de Inés | continúa a Pablo | [6da0a035…](https://stellar.expert/explorer/testnet/tx/6da0a03538e5e0dbfd5072a6371cd9a2cd8f87cb527ea518cc35980c9d9b358b) |
| Noche de verano en el barrio | Huella de Lucas | continúa la obra | [4ce89c34…](https://stellar.expert/explorer/testnet/tx/4ce89c34f57fccbdb7238ab64d16234528179f95677184fd1ce7579fcc2d744a) |
| La costanera del Paraná | Huella de Agustina | continúa la obra | [1d9ffbfe…](https://stellar.expert/explorer/testnet/tx/1d9ffbfe087f2b351b0ec859d14573a46f82984391fd5fbd9c279b2cf9ab7dbf) |
| La costanera del Paraná | Huella de Martín | continúa a Agustina | [3d0fd2c8…](https://stellar.expert/explorer/testnet/tx/3d0fd2c8775a64775187fdbd6c83bbc08cbcd6df3f186e05dd4a3929ebcadde0) |
| La pava de la mañana | Huella de Sergio | continúa la obra | [304f628f…](https://stellar.expert/explorer/testnet/tx/304f628f1ee819b5ea21532157f21a2c3cbaaf46d972894ae286960dc7e3a737) |
| La pava de la mañana | Huella de Lorena | continúa a Sergio | [73b65158…](https://stellar.expert/explorer/testnet/tx/73b65158005519073a9df03cebe3c351933ae5e7a65a01b73276fafaf3b22004) |
| La pava de la mañana | Huella de Sergio | continúa a Lorena | [c38f79bf…](https://stellar.expert/explorer/testnet/tx/c38f79bfb537503ed94d3432d2cbb2e0f5296ddb1ce15ef0be1b424e3111320a) |
| Carta a quienes todavía no llegaron | Huella de Isabel | continúa la obra | [486764c5…](https://stellar.expert/explorer/testnet/tx/486764c5bbd75f0540763ce170f313b4653bf8663d479445e4abe1f62a8a38ee) |
| Carta a quienes todavía no llegaron | Huella de Franco | continúa a Isabel | [0a1417c6…](https://stellar.expert/explorer/testnet/tx/0a1417c620fdaada6f81900a72ba689a7075ffffa5d0f5aaa72153b2520f7629) |
| Carta a quienes todavía no llegaron | Huella de Julia | continúa la obra | [ec8653f0…](https://stellar.expert/explorer/testnet/tx/ec8653f02818bda169d8ebe82b2ee09e8e968bff6777c68884dda10479bf9dcf) |
| Cuando las puertas quedaban abiertas | Huella de Ricardo | continúa la obra | [a1d7d189…](https://stellar.expert/explorer/testnet/tx/a1d7d18983018478c1e17de0165d02b2e4dfffb9b593042726fc86e95a7bf50c) |
| Cuando las puertas quedaban abiertas | Huella de Camila | continúa a Ricardo | [72067454…](https://stellar.expert/explorer/testnet/tx/7206745432d16a684dca71b61c476ef65ce69c3d66bb233303d9056ce83d2de0) |
| La sopa paraguaya de Mirta | Huella de Graciela | continúa la obra | [effef484…](https://stellar.expert/explorer/testnet/tx/effef484c847363e9a2a4595e6a53f312d3e272c1e4dedf8d27def2a67f7090d) |
| La sopa paraguaya de Mirta | Huella de Hernán | continúa a Graciela | [a578e5ae…](https://stellar.expert/explorer/testnet/tx/a578e5ae758e1a2c09f9805f57c136132f5ce64b4043b8ad5574b4a2094863e2) |
| La sopa paraguaya de Mirta | Huella de Silvia | continúa a Hernán | [4f613206…](https://stellar.expert/explorer/testnet/tx/4f613206b071eb4be3d4324302a53f452f5dcf6bb48e43a80a84a086a20df70a) |
| La sopa paraguaya de Mirta | Huella de Omar | continúa la obra | [51720e78…](https://stellar.expert/explorer/testnet/tx/51720e7860a9fc79dc4f5525a364d7c3ef1285b8674a499e310ea539aa7b9be2) |
| La sopa paraguaya de Mirta | Huella de Rosa | continúa la obra | [4e453b7b…](https://stellar.expert/explorer/testnet/tx/4e453b7ba153309addb9be1870536f22eeb1a1d991efb1198e3dfd54b4763911) |
| El río que se mueve | Huella de Lautaro | continúa la obra | [7749e322…](https://stellar.expert/explorer/testnet/tx/7749e322edab6f7a80c542c2ef8664cf8461690c8e91c3abc439e81bcfdc65e1) |
| El río que se mueve | Huella de Mariana | continúa la obra | [a126b438…](https://stellar.expert/explorer/testnet/tx/a126b438edfa8d94726bca3653c800690a50f5b1b9beadf12fe9ca638b9de414) |
| El río que se mueve | Huella de Ramón | continúa la obra | [f74d30d7…](https://stellar.expert/explorer/testnet/tx/f74d30d7b41a0b6fa22ae7572d502be8d32a9c05ec45e274063aaff82848f864) |
| Quebracho al atardecer | Huella de Darío | continúa la obra | [9c065c1d…](https://stellar.expert/explorer/testnet/tx/9c065c1d2cba006162cc306bb5c00e9208005fb54212588ac1443d76444bf97a) |
| Quebracho al atardecer | Huella de Abril | continúa la obra | [60de325c…](https://stellar.expert/explorer/testnet/tx/60de325cea67c0dcaba150db239c06d8bb18a47c84f918794e780a49ab0e8151) |
| Quebracho al atardecer | Huella de Silvia | continúa la obra | [1c07ebc7…](https://stellar.expert/explorer/testnet/tx/1c07ebc7174ee8416e32f6fa4117817bf07b655b8549e1b19eb4b19f9e1b99c7) |
| Quebracho al atardecer | Huella de Joaquín | continúa la obra | [65138ecd…](https://stellar.expert/explorer/testnet/tx/65138ecd6ef2b3067248527cbe643b4e5412710139c83460cec15b20adb3d9a7) |
| Siesta | Huella de Carolina | continúa la obra | [7ba401a4…](https://stellar.expert/explorer/testnet/tx/7ba401a40e6209adfc403eff14598922a221237dd09f7cf58789f69f92063bf0) |
| Siesta | Huella de Gustavo | continúa la obra | [647a9139…](https://stellar.expert/explorer/testnet/tx/647a9139cd68f705909f732f443fcedf7ee68d6ec17240acc6a3aa50b100132e) |
| Siesta | Huella de Micaela | continúa la obra | [99047c86…](https://stellar.expert/explorer/testnet/tx/99047c8622bf67b250a90af509f4837b6efe021954443aa04e4f0597bce05ae1) |
| Siesta | Apoyo de 2 XLM | a la obra | [7fb45eb5…](https://stellar.expert/explorer/testnet/tx/7fb45eb5cec53bd5020c10ed0af3794695e081744410772f4901d3f8403cfd1b) |
| Vereda de lapacho | Huella de Valeria | continúa la obra | [8b99b9e2…](https://stellar.expert/explorer/testnet/tx/8b99b9e2317660751312a414082c0be0741233cc6bcde2ebeeb620d2111017ab) |
| Vereda de lapacho | Huella de Federico | continúa la obra | [0f70a15c…](https://stellar.expert/explorer/testnet/tx/0f70a15c4db4733a37a45012aee6f3830bf4e3cc97b0ad7245bb46bebf40b1e5) |
| Vereda de lapacho | Huella de Luz | continúa la obra | [81521ef0…](https://stellar.expert/explorer/testnet/tx/81521ef021478ccfcf6424396af58356b0ad525c287c88e52db9541cf74132dc) |
| Cianotipo del patio | Huella de Ana | continúa la obra | [e4ec045a…](https://stellar.expert/explorer/testnet/tx/e4ec045a9c7e8ec5de68eb6158cb8eecfb5e72b958d76c097de7dbe76c90f5a1) |
| Cianotipo del patio | Huella de Tobías | continúa la obra | [fdca7576…](https://stellar.expert/explorer/testnet/tx/fdca75760628d46c3f86d4b5c7bb67c91411f156ad3899a007277b1c5a2131b2) |
| Guarda del mediodía | Huella de Norma | continúa la obra | [72740694…](https://stellar.expert/explorer/testnet/tx/727406947578bc1820c8f27770f5f23f46c2a267751e185cd8bc3f8a89e62ce1) |
| Guarda del mediodía | Huella de Camila | continúa la obra | [5f3fc709…](https://stellar.expert/explorer/testnet/tx/5f3fc7096f8dd49f9e569884c54d29d147d0c31bffabd8fdaa30dd69b8636e58) |
| Guarda del mediodía | Huella de Héctor | continúa la obra | [8fa5719d…](https://stellar.expert/explorer/testnet/tx/8fa5719d0c348560897a7d41666c4338d175d0918ee6d29c588b5a8ecf9a657a) |

##### Versiones reemplazadas

La descripción entra en el código firmado y no se puede editar: para cambiar un texto hay que volver a exponer la obra. Estas versiones anteriores quedan fuera de la página Obras.

- Primera tanda de la Colección 001: [9ee8bab1…](https://umbralmuseo.vercel.app/#/obra/9ee8bab1aef222423dba5e444dac6711e53710ebc06697f56acf1eb9d28164ab), [457b0aad…](https://umbralmuseo.vercel.app/#/obra/457b0aaddfdb36c9c288b760bc240282d74bab68443220467dc5d1c15fa975a4), [fc3d8585…](https://umbralmuseo.vercel.app/#/obra/fc3d85853f491e1f4aacd69afbf9a590ecfc52c50d86bd1af1b5c3ee5bf65070), [eaf89619…](https://umbralmuseo.vercel.app/#/obra/eaf896193daf133b4eab573a41b76d7162b2f5b18cd2030804e82879b6d4bb35), [f64ef3f9…](https://umbralmuseo.vercel.app/#/obra/f64ef3f9c42005a7ead7efbe2c1421ca50bb6572851338da6e5d7daad2a554dd), [6ba5e569…](https://umbralmuseo.vercel.app/#/obra/6ba5e56940b74c80c20dfde1df1091e0cb25b9d723afede8f28782641eaa269e).
- Segunda tanda de la Colección 001 (con sus huellas): [e11edfb7…](https://umbralmuseo.vercel.app/#/obra/e11edfb7b8f6b72e5f3f6cd7f48e85229cf3dd5eef60825f999586ffa6d0f607), [a785e3e7…](https://umbralmuseo.vercel.app/#/obra/a785e3e70f00ab0f7670ca1d832455b987078b09798ccf7361d2fbdd905f64a9), [9710b66b…](https://umbralmuseo.vercel.app/#/obra/9710b66b5cd43c637d5ea76c726c13fbfe0ab13abec925fb92cc66f2595bd26a), [7f1d2afb…](https://umbralmuseo.vercel.app/#/obra/7f1d2afb74b440ee4ff3c07ee3af6e7643add9823601455936a5a6c99a5e27d5), [6814681e…](https://umbralmuseo.vercel.app/#/obra/6814681e44916030685330cde2bec8e03354a661130690b888ec9c3d43806095).
- Tercera tanda: Voces con audio y las seis obras sonoras y escritas: [18774dce…](https://umbralmuseo.vercel.app/#/obra/18774dce94bbdd3701b37ba8490b4befe20f68c2b07c7aea0e72498f20e6350b), [e013d989…](https://umbralmuseo.vercel.app/#/obra/e013d989a30ef9637144aea6e21883c37a39fb4c80af3ffe77f48123df0cef44), [907d8a60…](https://umbralmuseo.vercel.app/#/obra/907d8a6090bb14313690f49b2f66b30989387a6c9761d89393046db4a6be2424), [d89a5ac5…](https://umbralmuseo.vercel.app/#/obra/d89a5ac5d501fbe5293b20b82d6f73fee2acdfff49809ce0c38e69116b1499a1), [34886974…](https://umbralmuseo.vercel.app/#/obra/3488697455c610e91b9b48d3e16fa52173bb3891696b4243530e3cc95f444e21), [7650c56e…](https://umbralmuseo.vercel.app/#/obra/7650c56e4291f0ab9da34f0417aab259ab161cb137c88872f2cb07af98588d9b), [33656a1b…](https://umbralmuseo.vercel.app/#/obra/33656a1ba6684df7d5d7e8218917d3b1660d9a007f30c8c4e4e6bbd4301d869c).
- Cuarta tanda: Lluvia, Costanera y Pava con tapa nueva (con sus huellas): [de9f1d60…](https://umbralmuseo.vercel.app/#/obra/de9f1d6046fbb3531c9c8f046cf39fa901157932584c6ae2b63d40ccc179b912), [c2718482…](https://umbralmuseo.vercel.app/#/obra/c2718482c1b2a223252a64beacd1968826ae90bc96910c6b55fbf55ac73a7e72), [9da2e812…](https://umbralmuseo.vercel.app/#/obra/9da2e812e6aa6c03814a44efcdd63bcad3b589758dd8fc0ffd52dd793f1e2094).
- La obra con sello anterior, con la tapa de anillos: [12541274…](https://umbralmuseo.vercel.app/#/obra/12541274d348295d720da7108ba583c63f1fdb4314a415f04b3c487dc9c0e4ac).

## Lo que no está en esta lista

- Una acción rechazada (por ejemplo, continuar una huella retirada): está cubierta por las pruebas automáticas, no por una transacción.
