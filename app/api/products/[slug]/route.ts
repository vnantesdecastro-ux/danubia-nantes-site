import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> | { slug: string } }
) {
  try {
    // Next.js 15+ usa Promise para params
    const resolvedParams = await Promise.resolve(params)
    const slugParam = resolvedParams.slug
    
    // Decodificar o slug caso tenha sido codificado
    const decodedSlug = decodeURIComponent(slugParam)
    
    console.log('Buscando produto com slug:', decodedSlug)
    
    // Buscar produto por slug (case-insensitive)
    const product = await db.get(
      'SELECT * FROM products WHERE LOWER(TRIM(slug)) = LOWER(TRIM(?)) AND "isActive" = 1', 
      [decodedSlug]
    )

    if (!product) {
      console.log('Produto não encontrado com slug:', decodedSlug)
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      )
    }
    
    console.log('Produto encontrado:', product.name)

    // Parse images
    let images = []
    try {
      if (product.images && typeof product.images === 'string' && product.images.trim() !== '') {
        images = JSON.parse(product.images)
      } else if (Array.isArray(product.images)) {
        images = product.images
      }
    } catch (e) {
      images = []
    }

    const formattedProduct = {
      ...product,
      images: images,
      isActive: product.isActive === 1,
      featured: product.featured === 1,
      trackQuantity: product.trackQuantity === 1,
    }

    return NextResponse.json(formattedProduct)
  } catch (error: any) {
    console.error('Error fetching product:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar produto' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string }> | { slug: string } }
) {
  try {
    // Next.js 15+ usa Promise para params
    const resolvedParams = await Promise.resolve(params)
    const slugParam = resolvedParams.slug
    
    const body = await request.json()

    await db.run(
      `UPDATE products SET
        name = ?, slug = ?, description = ?, price = ?, "comparePrice" = ?,
        sku = ?, quantity = ?, "trackQuantity" = ?, weight = ?, length = ?,
        width = ?, height = ?, images = ?, "categoryId" = ?, featured = ?,
        "isActive" = ?, "updatedAt" = datetime('now')
      WHERE slug = ?`,
      [
        body.name,
        body.slug,
        body.description,
        body.price,
        body.comparePrice || null,
        body.sku || null,
        body.quantity !== undefined ? parseInt(body.quantity) : undefined,
        body.trackQuantity !== false ? 1 : 0,
        body.weight || null,
        body.length || null,
        body.width || null,
        body.height || null,
        typeof body.images === 'string' ? body.images : JSON.stringify(body.images || []),
        body.categoryId || null,
        body.featured ? 1 : 0,
        body.isActive !== false ? 1 : 0,
        slugParam,
      ]
    )

    const product = await db.get('SELECT * FROM products WHERE slug = ?', [slugParam])

    return NextResponse.json({
      ...product,
      images: product.images ? JSON.parse(product.images) : [],
    })
  } catch (error: any) {
    console.error('Error updating product:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar produto' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> | { slug: string } }
) {
  try {
    // Next.js 15+ usa Promise para params
    const resolvedParams = await Promise.resolve(params)
    const slugParam = resolvedParams.slug
    
    await db.run('UPDATE products SET "isActive" = 0, "updatedAt" = datetime(\'now\') WHERE slug = ?', [slugParam])

    return NextResponse.json({ message: 'Produto removido' })
  } catch (error: any) {
    console.error('Error deleting product:', error)
    return NextResponse.json(
      { error: 'Erro ao remover produto' },
      { status: 500 }
    )
  }
}
