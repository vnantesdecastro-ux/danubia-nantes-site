import { prisma } from '../lib/prisma'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'crypto'

async function main() {
  const email = (process.env.CREATE_USER_EMAIL || '').trim().toLowerCase()
  const password = process.env.CREATE_USER_PASSWORD || ''
  const name = process.env.CREATE_USER_NAME || 'Cliente'

  if (!email || password.length < 6) {
    console.error('Defina CREATE_USER_EMAIL e CREATE_USER_PASSWORD (mínimo de 6 caracteres).')
    process.exit(1)
  }

  const hashedPassword = await bcrypt.hash(password, 12)
  const existingUser = await prisma.user.findUnique({ where: { email } })

  if (existingUser) {
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword, name },
    })
    console.log(`Usuário ${email} atualizado. A senha não é exibida.`)
  } else {
    await prisma.user.create({
      data: {
        id: randomUUID(),
        email,
        name,
        password: hashedPassword,
        isAdmin: false,
      },
    })
    console.log(`Usuário ${email} criado. A senha não é exibida.`)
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
