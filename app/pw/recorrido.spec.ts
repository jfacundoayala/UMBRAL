// Walkthroughs of a person entering UMBRAL. They only read: they do not sign, pay or write to the database.
import { expect, test, type Page } from "@playwright/test";

const ENTRE_RAICES = "1f98566acab64e325a9c649e54ff45503651396b42230a2855cd76c6485de493";
const CON_SELLO = "1f71fdb6e3be05d64670894d3a817ff4009f6379d72a30cc66d25ccdd51344ae";

/** Collects console and page errors; at the end of each test they have to be zero. */
function vigilar(page: Page) {
  const errores: string[] = [];
  page.on("pageerror", (e) => errores.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errores.push(`console: ${m.text()}`);
  });
  return errores;
}

/** Nothing overflows the screen horizontally. */
async function sinDesborde(page: Page) {
  const { ancho, ventana } = await page.evaluate(() => ({ ancho: document.documentElement.scrollWidth, ventana: innerWidth }));
  expect(ancho, "the page overflows sideways").toBeLessThanOrEqual(ventana);
}

test("the home page says what it is in one sentence and opens two doors", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Dejá tu huella");
  // The menu: only Exposiciones, Para instituciones and Entrar.
  await expect(page.locator("header nav a")).toHaveText(["Exposiciones", "Para instituciones", "Entrar"]);
  await expect(page.getByText(/Vengo a mirar/)).toHaveCount(0);
  // Few words: the whole home page, with the seal block, fits in under 650 (the catalog home has about 600).
  const palabras = await page.locator(".cat").evaluate((e) => {
    // What is engraved on the seals is drawing, not text to read.
    const copia = e.cloneNode(true) as HTMLElement;
    copia.querySelectorAll("svg").forEach((s) => s.remove());
    document.body.append(copia);
    const n = copia.innerText.trim().split(/\s+/).length;
    copia.remove();
    return n;
  });
  expect(palabras, "the home page has too much text").toBeLessThan(650);
  await expect(page.getByRole("link", { name: /Probá la demo/ }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Sumarse no cuesta nada/ }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Ver exposiciones/ }).first()).toBeVisible();
  await sinDesborde(page);
  // Scroll to the end: everything that appears while scrolling has to load without errors.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await expect(page.locator(".cat-monedas li")).toHaveCount(3);
  await sinDesborde(page);
  // The split is also explained in Qué es.
  await expect(page.locator(".cat-reparto li")).toHaveText([/35%/, /35%/, /30%/]);
  await page.locator("footer").getByRole("link", { name: "Qué es UMBRAL" }).click();
  await expect(page).toHaveURL(/\/que-es$/);
  await expect(page.getByRole("img", { name: /35% para la institución, 35% para el artista y 30% para UMBRAL/ })).toBeVisible();
  expect(errores).toEqual([]);
});

