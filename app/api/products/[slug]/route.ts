import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { formatProduct, stringifyProductImages } from '@/lib/format'
import { requireAdmin } from '@/lib/auth-server'
import { productSchema, zodMessage } from '@/lib/validators'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const decodedSlug = decodeURIComponent(slug)

    const product = await prisma.product.findFirst({
      where: {
        slug: decodedSlug,
        isActive: true,
      },
    })

    if (!product) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 })
    }

    return NextResponse.json(formatProduct(product))
  } catch (error: any) {
    console.error('Error fetching product:', error)
    return NextResponse.json({ error: 'Erro ao buscar produto' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const { slug } = await params
    const parsed = productSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 })
    }
    const body = parsed.data

    const existing = await prisma.product.findFirst({ where: { slug } })
    if (!existing) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 })
    }

    const product = await prisma.product.update({
      where: { id: existing.id },
      data: {
        name: body.name,
        slug: body.slug || existing.slug,
        description: body.description,
        price: Number(body.price),
        comparePrice: body.comparePrice ? Number(body.comparePrice) : null,
        sku: body.sku || null,
        quantity: body.quantity !== undefined ? body.quantity : existing.quantity,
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

    return NextResponse.json(formatProduct(product))
  } catch (error: any) {
    console.error('Error updating product:', error)
    return NextResponse.json({ error: 'Erro ao atualizar produto' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { error } = await requireAdmin(request)
    if (error) return error

    const { slug } = await params
    const existing = await prisma.product.findFirst({ where: { slug } })
    if (!existing) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 })
    }

    await prisma.product.update({
      where: { id: existing.id },
      data: { isActive: false },
    })

    return NextResponse.json({ message: 'Produto removido' })
  } catch (error: any) {
    console.error('Error deleting product:', error)
    return NextResponse.json({ error: 'Erro ao remover produto' }, { status: 500 })
  }
}
