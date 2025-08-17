import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// DELETE - Eliminar producto
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const productId = parseInt(id)

    if (!productId) {
      return NextResponse.json(
        { error: 'ID de producto inválido' },
        { status: 400 }
      )
    }

    // Verificar si el producto existe
    const product = await query('SELECT id FROM products WHERE id = ?', [productId])
    
    if (!product || product.length === 0) {
      return NextResponse.json(
        { error: 'Producto no encontrado' },
        { status: 404 }
      )
    }

    // Eliminar el producto (cambiar estado a inactive en lugar de eliminar físicamente)
    await query('UPDATE products SET status = ? WHERE id = ?', ['inactive', productId])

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

// PUT - Actualizar producto
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const productId = parseInt(id)
    const { name, category_id, price, stock_quantity, description, image_url } = await request.json()

    console.log('Actualizando producto:', { productId, name, category_id, price, stock_quantity, description, image_url })

    if (!productId) {
      return NextResponse.json(
        { error: 'ID de producto inválido' },
        { status: 400 }
      )
    }

    if (!name || !price || !stock_quantity) {
      return NextResponse.json(
        { error: 'Nombre, precio y stock son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si el producto existe
    const product = await query('SELECT id FROM products WHERE id = ?', [productId])
    
    if (!product || product.length === 0) {
      return NextResponse.json(
        { error: 'Producto no encontrado' },
        { status: 404 }
      )
    }

    // Actualizar el producto
    const updateResult = await query(`
      UPDATE products SET 
        name = ?,
        category_id = ?,
        price = ?,
        stock_quantity = ?,
        description = ?,
        updated_at = NOW()
      WHERE id = ?
    `, [name, category_id, price, stock_quantity, description, productId])

    console.log('Resultado de actualización:', updateResult)

    // Si hay una nueva imagen, actualizarla también
    if (image_url && image_url !== '/placeholder.jpg') {
      // Primero verificar si existe una imagen primaria
      const existingImage = await query(`
        SELECT id FROM product_images WHERE product_id = ? AND is_primary = 1
      `, [productId])

      if (existingImage.length > 0) {
        // Actualizar imagen existente
        await query(`
          UPDATE product_images SET 
            image_url = ?
          WHERE product_id = ? AND is_primary = 1
        `, [image_url, productId])
      } else {
        // Crear nueva imagen primaria
        await query(`
          INSERT INTO product_images (product_id, image_url, is_primary, created_at)
          VALUES (?, ?, 1, NOW())
        `, [productId, image_url])
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Producto actualizado exitosamente'
    })

  } catch (error) {
    console.error('Error actualizando producto:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor', details: error.message },
      { status: 500 }
    )
  }
}
