import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// GET - Obtener todos los productos para administración
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const status = searchParams.get('status') || ''

    let sql = `
      SELECT 
        p.*,
        c.name as category_name,
        (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = 1 LIMIT 1) as primary_image
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `
    const params: any[] = []

    if (search) {
      sql += ` AND (p.name LIKE ? OR p.description LIKE ?)`
      params.push(`%${search}%`, `%${search}%`)
    }

    if (category && category !== 'Todos') {
      sql += ` AND c.name = ?`
      params.push(category)
    }

    if (status && status !== 'Todos') {
      sql += ` AND p.status = ?`
      params.push(status)
    }

    sql += ` ORDER BY p.created_at DESC`

    const products = await query(sql, params)

    // Formatear datos para el frontend
    const formattedProducts = products.map((product: any) => ({
      id: product.id,
      name: product.name,
      category: product.category_name || 'Sin categoría',
      price: parseFloat(product.price),
      originalPrice: product.original_price ? parseFloat(product.original_price) : null,
      stock: product.stock_quantity,
      status: product.status === 'active' ? 'Activo' : 'Inactivo',
      description: product.description,
      image: product.primary_image || '/placeholder.jpg',
      artisan_name: product.artisan_name,
      artisan_location: product.artisan_location,
      is_featured: product.is_featured,
      is_best_seller: product.is_best_seller,
      is_new: product.is_new
    }))

    return NextResponse.json({
      success: true,
      products: formattedProducts || []
    })

  } catch (error) {
    console.error('Error obteniendo productos:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo producto
export async function POST(request: NextRequest) {
  try {
    const {
      name,
      description,
      price,
      stock,
      category_id,
      is_featured,
      is_best_seller,
      is_new,
      status
    } = await request.json()

    // Validaciones
    if (!name || !description || !price || !category_id) {
      return NextResponse.json(
        { error: 'Todos los campos obligatorios deben estar completos' },
        { status: 400 }
      )
    }

    // Insertar producto
    const result = await query(`
      INSERT INTO products (
        name, description, price, stock_quantity, category_id, 
        is_featured, is_best_seller, is_new, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `, [
      name, description, price, stock, category_id,
      is_featured ? 1 : 0, is_best_seller ? 1 : 0, is_new ? 1 : 0, status || 'active'
    ]) as any

    const productId = result.insertId

    return NextResponse.json({
      success: true,
      message: 'Producto creado exitosamente',
      product: { id: productId, name, price, stock }
    })

  } catch (error) {
    console.error('Error creando producto:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar producto
export async function PUT(request: NextRequest) {
  try {
    const {
      id,
      name,
      description,
      price,
      stock,
      category_id,
      is_featured,
      is_best_seller,
      is_new,
      status
    } = await request.json()

    // Validaciones
    if (!id || !name || !description || !price || !category_id) {
      return NextResponse.json(
        { error: 'Todos los campos obligatorios deben estar completos' },
        { status: 400 }
      )
    }

    // Actualizar producto
    await query(`
      UPDATE products SET 
        name = ?, description = ?, price = ?, stock_quantity = ?, 
        category_id = ?, is_featured = ?, is_best_seller = ?, 
        is_new = ?, status = ?, updated_at = NOW()
      WHERE id = ?
    `, [
      name, description, price, stock, category_id,
      is_featured ? 1 : 0, is_best_seller ? 1 : 0, is_new ? 1 : 0, 
      status || 'active', id
    ])

    return NextResponse.json({
      success: true,
      message: 'Producto actualizado exitosamente'
    })

  } catch (error) {
    console.error('Error actualizando producto:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar producto
export async function DELETE(request: NextRequest) {
  try {
    // Intentar obtener el ID del body primero, luego de searchParams
    let id: string | null = null
    
    try {
      const body = await request.json()
      id = body.id?.toString()
    } catch {
      // Si no hay body, intentar obtener de searchParams
      const { searchParams } = new URL(request.url)
      id = searchParams.get('id')
    }

    if (!id) {
      return NextResponse.json(
        { error: 'ID del producto es requerido' },
        { status: 400 }
      )
    }

    // Verificar si el producto tiene pedidos asociados
    const orders = await query(
      'SELECT COUNT(*) as count FROM order_items WHERE product_id = ?',
      [id]
    ) as any[]

    if (orders.length > 0 && orders[0].count > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar el producto porque tiene pedidos asociados' },
        { status: 400 }
      )
    }

    // Eliminar imágenes del producto
    await query('DELETE FROM product_images WHERE product_id = ?', [id])

    // Eliminar características del producto
    await query('DELETE FROM product_features WHERE product_id = ?', [id])

    // Eliminar de wishlist
    await query('DELETE FROM wishlist WHERE product_id = ?', [id])

    // Eliminar de carrito
    await query('DELETE FROM cart_items WHERE product_id = ?', [id])

    // Eliminar producto
    await query('DELETE FROM products WHERE id = ?', [id])

    return NextResponse.json({
      success: true,
      message: 'Producto eliminado exitosamente'
    })

  } catch (error) {
    console.error('Error eliminando producto:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 