const fs = require('fs')
const path = require('path')

try {
  require('dotenv').config()
} catch {
  // .env é opcional no build da Vercel (as variáveis já vêm do ambiente)
}

const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma')
const outPath = path.join(__dirname, '..', 'prisma', 'schema.generated.prisma')
const url = (process.env.DATABASE_URL || 'file:./prisma/dev.db').trim()
const provider = /^(postgres|postgresql|prisma\+postgres):/i.test(url)
  ? 'postgresql'
  : 'sqlite'

let schema = fs.readFileSync(schemaPath, 'utf8')
schema = schema.replace(
  /datasource\s+db\s*\{[\s\S]*?\}/,
  (block) => block.replace(/provider\s*=\s*"[^"]+"/, `provider = "${provider}"`)
)

fs.writeFileSync(outPath, schema)
console.log(`[prisma] schema.generated.prisma → provider = ${provider}`)
