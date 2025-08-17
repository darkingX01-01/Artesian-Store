import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// POST - Crear nueva imagen de producto
export async function POST(request: NextRequest) {
  try {
    const {
      product_id,
      image_url,
      is_primary
    } = await request.json()

    // Validaciones
    if (!product_id || !image_url) {
      return NextResponse.json(
        { error: 'ID del producto y URL de la imagen son requeridos' },
        { status: 400 }
      )
    }

    // Si esta imagen es primaria, desmarcar otras como primarias
    if (is_primary) {
      await query(`
        UPDATE product_images 
        SET is_primary = 0 
        WHERE product_id = ?
      `, [product_id])
    }

    // Insertar la nueva imagen
    const result = await query(`
      INSERT INTO product_images (
        product_id, image_url, is_primary, created_at
      ) VALUES (?, ?, ?, NOW())
    `, [product_id, image_url, is_primary ? 1 : 0]) as any

    return NextResponse.json({
      success: true,
      message: 'Imagen agregada exitosamente',
      image: { 
        id: result.insertId, 
        product_id, 
        image_url, 
        is_primary 
      }
    })

  } catch (error) {
    console.error('Error creando imagen de producto:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// GET - Obtener imágenes de un producto
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('product_id')

    if (!productId) {
      return NextResponse.json(
        { error: 'ID del producto es requerido' },
        { status: 400 }
      )
    }

    const images = await query(`
      SELECT * FROM product_images 
      WHERE product_id = ? 
      ORDER BY is_primary DESC, created_at ASC
    `, [productId])

    return NextResponse.json({
      success: true,
      images: images || []
    })

  } catch (error) {
    console.error('Error obteniendo imágenes del producto:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar imagen de producto
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const imageId = searchParams.get('id')

    if (!imageId) {
      return NextResponse.json(
        { error: 'ID de la imagen es requerido' },
        { status: 400 }
      )
    }

    // Verificar si es la imagen primaria
    const image = await query(`
      SELECT product_id, is_primary FROM product_images WHERE id = ?
    `, [imageId]) as any[]

    if (image.length === 0) {
      return NextResponse.json(
        { error: 'Imagen no encontrada' },
        { status: 404 }
      )
    }

    // Si es la imagen primaria, marcar otra como primaria
    if (image[0].is_primary) {
      const otherImages = await query(`
        SELECT id FROM product_images 
        WHERE product_id = ? AND id != ? 
        ORDER BY created_at ASC 
        LIMIT 1
      `, [image[0].product_id, imageId]) as any[]

      if (otherImages.length > 0) {
        await query(`
          UPDATE product_images 
          SET is_primary = 1 
          WHERE id = ?
        `, [otherImages[0].id])
      }
    }

    // Eliminar la imagen
    await query('DELETE FROM product_images WHERE id = ?', [imageId])

    return NextResponse.json({
      success: true,
      message: 'Imagen eliminada exitosamente'
    })

  } catch (error) {
    console.error('Error eliminando imagen de producto:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
