/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// La ventana para elegir con qué entrar viene de Stellar Wallets Kit, que solo está en inglés y no trae
// opción de idioma. Al armar la web se cambian sus textos por los nuestros, sin tocar la librería.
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
  // vitest corre las pruebas de src/; las de punta a punta (pw/) las corre Playwright.
  test: { include: ['src/**/*.test.{ts,tsx}'] },
})
