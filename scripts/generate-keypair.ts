/**
 * RSA key pair generator for the license system.
 *
 * Run: npx tsx scripts/generate-keypair.ts
 *
 * This generates:
 *  - private_key.pem  → NEVER commit, keep offline securely
 *  - public_key.pem   → used in the generate-license tool
 *  - Outputs the PUBLIC_KEY constant for embedding into the app
 */
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

const OUTPUT_DIR = path.resolve(__dirname, '..')

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem',
  },
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem',
  },
})

const privateKeyPath = path.join(OUTPUT_DIR, 'private_key.pem')
const publicKeyPath = path.join(OUTPUT_DIR, 'public_key.pem')

fs.writeFileSync(privateKeyPath, privateKey, 'utf8')
fs.writeFileSync(publicKeyPath, publicKey, 'utf8')

console.log('=== RSA 密钥对已生成 ===')
console.log(`私钥 (务必保密): ${privateKeyPath}`)
console.log(`公钥: ${publicKeyPath}`)
console.log('')
console.log('=== 将以下内容粘贴到 src/main/license/public-key.ts ===')
console.log('')
console.log('export const PUBLIC_KEY = `')
console.log(publicKey.trim())
console.log('`')
