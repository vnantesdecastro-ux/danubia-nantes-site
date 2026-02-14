const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  const email = 'victornantes509@gmail.com'
  const password = 'Vidaloka.08'
  const name = 'Admin'

  console.log('🔐 Criando usuário admin...')

  try {
    // Verificar se já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    const hashedPassword = await bcrypt.hash(password, 12)

    if (existingUser) {
      console.log('✅ Usuário já existe! Atualizando para admin...')
      
      await prisma.user.update({
        where: { email: email.toLowerCase() },
        data: {
          password: hashedPassword,
          isAdmin: true,
          name: name,
        },
      })
      
      console.log('✅ Usuário atualizado com sucesso!')
    } else {
      console.log('📝 Criando novo usuário admin...')
      
      const user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          password: hashedPassword,
          name: name,
          isAdmin: true,
        },
      })
      
      console.log('✅ Usuário admin criado com sucesso!')
      console.log('📧 Email:', user.email)
      console.log('👤 Nome:', user.name)
      console.log('🔑 É Admin:', user.isAdmin)
    }

    console.log('\n🎉 Pronto! Agora você pode fazer login com:')
    console.log('   Email: victornantes509@gmail.com')
    console.log('   Senha: Vidaloka.08')
  } catch (error) {
    console.error('❌ Erro:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

main()




