/**
 * License file generator (encrypted).
 *
 * Usage:
 *   npx tsx scripts/generate-license.ts \
 *     --key   ./private_key.pem \
 *     --id    LIC-001 \
 *     --name  "客户名称" \
 *     --expire 2025-12-31 \
 *     --features "feature1,feature2" \
 *     --fingerprint "hardware_sha256_hash" \
 *     --output ./license.lic
 */
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

const ENCRYPTION_KEY_SALT = 'aiarticle-license-v2'

function parseArgs(): Record<string, string> {
  const args: Record<string, string> = {}
  for (let i = 2; i < process.argv.length; i++) {
    if (process.argv[i].startsWith('--')) {
      const key = process.argv[i].slice(2)
      const val = process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : 'true'
      args[key] = val
      if (val !== 'true') i++
    }
  }
  return args
}

function deriveEncryptionKey(fingerprint: string): Buffer {
  return crypto.pbkdf2Sync(fingerprint, ENCRYPTION_KEY_SALT, 100000, 32, 'sha256')
}

function encryptData(data: object, fingerprint: string): { encrypted: string; iv: string; authTag: string } {
  const key = deriveEncryptionKey(fingerprint)
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'base64')
  encrypted += cipher.final('base64')
  return {
    encrypted,
    iv: iv.toString('base64'),
    authTag: cipher.getAuthTag().toString('base64'),
  }
}

function signPayload(payload: string, privateKey: string): string {
  const signer = crypto.createSign('RSA-SHA256')
  signer.update(payload)
  return signer.sign(privateKey, 'base64')
}

function generateFingerprint(pemKey: string): string {
  return crypto.createHash('sha256').update(pemKey).digest('hex').substring(0, 16)
}

function main() {
  const args = parseArgs()

  if (args['fingerprint-info']) {
    console.log('获取硬件指纹:')
    console.log('  运行客户端软件，在"授权管理"页面查看。')
    console.log('  或运行:')
    console.log("  node -e \"const{networkInterfaces}=require('os');const{createHash}=require('crypto');const m=[];const x=networkInterfaces();for(const[,e]of Object.entries(x)){if(!e)continue;for(const i of e){if(i.mac&&i.mac!=='00:00:00:00:00:00'&&!i.internal)m.push(i.mac.toLowerCase().replace(/[:-]/g,''));}}const r='mac:'+[...new Set(m)].sort().join(',')+'|cpu:'+require('os').cpus()[0].model+'|hostname:'+require('os').hostname();console.log(createHash('sha256').update(r).digest('hex'))\"")
    return
  }

  const { key: keyPath, id, name, expire, features, fingerprint, output } = args

  if (!keyPath || !id || !name || !expire || !fingerprint) {
    console.log('Usage: npx tsx scripts/generate-license.ts \\')
    console.log('  --key <private_key.pem> \\')
    console.log('  --id <license_id> \\')
    console.log('  --name <customer_name> \\')
    console.log('  --expire <yyyy-mm-dd> \\')
    console.log('  --fingerprint <hardware_sha256> \\')
    console.log('  [--features "f1,f2,f3"] \\')
    console.log('  [--output license.lic]')
    return
  }

  const privateKeyPath = path.resolve(keyPath)
  if (!fs.existsSync(privateKeyPath)) {
    console.error(`私钥文件不存在: ${privateKeyPath}`)
    process.exit(1)
  }

  const privateKey = fs.readFileSync(privateKeyPath, 'utf8')
  const publicKey = crypto.createPublicKey(privateKey)
  const publicKeyPem = publicKey.export({ type: 'spki', format: 'pem' }) as string
  const pkFingerprint = generateFingerprint(publicKeyPem)

  const data = {
    licenseId: id,
    customerName: name,
    issueDate: new Date().toISOString().split('T')[0],
    expireDate: expire,
    features: features ? features.split(',').map(f => f.trim()).filter(Boolean) : [],
    hardwareFingerprint: fingerprint,
  }

  const { encrypted, iv, authTag } = encryptData(data, fingerprint)
  const signature = signPayload(encrypted, privateKey)

  const license = {
    encryptedData: encrypted,
    iv,
    authTag,
    signature,
    publicKeyFingerprint: pkFingerprint,
    originalFingerprint: fingerprint,
  }

  const outputPath = output || path.resolve('license.lic')
  fs.writeFileSync(outputPath, JSON.stringify(license), 'utf8')

  console.log(`License 文件已生成: ${outputPath}`)
  console.log(`  ID:        ${data.licenseId}`)
  console.log(`  客户:      ${data.customerName}`)
  console.log(`  到期日期:  ${data.expireDate}`)
  console.log(`  功能列表:  ${data.features.join(', ') || '(全部)'}`)
  console.log(`  硬件指纹:  ${data.hardwareFingerprint}`)
  console.log('')
  console.log('数据已 AES-256-GCM 加密，仅目标设备可解密')
}

main()
