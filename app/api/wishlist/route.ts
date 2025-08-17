import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// GET - Obtener wishlist del usuario
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'ID de usuario es requerido' },
        { status: 400 }
      )
    }

    // Obtener wishlist del usuario
    const wishlist = await query(`
      SELECT 
        w.*,
        p.name,
        p.price,
        p.description,
        p.stock_quantity as stock,
        c.name as category_name,
        (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = TRUE LIMIT 1) as image_url,
        COALESCE(AVG(pr.rating), 0) as average_rating,
        COUNT(pr.id) as review_count
      FROM wishlist w
      LEFT JOIN products p ON w.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_reviews pr ON p.id = pr.product_id AND pr.status = 'approved'
      WHERE w.user_id = ?
      GROUP BY w.id, w.user_id, w.product_id, w.created_at, p.id, p.name, p.price, p.description, p.stock_quantity, c.name
      ORDER BY w.created_at DESC
    `, [userId])

    return NextResponse.json({
      success: true,
      wishlist: wishlist || []
    })

  } catch (error) {
    console.error('Error obteniendo wishlist:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Agregar producto al wishlist
export async function POST(request: NextRequest) {
  try {
    const { userId, productId } = await request.json()

    // Validaciones
    if (!userId || !productId) {
      return NextResponse.json(
        { error: 'Usuario y producto son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si ya existe en el wishlist
    const existing = await query(
      'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    )

    if (existing && existing.length > 0) {
      return NextResponse.json(
        { error: 'El producto ya está en tu lista de favoritos' },
        { status: 400 }
      )
    }

    // Agregar al wishlist
    await query(`
      INSERT INTO wishlist (user_id, product_id, created_at)
      VALUES (?, ?, NOW())
    `, [userId, productId])

    return NextResponse.json({
      success: true,
      message: 'Producto agregado a favoritos'
    })

  } catch (error) {
    console.error('Error agregando a wishlist:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Remover producto del wishlist
export async function DELETE(request: NextRequest) {
  try {
    const { userId, productId } = await request.json()

    if (!userId || !productId) {
      return NextResponse.json(
        { error: 'Usuario y producto son requeridos' },
        { status: 400 }
      )
    }

    // Remover del wishlist
    await query(
      'DELETE FROM wishlist WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    )

    return NextResponse.json({
      success: true,
      message: 'Producto removido de favoritos'
    })

  } catch (error) {
    console.error('Error removiendo de wishlist:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 