test("Ver exposiciones leads to every UMBRAL ABIERTO", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/");
  await page.getByRole("link", { name: /Ver exposiciones/ }).first().click();
  await expect(page).toHaveURL(/\/exposiciones$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Así se ve una exposición con UMBRAL");
  await expect(page).toHaveTitle(/Exposiciones/);
  await expect(page.locator(".expo-tarjeta")).toHaveCount(7);
  await sinDesborde(page);
  // Each card opens its full exhibition, with the others below.
  await page.locator(".expo-tarjeta", { hasText: "René Brusau" }).click();
  await expect(page).toHaveURL(/\/exposiciones\?ver=pintura$/);
  await expect(page.locator("#abierto-pintura")).toBeVisible();
  await expect(page.locator(".expo-tarjeta")).toHaveCount(6);
  await page.goBack();
  await expect(page.locator(".expo-tarjeta")).toHaveCount(7);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Para instituciones shows the split and the sample panel, and sends the request", async ({ page }) => {
  const errores = vigilar(page);
  // The request is not really saved in the test: it is answered here.
  let enviado: unknown = null;
  await page.route("**/rest/v1/contactos", (r) => {
    enviado = r.request().postDataJSON();
    return r.fulfill({ status: 201, body: "" });
  });
  // An old link with # still works and moves to the new address.
  await page.goto("/#/instituciones");
  await expect(page).toHaveURL(/\/instituciones$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Esto es lo que queda");
  await expect(page.getByRole("img", { name: /35% para la institución, 35% para el artista y 30% para UMBRAL/ })).toBeVisible();
  await expect(page.getByText(/Datos de ejemplo/)).toBeVisible();
  await expect(page.getByText("para tu institución").first()).toBeVisible();
  await page.getByRole("button", { name: "Quiero abrir mi exposición" }).last().click();
  await expect(page.getByRole("alert")).toContainText("nombre del lugar");
  await page.getByLabel("Nombre del lugar").fill("Museo de prueba");
  await page.getByLabel("Galería de arte").check();
  await page.getByLabel("Ciudad").fill("Resistencia");
  await page.getByLabel("Correo o teléfono").fill("prueba@ejemplo.org");
  await page.getByRole("button", { name: "Quiero abrir mi exposición" }).last().click();
  await expect(page.getByRole("status")).toContainText("Recibimos tu pedido");
  expect(enviado).toEqual({ lugar: "Museo de prueba", tipo: "galeria", ciudad: "Resistencia", contacto: "prueba@ejemplo.org", cuando: null, mensaje: null });
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Entrar leads to Mi UMBRAL, which asks for the account without asking who you are", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/");
  await page.locator("header nav").getByRole("link", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/entrar$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Tus monedas, tus huellas");
  await expect(page.getByRole("button", { name: "Entrar con mi cuenta" })).toBeVisible();
  await expect(page.getByText(/sos artista/i)).toHaveCount(0);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("all the works are shown complete and with no repeats", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/obras");
  const tarjetas = page.locator("a.tarjeta");
  await expect(tarjetas.first()).toBeVisible();
  await expect.poll(() => tarjetas.count()).toBeGreaterThanOrEqual(18);
  const destinos = await tarjetas.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(new Set(destinos).size, "hay obras repetidas").toBe(destinos.length);
  // Each card can be read with a screen reader: the link has text (the image is decorative, empty alt).
  const sinTexto = await tarjetas.evaluateAll((as) => as.filter((a) => !a.textContent?.trim()).length);
  expect(sinTexto).toBe(0);
  expect(await page.locator("a.tarjeta img:not([alt])").count(), "images with no alt attribute").toBe(0);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("the work page shows the work, its thread of stamps and the photo that flips", async ({ page }, info) => {
  const errores = vigilar(page);
  await page.goto(`/#/obra/${ENTRE_RAICES}`);
  await expect(page.getByRole("heading", { name: "Entre raíces" }).first()).toBeVisible();
  // The thread: the work and its stamps, each with an accessible name.
  const mapa = page.locator("svg.mapa-3d");
  await expect(mapa).toBeVisible();
  await expect.poll(() => mapa.locator("[role=button][aria-label^='Huella de']").count()).toBeGreaterThanOrEqual(5);
  // La foto carga de verdad.
  // On a phone the work is seen on top, full width; the photo that flips is left for the computer.
  const foto = page.locator(info.project.name === "escritorio" ? "img.foto" : "img.pf-foto");
  await expect(foto).toBeVisible();
  await expect.poll(() => foto.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  // On a computer, dragging the photo flips it and shows the back with the museum label.
  if (info.project.name === "escritorio") {
    await foto.scrollIntoViewIfNeeded();
    const caja = (await page.locator(".movible-vuelta:not(.vuelta-moneda)").boundingBox())!;
    await page.mouse.move(caja.x + caja.width * 0.3, caja.y + caja.height / 2);
    await page.mouse.down();
    // Slowly, so it does not pick up momentum: half a turn (300 px × 0.6° per pixel = 180°).
    await page.mouse.move(caja.x + caja.width * 0.3 + 300, caja.y + caja.height / 2, { steps: 60 });
    await page.mouse.up();
    // When released it settles on the closer face: the back (180°, plus or minus whole turns).
    const angulo = () =>
      page.locator(".movible-vuelta:not(.vuelta-moneda)").evaluate((e) => {
        const m = /rotateY\((-?[\d.]+)deg\)/.exec((e as HTMLElement).style.transform);
        return m ? Math.round(((Number(m[1]) % 360) + 360) % 360) : -1;
      });
    await expect.poll(angulo).toBe(180);
    await expect(page.locator(".movible-vuelta:not(.vuelta-moneda) .cara-dorso")).toContainText("Entre raíces");
  }
  // Tapping a stamp opens its text so it can be continued. Withdrawn stamps have no text to continue.
  await mapa.locator("[role=button][aria-label^='Huella de']:not([aria-label='Huella de Retirada'])").first().click({ force: true });
  await expect(page.getByText(/Dejá tu huella sobre esta/i)).toBeVisible();
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Cuentas claras shows the split inside an exhibition and outside of it, read from the contract", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/cuentas");
  await expect(page.getByText("Si sos artista", { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("10 USDC", { exact: true })).toBeVisible({ timeout: 30_000 });
  // Outside an exhibition: 80/20 until 5 Dec 2026 and 65/35 after (read live from the contract).
  await expect(page.getByText(/^(80|65)%$/).first()).toBeVisible();
  await expect(page.getByText(/^(20|35)%$/).first()).toBeVisible();
  await expect(page.getByText("30%", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Ver el registro público/ })).toHaveAttribute("href", /stellar\.expert/);
  // Announced changes, in plain sight: the pending ones with their date (or that there are none), how many sign and the last receipt.
  await expect(page.getByRole("heading", { name: "Cambios anunciados" })).toBeVisible();
  await expect(page.getByText(/^Propuesto: |Hoy no hay ningún cambio anunciado/).first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/hacen falta 2 firmas del equipo/)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("link", { name: /Ver el comprobante/ })).toHaveAttribute("href", /stellar\.expert.*\/tx\/[0-9a-f]{64}$/);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("the label with a QR is offered only for works that exist in the world", async ({ page }) => {
  const errores = vigilar(page);
  const placa = page.getByRole("link", { name: /Imprimí su etiqueta con QR/ });
  // Entre raíces is a carving in carob wood: it gets a label.
  await page.goto(`/#/obra/${ENTRE_RAICES}`);
  await expect(page.getByRole("heading", { name: "Entre raíces" }).first()).toBeVisible();
  await expect(placa.filter({ visible: true })).toHaveAttribute("href", `/placa/${ENTRE_RAICES}`);
  // Safari's engine reports as an error whatever was still loading when the page changes: the first work finishes first.
  await page.waitForLoadState("networkidle");
  // Estuve en la puerta is a photo of a memory: there is nothing beside it to stick the label on.
  await page.goto(`/#/obra/${CON_SELLO}`);
  await expect(page.getByRole("heading", { name: "Estuve en la puerta" }).first()).toBeVisible();
  await expect(placa).toHaveCount(0);
  expect(errores).toEqual([]);
});

test("sharing the work copies the link of its card", async ({ page, context }, info) => {
  // On a phone it opens the system menu, which a test cannot touch: it is tested on a computer.
  test.skip(info.project.name !== "escritorio", "el menú de compartir del celular no se puede probar");
  const errores = vigilar(page);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  // With no share menu, like most computers: it has to copy the link.
  await page.addInitScript(() => Object.defineProperty(navigator, "share", { value: undefined }));
  await page.goto(`/#/obra/${ENTRE_RAICES}`);
  await page.getByRole("button", { name: "Compartir la obra" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Link copiado" })).toBeVisible();
  const copiado = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiado).toBe(new URL(`/o/${ENTRE_RAICES}`, page.url()).href);
  expect(errores).toEqual([]);
});

test("a work from an in-person event carries the \"Estuve ahí\" seal", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto(`/#/obra/${CON_SELLO}`);
  await expect(page.getByRole("heading", { name: "Estuve en la puerta" }).first()).toBeVisible();
  await expect(page.getByText("Estuve ahí").first()).toBeVisible();
  await expect(page.getByText(/registrada por la sala/)).toBeVisible();
  expect(errores).toEqual([]);
});

test("UMBRAL ABIERTO shows the seals, and a seal leads to the collection of whoever went", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/umbral-abierto");
  await expect(page.getByRole("heading", { name: /Una visita al museo/ })).toBeVisible();
  await expect(page.locator(".encuentro-ficha").first()).toBeVisible({ timeout: 20_000 });
  // Each exhibition shows what people left and how much it collected.
  await expect(page.locator(".encuentro-dichos q").first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".encuentro-recaudado").first()).toContainText("juntados");
  expect(await page.locator(".encuentro-ficha").count(), "sample exhibitions are missing").toBeGreaterThanOrEqual(7);
  // Nobody is listed as "someone": whoever gave no name is counted, and the count opens their seals.
  await expect(page.locator(".encuentro-sin-nombre summary").first()).toHaveText(/^(y )?\d+ personas?( más)?$/);
  for (const t of await page.locator(".encuentro-quienes > ul a").allInnerTexts()) expect(t).toMatch(/#\d+\s+\S/);
  await page.locator(".encuentro-sin-nombre summary").first().click();
  await page.locator(".encuentro-sin-nombre a").first().click();
  await expect(page).toHaveURL(/\/sello\/\d+$/);
  await page.getByRole("link", { name: "Ver su colección" }).click();
  await expect(page).toHaveURL(/\/coleccion\/G[A-Z2-7]{55}$/);
  await expect(page.locator(".figurita").first()).toBeVisible({ timeout: 20_000 });
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("Qué es UMBRAL offers the model to museums and to the Biennial, with no technical words", async ({ page }) => {
  const errores = vigilar(page);
  await page.goto("/#/que-es");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Que cada visita deje una huella");
  for (const t of ["El arte se mira", "Una exposición abierta, una moneda", "La Bienal Internacional de Escultura del Chaco", "Lo que le ofrecemos", "queda a la vista de todos", "No vendemos obras", "El público entra gratis", "Validación"]) {
    await expect(page.getByRole("heading", { name: new RegExp(t) })).toBeVisible();
  }
  // The jury asked that the technology not show: no technical word in sight, except USDC, the currency of the prices.
  await expect(page.locator("main")).not.toContainText(/blockchain|testnet|red de pruebas|stellar|nft|billetera/i);
  await page.getByRole("button", { name: "Ver los UMBRAL ABIERTO" }).first().click();
  await expect(page).toHaveURL(/\/umbral-abierto$/);
  await sinDesborde(page);
  expect(errores).toEqual([]);
});

test("the legal pages load and a made-up route goes back to the home page", async ({ page }) => {
  const errores = vigilar(page);
  for (const ruta of ["terminos", "privacidad"]) {
    await page.goto(`/#/${ruta}`);
    await expect(page.getByRole("heading").first()).toBeVisible();
  }
  await page.goto("/#/no-existe");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Dejá tu huella");
  expect(errores).toEqual([]);
});

test("the site can be used with a keyboard, every button and link has a name", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Sumarse no cuesta nada.", { exact: true }).scrollIntoViewIfNeeded();
  const sinNombre = await page.evaluate(() =>
    [...document.querySelectorAll("a[href], button")]
      .filter((e) => (e as HTMLElement).offsetParent !== null)
      .filter((e) => !(e.getAttribute("aria-label") || e.textContent?.trim() || e.getAttribute("title")))
      .map((e) => e.outerHTML.slice(0, 80)),
  );
  expect(sinNombre).toEqual([]);
  // The first Tab lands on something visible and focusable.
  // Safari only walks through links with Tab if the person turns that on in its settings.
  if (page.context().browser()?.browserType().name() === "webkit") return;
  await page.keyboard.press("Tab");
  const enfocado = await page.evaluate(() => document.activeElement?.tagName);
  expect(["A", "BUTTON", "INPUT", "SELECT"]).toContain(enfocado);
});
