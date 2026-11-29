// Recorridos de una persona que entra a UMBRAL. Solo leen: no firman, no pagan y no escriben en la base.
import { expect, test, type Page } from "@playwright/test";

const ENTRE_RAICES = "f23f895aa98d356b2870ec370e2b17d47ef7558592d2d7bc7a1ba13d9958b420";
const CON_SELLO = "bd8d882f1fc3826cfdba82c3adc983be0bcd622085b5133adf6bd51acb591ce4";

/** Junta los errores de la consola y de la página; al final de cada prueba tienen que ser cero. */
function vigilar(page: Page) {
  const errores: string[] = [];
  page.on("pageerror", (e) => errores.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errores.push(`console: ${m.text()}`);
  });
  return errores;
}

/** Nada se sale de la pantalla a lo ancho. */
async function sinDesborde(page: Page) {
  const { ancho, ventana } = await page.evaluate(() => ({ ancho: document.documentElement.scrollWidth, ventana: innerWidth }));
  expect(ancho, "la página se sale a lo ancho").toBeLessThanOrEqual(ventana);
}

test("la portada dice qué es UMBRAL y ofrece por dónde seguir", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Dejá tu huella en el arte");
  await expect(page.getByText("El museo donde el arte no termina en la obra.")).toBeVisible();
  await expect(page.getByText("Empezamos en Resistencia, Chaco, la ciudad de las esculturas.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Vengo a mirar/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Tengo un museo o una galería/ })).toBeVisible();
  await sinDesborde(page);
  // Bajar hasta el final: todo lo que aparece al bajar tiene que cargar sin errores.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await expect(page.getByRole("button", { name: /Ver todas las obras/ })).toBeVisible();
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Vengo a mirar lleva a las obras, con la colección completa y sin repetidas", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/");
  await page.getByRole("button", { name: /Vengo a mirar/ }).click();
  await expect(page).toHaveURL(/#\/obras/);
  const tarjetas = page.locator("a.tarjeta");
  await expect(tarjetas.first()).toBeVisible();
  await expect.poll(() => tarjetas.count()).toBeGreaterThanOrEqual(18);
  const destinos = await tarjetas.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(new Set(destinos).size, "hay obras repetidas").toBe(destinos.length);
  // Cada tarjeta se puede leer con lector de pantalla: el enlace tiene texto (la imagen es decorativa, alt vacío).
  const sinTexto = await tarjetas.evaluateAll((as) => as.filter((a) => !a.textContent?.trim()).length);
  expect(sinTexto).toBe(0);
  expect(await page.locator("a.tarjeta img:not([alt])").count(), "imágenes sin atributo alt").toBe(0);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("la ficha muestra la obra, su hilo de huellas y la foto que se da vuelta", async ({ page }, info) => {
  const errores = vigilar(page);
  await page.goto(`/#/obra/${ENTRE_RAICES}`);
  await expect(page.getByRole("heading", { name: "Entre raíces" }).first()).toBeVisible();
  // El hilo: la obra y sus huellas, cada una con nombre accesible.
  const mapa = page.locator("svg.mapa-3d");
  await expect(mapa).toBeVisible();
  await expect.poll(() => mapa.locator("[role=button][aria-label^='Huella de']").count()).toBeGreaterThanOrEqual(5);
  // La foto carga de verdad.
  const foto = page.locator("img.foto");
  await expect(foto).toBeVisible();
  await expect.poll(() => foto.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  // En compu, arrastrar la foto la da vuelta y muestra el dorso con la etiqueta del museo.
  if (info.project.name === "escritorio") {
    await foto.scrollIntoViewIfNeeded();
    const caja = (await page.locator(".movible-vuelta").boundingBox())!;
    await page.mouse.move(caja.x + caja.width * 0.3, caja.y + caja.height / 2);
    await page.mouse.down();
    // Despacio, para que no tome impulso: media vuelta (300 px × 0,6° por píxel = 180°).
    await page.mouse.move(caja.x + caja.width * 0.3 + 300, caja.y + caja.height / 2, { steps: 60 });
    await page.mouse.up();
    // Al soltarla se acomoda en la cara más cercana: el dorso (180°, más o menos vueltas enteras).
    const angulo = () =>
      page.locator(".movible-vuelta").evaluate((e) => {
        const m = /rotateY\((-?[\d.]+)deg\)/.exec((e as HTMLElement).style.transform);
        return m ? Math.round(((Number(m[1]) % 360) + 360) % 360) : -1;
      });
    await expect.poll(angulo).toBe(180);
    await expect(page.locator(".cara-dorso")).toContainText("Entre raíces");
  }
  // Tocar una huella abre su texto para continuarla.
  await mapa.locator("[role=button][aria-label^='Huella de']").first().click({ force: true });
  await expect(page.getByText(/Dejá tu huella sobre esta/i)).toBeVisible();
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Cuentas claras lee el 80/20 del contrato", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/cuentas");
  await expect(page.getByText("para quien hizo la obra")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("80%", { exact: true })).toBeVisible();
  await expect(page.getByText("20%", { exact: true })).toBeVisible();
  await expect(page.getByText(/UMBRAL se queda con el 30%/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Ver el registro público/ })).toHaveAttribute("href", /stellar\.expert/);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("la placa con QR se ofrece solo en obras que existen en el mundo", async ({ page }) => {
  const errores = vigilar(page);
  const placa = page.getByRole("link", { name: /Imprimí una placa con QR/ });
  // Entre raíces es una talla en algarrobo: lleva placa.
  await page.goto(`/#/obra/${ENTRE_RAICES}`);
  await expect(page.getByRole("heading", { name: "Entre raíces" }).first()).toBeVisible();
  await expect(placa.filter({ visible: true })).toHaveAttribute("href", `#/placa/${ENTRE_RAICES}`);
  // Estuve en la puerta es una foto de un recuerdo: no hay nada al lado de qué pegar la placa.
  await page.goto(`/#/obra/${CON_SELLO}`);
  await expect(page.getByRole("heading", { name: "Estuve en la puerta" }).first()).toBeVisible();
  await expect(placa).toHaveCount(0);
  expect(errores).toEqual([]);
});

test("Compartir la obra copia el link de su tarjeta", async ({ page, context }, info) => {
  // En el celular abre el menú del sistema, que una prueba no puede tocar: se prueba en compu.
  test.skip(info.project.name !== "escritorio", "el menú de compartir del celular no se puede probar");
  const errores = vigilar(page);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  // Sin menú de compartir, como la mayoría de las compus: tiene que copiar el link.
  await page.addInitScript(() => Object.defineProperty(navigator, "share", { value: undefined }));
  await page.goto(`/#/obra/${ENTRE_RAICES}`);
  await page.getByRole("button", { name: "Compartir la obra" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Link copiado" })).toBeVisible();
  const copiado = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiado).toBe(new URL(`/o/${ENTRE_RAICES}`, page.url()).href);
  expect(errores).toEqual([]);
});

test("la obra de un encuentro en persona lleva el sello Estuve ahí", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto(`/#/obra/${CON_SELLO}`);
  await expect(page.getByRole("heading", { name: "Estuve en la puerta" }).first()).toBeVisible();
  await expect(page.getByText("Estuve ahí").first()).toBeVisible();
  await expect(page.getByText(/registrada por la sala/)).toBeVisible();
  expect(errores).toEqual([]);
});

test("UMBRAL ABIERTO muestra las monedas y desde una moneda se ve la colección de quien fue", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/umbral-abierto");
  await expect(page.getByRole("heading", { name: /Una noche en el museo/ })).toBeVisible();
  await expect(page.locator(".encuentro-ficha").first()).toBeVisible({ timeout: 20_000 });
  // Cada exposición muestra lo que dejó la gente y cuánto juntó.
  await expect(page.locator(".encuentro-dichos q").first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".encuentro-recaudado").first()).toContainText("recaudados");
  expect(await page.locator(".encuentro-ficha").count(), "faltan exposiciones de ejemplo").toBeGreaterThanOrEqual(7);
  await page.locator(".encuentro-quienes a").first().click();
  await expect(page).toHaveURL(/#\/sello\/\d+/);
  await page.getByRole("link", { name: "Ver su colección" }).click();
  await expect(page).toHaveURL(/#\/coleccion\/G[A-Z2-7]{55}/);
  await expect(page.locator(".figurita").first()).toBeVisible({ timeout: 20_000 });
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Qué es UMBRAL le ofrece el modelo a los museos y a la Bienal, sin palabras técnicas", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/que-es");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Que cada visita deje una huella");
  for (const t of ["El arte se mira", "Una noche en el museo", "La Bienal Internacional de Escultura del Chaco", "Lo que le ofrecemos", "nadie lo puede borrar", "No vendemos obras", "El público entra gratis", "Validación"]) {
    await expect(page.getByRole("heading", { name: new RegExp(t) })).toBeVisible();
  }
  // El jurado pidió que la tecnología no se note: ninguna palabra técnica a la vista.
  await expect(page.locator("main")).not.toContainText(/blockchain|testnet|red de pruebas|stellar|nft|usdc(?!a)|billetera/i);
  await page.getByRole("button", { name: "Ver los UMBRAL ABIERTO" }).first().click();
  await expect(page).toHaveURL(/#\/umbral-abierto/);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("las páginas legales cargan y una ruta inventada vuelve a la portada", async ({ page }) => {
  const errores = vigilar(page);
  for (const ruta of ["terminos", "privacidad"]) {
    await page.goto(`/#/${ruta}`);
    await expect(page.getByRole("heading").first()).toBeVisible();
  }
  await page.goto("/#/no-existe");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Dejá tu huella en el arte");
  expect(errores).toEqual([]);
});

test("se puede recorrer con teclado: todos los botones y enlaces tienen nombre", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Ver todas las obras/ }).scrollIntoViewIfNeeded();
  const sinNombre = await page.evaluate(() =>
    [...document.querySelectorAll("a[href], button")]
      .filter((e) => (e as HTMLElement).offsetParent !== null)
      .filter((e) => !(e.getAttribute("aria-label") || e.textContent?.trim() || e.getAttribute("title")))
      .map((e) => e.outerHTML.slice(0, 80)),
  );
  expect(sinNombre).toEqual([]);
  // El primer Tab llega a algo visible y enfocable.
  await page.keyboard.press("Tab");
  const enfocado = await page.evaluate(() => document.activeElement?.tagName);
  expect(["A", "BUTTON", "INPUT", "SELECT"]).toContain(enfocado);
});
