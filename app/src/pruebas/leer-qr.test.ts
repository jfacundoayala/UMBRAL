// The room's iPhone reads the visitor's code with jsQR: it has to read exactly what the web draws with qrcode.
import { afterEach, expect, test, vi } from "vitest";
import QRCode from "qrcode";
import { crearLector, LADO, type Cuadro } from "../leer-qr";

const CUENTA = "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";

/** The code as the camera sees it: dark ink on ivory, with a margin. */
function pixeles(texto: string, ancho: number, alto: number) {
  const { modules } = QRCode.create(texto, { errorCorrectionLevel: "M" });
  const data = new Uint8ClampedArray(ancho * alto * 4);
  const paso = Math.floor((Math.min(ancho, alto) * 0.7) / modules.size);
  const x0 = Math.floor((ancho - paso * modules.size) / 2);
  const y0 = Math.floor((alto - paso * modules.size) / 2);
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const c = Math.floor((x - x0) / paso);
      const f = Math.floor((y - y0) / paso);
      const oscuro = c >= 0 && f >= 0 && c < modules.size && f < modules.size && modules.get(f, c);
      data.set(oscuro ? [30, 27, 24, 255] : [242, 237, 227, 255], (y * ancho + x) * 4);
    }
  }
  return data;
}

function conLienzo(texto: string | null) {
  vi.stubGlobal("document", {
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () => ({
        drawImage: () => undefined,
        getImageData: (_x: number, _y: number, width: number, height: number) => ({ width, height, data: texto ? pixeles(texto, width, height) : new Uint8ClampedArray(width * height * 4).fill(200) }),
      }),
    }),
  });
}

afterEach(() => vi.unstubAllGlobals());

test("with no built-in reader (iPhone), it reads the code the web draws", async () => {
  conLienzo(CUENTA);
  const leer = await crearLector();
  expect(await leer({ videoWidth: 1080, videoHeight: 1920 } as Cuadro)).toBe(CUENTA);
  expect(LADO).toBeLessThan(1080);
});

test("with no code in sight, or with a camera that gives no image, it makes nothing up", async () => {
  conLienzo(null);
  const leer = await crearLector();
  expect(await leer({ videoWidth: 640, videoHeight: 480 } as Cuadro)).toBeNull();
  expect(await leer({ videoWidth: 0, videoHeight: 0 } as Cuadro)).toBeNull();
});

test("with a built-in reader (Android) it uses that one, and falls back to the other if it cannot read QR", async () => {
  const detector = (formatos: string[]) =>
    Object.assign(class { detect = async () => [{ rawValue: "del navegador" }]; }, { getSupportedFormats: async () => formatos });
  conLienzo(CUENTA);
  const video = { videoWidth: 640, videoHeight: 640 } as Cuadro;
  vi.stubGlobal("BarcodeDetector", detector(["qr_code"]));
  expect(await (await crearLector())(video)).toBe("del navegador");
  vi.stubGlobal("BarcodeDetector", detector([]));
  expect(await (await crearLector())(video)).toBe(CUENTA);
});
