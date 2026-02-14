import { prisma } from '../lib/prisma'
import bcrypt from 'bcryptjs'

async function main() {
  const email = 'victornantes509@gmail.com'
  const password = 'Vidaloka.08'
  const name = 'Admin'

  // Verificar se já existe
  const existingUser = await prisma.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    console.log('✅ Usuário já existe! Atualizando para admin...')
    
    const hashedPassword = await bcrypt.hash(password, 12)
    
    await prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        isAdmin: true,
      },
    })
    
    console.log('✅ Usuário atualizado com sucesso!')
  } else {
    console.log('📝 Criando novo usuário admin...')
    
    const hashedPassword = await bcrypt.hash(password, 12)
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        isAdmin: true,
      },
    })
    
    console.log('✅ Usuário admin criado com sucesso!')
    console.log('📧 Email:', user.email)
    console.log('👤 Nome:', user.name)
    console.log('🔑 É Admin:', user.isAdmin)
  }
}

main()
  .catch((e) => {
    console.error('❌ Erro:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

