import { prisma } from '../lib/prisma'
import bcrypt from 'bcryptjs'

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').split(',')[0]?.trim().toLowerCase()
  const password = process.argv[2]
  const name = process.argv[3] || 'Admin'

  if (!email || !password) {
    console.error('Uso: npx tsx scripts/create-admin.ts <senha> [nome]')
    console.error('Defina também ADMIN_EMAIL no .env')
    process.exit(1)
  }

  const hashedPassword = await bcrypt.hash(password, 12)
  const existingUser = await prisma.user.findUnique({ where: { email } })

  if (existingUser) {
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword, isAdmin: true, name: name || existingUser.name },
    })
    console.log(`Admin ${email} atualizado.`)
  } else {
    await prisma.user.create({
      data: { email, password: hashedPassword, name, isAdmin: true },
    })
    console.log(`Admin ${email} criado.`)
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
