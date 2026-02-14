const sqlite3 = require('sqlite3').verbose()
const path = require('path')
const dbPath = path.join(__dirname, '..', 'prisma', 'dev.db')

const db = new sqlite3.Database(dbPath)

console.log('Verificando estrutura da tabela addresses...\n')

db.all("PRAGMA table_info(addresses)", (err, rows) => {
  if (err) {
    console.error('Erro:', err)
    db.close()
    return
  }
  
  if (rows.length === 0) {
    console.log('Tabela addresses não existe!')
    console.log('\nCriando tabela addresses...')
    
    db.run(`CREATE TABLE IF NOT EXISTS addresses (
      id TEXT PRIMARY KEY,
      userId TEXT,
      label TEXT,
      street TEXT NOT NULL,
      number TEXT NOT NULL,
      complement TEXT,
      neighborhood TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      zipCode TEXT NOT NULL,
      isDefault INTEGER DEFAULT 0,
      createdAt TEXT,
      updatedAt TEXT
    )`, (err) => {
      if (err) {
        console.error('Erro ao criar tabela:', err)
      } else {
        console.log('Tabela addresses criada com sucesso!')
      }
      db.close()
    })
  } else {
    console.log('Colunas da tabela addresses:')
    rows.forEach(row => {
      console.log(`  ${row.name} (${row.type}) - nullable: ${row.notnull === 0}`)
    })
    db.close()
  }
})




