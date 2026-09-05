import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { searchContains } from '@/lib/db-url'
import { formatProduct, stringifyProductImages } from '@/lib/format'
import { getAuthUser, requireAdmin } from '@/lib/auth-server'
import { randomUUID } from 'crypto'
import { slugify } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') || searchParams.get('categoria')
    const search = searchParams.get('search')
    const featured = searchParams.get('featured')

    const user = await getAuthUser(request)

    const products = await prisma.product.findMany({
      where: {
        ...(user?.isAdmin ? {} : { isActive: true }),
        ...(featured === 'true' ? { featured: true } : {}),
        ...(category
          ? { category: { slug: category } }
          : {}),
        ...(search
          ? {
              OR: [
                { name: searchContains(search) },
                { description: searchContains(search) },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(products.map(formatProduct))
  } catch (error: any) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar produtos', details: error.message },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const body = await request.json()
    if (!body.name || !body.description || body.price == null) {
      return NextResponse.json({ error: 'Nome, descrição e preço são obrigatórios' }, { status: 400 })
    }

    const product = await prisma.product.create({
      data: {
        id: randomUUID(),
        name: body.name,
        slug: body.slug || slugify(body.name),
        description: body.description,
        price: Number(body.price),
        comparePrice: body.comparePrice ? Number(body.comparePrice) : null,
        sku: body.sku || null,
        quantity: parseInt(body.quantity, 10) || 0,
        trackQuantity: body.trackQuantity !== false,
        weight: body.weight ? Number(body.weight) : null,
        length: body.length ? Number(body.length) : null,
        width: body.width ? Number(body.width) : null,
        height: body.height ? Number(body.height) : null,
        images: stringifyProductImages(body.images),
        categoryId: body.categoryId || null,
        featured: Boolean(body.featured),
        isActive: body.isActive !== false,
      },
    })

    return NextResponse.json(formatProduct(product), { status: 201 })
  } catch (error: any) {
    console.error('Error creating product:', error)
    return NextResponse.json(
      { error: 'Erro ao criar produto', details: error.message },
      { status: 500 }
    )
  }
}
