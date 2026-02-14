import { db } from '../lib/db-simple'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'crypto'

async function createUser() {
  try {
    const email = 'vnantesdecastro@gmail.com'
    const password = 'Vidaloka.08'
    const name = 'Vitor Nantes'
    const isAdmin = false // Cliente, não admin

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10)

    // Verificar se usuário já existe
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase()])

    if (existingUser) {
      // Atualizar senha (mantém isAdmin como está no banco)
      await db.run(
        `UPDATE users SET 
          password = ?,
          name = ?,
          "updatedAt" = datetime('now')
         WHERE email = ?`,
        [hashedPassword, name, email.toLowerCase()]
      )
      console.log(`✅ Usuário ${email} atualizado com sucesso!`)
      console.log(`   - Senha atualizada`)
      console.log(`   - Admin: ${existingUser.isAdmin === 1 ? 'true' : 'false'}`)
    } else {
      // Criar novo usuário como cliente
      const userId = randomUUID()
      await db.run(
        `INSERT INTO users (id, email, name, password, "isAdmin", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
        [userId, email.toLowerCase(), name, hashedPassword, isAdmin ? 1 : 0]
      )
      console.log(`✅ Usuário ${email} criado com sucesso!`)
      console.log(`   - ID: ${userId}`)
      console.log(`   - Admin: ${isAdmin}`)
    }

    console.log('\n📧 Email:', email)
    console.log('🔑 Senha:', password)
    console.log('👤 Tipo: Cliente')
    console.log('\n⚠️  IMPORTANTE: Guarde essas credenciais com segurança!')
    process.exit(0)
  } catch (error: any) {
    console.error('❌ Erro ao criar/atualizar usuário:', error)
    process.exit(1)
  }
}

createUser()

