// The door on an iPhone, with Safari's engine: it has no built-in code reader, so the camera is read with jsQR.
// Opening an account is not here: the simulated fingerprint only exists in Chromium. A real iPhone tests that part.
import { expect, test } from "@playwright/test";
import QRCode from "qrcode";
import { SalaFalsa } from "./sala-falsa";

const SALA = "5a".repeat(32);
const CUENTA = "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";

test("the room's iPhone reads the visitor's code and registers them", async ({ page }) => {
  const sala = new SalaFalsa(SALA);
  await sala.instalar(page);
  await page.goto(`/puerta/${SALA}`);
  expect(await page.evaluate(() => "BarcodeDetector" in window)).toBe(false);
  await page.getByRole("button", { name: "Escanear con la cámara" }).click();
  await expect(page.locator("video")).toBeVisible();
  await sala.mostrar(page, await QRCode.toBuffer(CUENTA, { width: 480, margin: 4 }));
  await expect(page.getByLabel("Cuenta de quien llegó")).toHaveValue(CUENTA);
  await expect(page.locator("video")).toHaveCount(0);
  expect(await sala.camarasPrendidas(page)).toBe(0);
  await page.getByRole("button", { name: /^Registrar a C/ }).click();
  await expect(page.getByText("Su moneda la está esperando en su celular")).toBeVisible();
  expect(sala.registradas).toEqual([CUENTA]);
});
