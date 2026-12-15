/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// The window for choosing how to sign in comes from Stellar Wallets Kit, which is only in English and has no
// language option. When the site is built, its texts are replaced with ours, without touching the library.
const TEXTOS_BILLETERA: [string, string][] = [
  ['"Connect a Wallet"', '"Conecta tu billetera"'],
  ['"Connect Wallet"', '"Conecta tu billetera"'],
  ["'Connect Wallet'", "'Entrar'"],
  ['"Wallet Accounts"', '"Tus cuentas"'],
  ['"Install"', '"Instalar"'],
  ['Loading wallets...', 'Cargando opciones…'],
  ['What is a wallet?', '¿Qué es esto?'],
  ['What is Stellar?', '¿Dónde queda guardado?'],
  [
    'Wallets are used to send, receive, and store the keys you use to sign blockchain transactions.',
    'Es una app gratuita que guarda tu cuenta y confirma tus pagos de forma segura. Solo tú puedes usarla.',
  ],
  [
    'Stellar is a decentralized, public blockchain that gives developers the tools to create experiences that are more\n          like cash than crypto.',
    'Cada pago queda en un registro público que nadie puede borrar. Así cualquiera puede ver a dónde fue cada parte.',
  ],
  ["'Address copied!'", "'¡Copiada!'"],
  ['html `Copy address`', 'html `Copiar cuenta`'],
  ['Disconnect <svg', 'Salir <svg'],
]

function billeteraEnCastellano(): Plugin {
  return {
    name: 'billetera-en-castellano',
    enforce: 'pre',
    transform(codigo, id) {
      if (!/stellar-wallets-kit/.test(id)) return null
      let nuevo = codigo
      for (const [ingles, castellano] of TEXTOS_BILLETERA) nuevo = nuevo.split(ingles).join(castellano)
      return nuevo === codigo ? null : { code: nuevo, map: null }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [billeteraEnCastellano(), react()],
  // vitest runs the tests in src/; Playwright runs the end-to-end tests (pw/).
  test: { include: ['src/**/*.test.{ts,tsx}'] },
})
