// Network and contract data. None of this is secret.
// Contracts deployed on the test network on 3 Dec 2026. It can be changed with environment variables.
export const RED = {
  nombre: "Red de pruebas de Stellar",
  rpcUrl: "https://soroban-testnet.stellar.org",
  frase: "Test SDF Network ; September 2015",
  explorador: "https://stellar.expert/explorer/testnet",
  horizonUrl: "https://horizon-testnet.stellar.org",
  /** Gives free test XLM to a new account. It only exists on the test network. */
  friendbot: "https://friendbot.stellar.org",
};

export const CONTRATO_ID: string = import.meta.env.VITE_CONTRATO_ID ?? "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
/** Contract of the "Estuve ahí" NFT seals (test network, 3 Dec 2026): one unique seal per person and per UMBRAL ABIERTO, which cannot be transferred. */
export const SELLOS_ID: string = import.meta.env.VITE_SELLOS_ID ?? "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";
export const MONEDA_ID: string = import.meta.env.VITE_MONEDA_ID ?? "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA";
/** XLM as a contract currency. */
export const XLM_ID = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";

/** Test-network USDC. An asset is recognized by code AND issuer: another "USDC" with another issuer does not count.
 *  Whoever pays, whoever collects and the UMBRAL account must have accepted this asset first (trustline). */
export const USDC = { codigo: "USDC", emisor: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5" };

/** The room fund stays in the contract but the web does not show it: every person pays for their own stamp. */
export const FONDO_DE_SALA_VISIBLE = false;

/** The room of the public demo (the demo exhibition for the Bienal). There, supabase/functions/puerta-demo registers
 *  whoever arrives: a reviewer walks through it alone, with nobody at the door to scan them. */
export const SALA_DEMO = "24be9746171ca37d67c27bb3d1cecc3c04b8cc9c90cb5492e4c4256e358798e0";

/** 7 decimals, like USDC and XLM on Stellar. */
export const UNIDAD = 10_000_000n;

export const listoParaLaRed = () => CONTRATO_ID !== "" && MONEDA_ID !== "";

// Database (Supabase). This key is the public one: it is meant to go in the browser.
// The service key never goes in this repository.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "https://nznearthcpgbeyyeuhyy.supabase.co";
export const SUPABASE_CLAVE_PUBLICA = import.meta.env.VITE_SUPABASE_CLAVE_PUBLICA ?? "sb_publishable_MBT_2R-srFcN-4Ar832Sfw_cZTqj5zf";

/** Event of the page: an action went out or failed, so whoever shows the balance reads it again (Fondos.tsx). */
export const SALDO_CAMBIO = "umbral:saldo";
/** Event of the page: the phone already signed the action, and from here on the wait is UMBRAL's (Encuentro.tsx). */
export const FIRMADA = "umbral:firmada";
