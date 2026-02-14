const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = path.join(process.cwd(), 'prisma', 'dev.db')
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco:', err)
    process.exit(1)
  }
})

console.log('📦 Verificando produtos no banco de dados...\n')

db.all('SELECT id, name, slug, "isActive" FROM products ORDER BY name', [], (err, rows) => {
  if (err) {
    console.error('Erro ao buscar produtos:', err)
    db.close()
    process.exit(1)
  }

  if (rows.length === 0) {
    console.log('⚠️  Nenhum produto encontrado no banco de dados!')
    console.log('\n💡 Você precisa criar produtos através da área administrativa: /admin/produtos')
  } else {
    console.log(`✅ Encontrados ${rows.length} produto(s):\n`)
    rows.forEach((product, index) => {
      const status = product.isActive === 1 ? '✅ Ativo' : '❌ Inativo'
      console.log(`${index + 1}. ${product.name}`)
      console.log(`   Slug: ${product.slug}`)
      console.log(`   Status: ${status}`)
      console.log(`   URL: /produtos/${product.slug}\n`)
    })
  }

  // Verificar especificamente o slug "carro"
  db.get('SELECT * FROM products WHERE LOWER(slug) = LOWER(?)', ['carro'], (err, product) => {
    if (err) {
      console.error('Erro ao verificar slug "carro":', err)
    } else if (product) {
      console.log('✅ Produto com slug "carro" encontrado:')
      console.log(`   Nome: ${product.name}`)
      console.log(`   Slug: ${product.slug}`)
      console.log(`   Ativo: ${product.isActive === 1 ? 'Sim' : 'Não'}`)
    } else {
      console.log('❌ Nenhum produto encontrado com slug "carro" (case-insensitive)')
    }

    db.close()
  })
})




