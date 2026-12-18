// An account opened with the phone has its address as soon as the fingerprint is given, some ten seconds before the
// network finishes creating it. The visitor goes on with the visit, and only what needs the account to exist waits here.
let enCamino: Promise<unknown> | null = null;

export function anotarEnCamino(creacion: Promise<unknown>): void {
  const esta = creacion.catch(() => undefined).finally(() => {
    if (enCamino === esta) enCamino = null;
  });
  enCamino = esta;
}

/** Resolves when there is no account being created. If it failed, whoever asked finds out with their own action. */
export const esperarCuenta = async (): Promise<void> => void (await enCamino);
