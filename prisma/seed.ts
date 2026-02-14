import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...')

  // Criar categoria padrão
  const categoria = await prisma.category.upsert({
    where: { slug: 'miniaturas' },
    update: {},
    create: {
      name: 'Miniaturas de Carros',
      slug: 'miniaturas',
      description: 'Miniaturas personalizadas de carros, fuscas, kombis e muito mais',
    },
  })

  console.log('✅ Categoria criada:', categoria.name)

  // Criar categoria de canecas
  const categoriaCanecas = await prisma.category.upsert({
    where: { slug: 'canecas' },
    update: {},
    create: {
      name: 'Canecas Personalizadas',
      slug: 'canecas',
      description: 'Canecas exclusivas e personalizadas',
    },
  })

  console.log('✅ Categoria criada:', categoriaCanecas.name)

  // Criar produto de exemplo
  const produto = await prisma.product.upsert({
    where: { slug: 'miniatura-fusca-exemplo' },
    update: {},
    create: {
      name: 'Miniatura Fusca Personalizada',
      slug: 'miniatura-fusca-exemplo',
      description: 'Miniatura de fusca personalizada com detalhes exclusivos. Perfeita para colecionadores!',
      price: 89.90,
      comparePrice: 120.00,
      sku: 'FUSCA-001',
      quantity: 10,
      trackQuantity: true,
      weight: 0.5,
      length: 15,
      width: 10,
      height: 8,
      images: JSON.stringify([
        '/images/produtos/fusca-exemplo-1.jpg',
        '/images/produtos/fusca-exemplo-2.jpg',
      ]),
      categoryId: categoria.id,
      featured: true,
      isActive: true,
    },
  })

  console.log('✅ Produto de exemplo criado:', produto.name)

  console.log('🎉 Seed concluído com sucesso!')
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

