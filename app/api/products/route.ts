import { NextResponse } from 'next/server'
import { db } from '@/lib/db-simple'
import { randomUUID } from 'crypto'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const featured = searchParams.get('featured')

    let sql = 'SELECT * FROM products WHERE "isActive" = 1'
    const params: any[] = []

    if (category) {
      sql += ' AND "categoryId" IN (SELECT id FROM categories WHERE slug = ?)'
      params.push(category)
    }

    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)'
      params.push(`%${search}%`, `%${search}%`)
    }

    if (featured === 'true') {
      sql += ' AND featured = 1'
    }

    sql += ' ORDER BY "createdAt" DESC'

    const products = await db.query(sql, params)

    // Parse JSON strings
    const formattedProducts = products.map((product: any) => {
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
      return {
        ...product,
        images,
        isActive: product.isActive === 1,
        featured: product.featured === 1,
        trackQuantity: product.trackQuantity === 1,
      }
    })

    return NextResponse.json(formattedProducts)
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
    // Verificar autenticação admin (simplificado por enquanto)
    const body = await request.json()

    // Gerar ID único
    const productId = randomUUID()

    await db.run(
      `INSERT INTO products (
        id, name, slug, description, price, "comparePrice", sku, quantity, 
        "trackQuantity", weight, length, width, height, images, 
        "categoryId", featured, "isActive", "createdAt", "updatedAt"
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [
        productId,
        body.name,
        body.slug,
        body.description,
        body.price,
        body.comparePrice || null,
        body.sku || null,
        parseInt(body.quantity) || 0,
        body.trackQuantity !== false ? 1 : 0,
        body.weight || null,
        body.length || null,
        body.width || null,
        body.height || null,
        typeof body.images === 'string' ? body.images : JSON.stringify(body.images || []),
        body.categoryId || null,
        body.featured ? 1 : 0,
        body.isActive !== false ? 1 : 0,
      ]
    )

    const product = await db.get('SELECT * FROM products WHERE id = ?', [productId])

    return NextResponse.json({
      ...product,
      images: product.images ? JSON.parse(product.images) : [],
    }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating product:', error)
    return NextResponse.json(
      { error: 'Erro ao criar produto', details: error.message },
      { status: 500 }
    )
  }
}
