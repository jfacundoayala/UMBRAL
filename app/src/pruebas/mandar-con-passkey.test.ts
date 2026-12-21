// What happens with each answer of the server when a stamp is paid with the phone. The full path is in pw-celular.
import { describe, expect, it, vi } from "vitest";
import { mandarConPasskey } from "../passkey";
import { PagoSinConfirmar } from "../sin-red";

const CUENTA = `C${"A".repeat(55)}`;
const HASH = "ab".repeat(32);
const tx = { built: { operations: [{ func: { toXDR: () => "F" }, auth: [{ toXDR: () => "A" }] }] } };
function kit(respuesta: unknown, o: object = {}) {
  const send = vi.fn(async () => respuesta);
  return { k: { contractId: CUENTA, sign: async (t: unknown) => t, relayer: { send }, connectWallet: async () => null, ...o } as never, send };
}

describe("mandar con el celular", () => {
  it("devuelve el comprobante", async () => {
    const { k, send } = kit({ success: true, hash: HASH });
    expect(await mandarConPasskey(tx, CUENTA, k)).toBe(HASH);
    expect(send).toHaveBeenCalledWith("F", ["A"]);
  });

  it.each([{ success: false, error: "Failed to fetch" }, { success: false, error: "x", errorCode: "TIMEOUT" }, { success: false, error: "x", errorCode: "UNCONFIRMED" }, { success: true }])(
    "ante la duda no dice que falló: %o",
    async (r) => {
      await expect(mandarConPasskey(tx, CUENTA, kit(r).k)).rejects.toBeInstanceOf(PagoSinConfirmar);
    },
  );

  it("si el servidor dice por qué no la mandó, muestra eso", async () => {
    const e = await mandarConPasskey(tx, CUENTA, kit({ success: false, error: "Esta cuenta ya usó lo que UMBRAL paga por día.", errorCode: "FEE_LIMIT_EXCEEDED" }).k).catch((x) => x);
    expect(e).not.toBeInstanceOf(PagoSinConfirmar);
    expect(e.message).toBe("Esta cuenta ya usó lo que UMBRAL paga por día.");
  });

  it("si la persona cierra la ventana del celular, no se manda nada", async () => {
    const { k, send } = kit({}, { sign: async () => { throw Object.assign(new Error("The operation was not allowed"), { name: "NotAllowedError" }); } });
    await expect(mandarConPasskey(tx, CUENTA, k)).rejects.toThrow("Cancelaste la confirmación");
    expect(send).not.toHaveBeenCalled();
  });

  it("no firma con otra cuenta que la de la sesión", async () => {
    const { k, send } = kit({}, { contractId: undefined });
    await expect(mandarConPasskey(tx, CUENTA, k)).rejects.toThrow("Tu sesión se cerró");
    expect(send).not.toHaveBeenCalled();
  });
});
