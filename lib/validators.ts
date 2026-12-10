import { z } from 'zod'

export function zodMessage(error: z.ZodError) {
  return error.issues[0]?.message || 'Dados inválidos'
}

const email = z.string().trim().email('E-mail inválido').max(180)

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Informe a senha').max(200),
})

export const registerSchema = z.object({
  name: z.string().trim().max(120).optional().nullable(),
  email,
  phone: z.string().trim().max(30).optional().nullable(),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres').max(200),
})

export const forgotPasswordSchema = z.object({
  email,
})

export const resetPasswordSchema = z.object({
  token: z.string().min(20).max(2000),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres').max(200),
})

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome').max(120),
  email,
  message: z.string().trim().min(5, 'Escreva uma mensagem').max(4000),
  website: z.string().optional().nullable(),
})

export const orderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().trim().min(1, 'Produto inválido').max(80),
        quantity: z.number().int().min(1, 'Quantidade inválida').max(999),
      })
    )
    .min(1, 'Carrinho vazio')
    .max(50),
  address: z.object({
    name: z.string().trim().min(2, 'Informe o nome completo').max(120),
    email,
    phone: z.string().trim().min(8, 'Informe o telefone').max(30),
    street: z.string().trim().min(1, 'Informe a rua').max(180),
    number: z.string().trim().min(1, 'Informe o número').max(20),
    complement: z.string().trim().max(120).optional().nullable(),
    neighborhood: z.string().trim().min(1, 'Informe o bairro').max(120),
    city: z.string().trim().min(1, 'Informe a cidade').max(120),
    state: z
      .string()
      .trim()
      .length(2, 'Informe a UF com 2 letras')
      .transform((value) => value.toUpperCase()),
    zipCode: z.string().trim().min(8, 'CEP inválido').max(12),
    label: z.string().trim().max(40).optional().nullable(),
  }),
  paymentMethod: z.enum(['pix', 'credit_card', 'debit_card'], {
    message: 'Método de pagamento inválido',
  }),
  shippingMethod: z.string().trim().min(1, 'Selecione o frete').max(40),
  couponCode: z.string().trim().max(40).optional(),
})

const money = z.coerce.number().finite().min(0, 'Preço inválido').max(1_000_000)
const optionalMoney = z.union([z.literal(''), z.null(), z.coerce.number().finite().min(0).max(1_000_000)]).optional()

export const productSchema = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(180),
  slug: z.string().trim().max(180).optional().nullable(),
  description: z.string().trim().min(1, 'Descrição é obrigatória').max(8000),
  price: money,
  comparePrice: optionalMoney,
  sku: z.string().trim().max(80).optional().nullable(),
  quantity: z.coerce.number().int().min(0).max(1_000_000).optional(),
  trackQuantity: z.boolean().optional(),
  weight: optionalMoney,
  length: optionalMoney,
  width: optionalMoney,
  height: optionalMoney,
  images: z.unknown().optional(),
  categoryId: z.string().trim().max(80).optional().nullable(),
  featured: z.boolean().optional(),
  isActive: z.boolean().optional(),
})

export const paymentRequestSchema = z.object({
  orderId: z.string().trim().min(8).max(80),
  paymentMethod: z.enum(['pix', 'credit_card', 'debit_card']).optional(),
})

export const googleAuthSchema = z.object({
  credential: z.string().min(20).max(8000),
})

export const adminUserSchema = z.object({
  email,
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres').max(200),
  name: z.string().trim().max(120).optional().nullable(),
})
