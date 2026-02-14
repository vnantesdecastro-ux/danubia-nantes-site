import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

export async function verifyPassword(password: string, hashedPassword: string) {
  return await bcrypt.compare(password, hashedPassword)
}

export async function hashPassword(password: string) {
  return await bcrypt.hash(password, 12)
}

export async function isAdminEmail(email: string): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL
  if (!adminEmail) return false
  return email.toLowerCase() === adminEmail.toLowerCase()
}

export async function getUserByEmail(email: string) {
  try {
    return await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })
  } catch (error: any) {
    console.error('Erro ao buscar usuário:', error)
    throw new Error('Erro ao conectar com o banco de dados')
  }
}

export async function createUser(email: string, password: string, name?: string) {
  const hashedPassword = await hashPassword(password)
  const isAdmin = await isAdminEmail(email)
  
  return await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      isAdmin,
    },
  })
}

export async function authenticateUser(email: string, password: string) {
  try {
    const user = await getUserByEmail(email)
    
    if (!user) {
      console.log('Usuário não encontrado:', email)
      return null
    }

    if (!user.password) {
      console.log('Usuário sem senha:', email)
      return null
    }

    console.log('Verificando senha para:', email)
    const isValid = await verifyPassword(password, user.password)
    
    if (!isValid) {
      console.log('Senha inválida para:', email)
      return null
    }

    console.log('Autenticação bem-sucedida para:', email)
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      isAdmin: user.isAdmin,
    }
  } catch (error: any) {
    console.error('Erro em authenticateUser:', error)
    throw error
  }
}

