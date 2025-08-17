import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// PUT - Actualizar categoría
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const categoryId = parseInt(id)
    const { name, description, status } = await request.json()

    if (!categoryId) {
      return NextResponse.json(
        { error: 'ID de categoría inválido' },
        { status: 400 }
      )
    }

    if (!name || !description) {
      return NextResponse.json(
        { error: 'Nombre y descripción son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si la categoría existe
    const category = await query('SELECT id FROM categories WHERE id = ?', [categoryId])
    
    if (!category || category.length === 0) {
      return NextResponse.json(
        { error: 'Categoría no encontrada' },
        { status: 404 }
      )
    }

    // Verificar si ya existe otra categoría con el mismo nombre
    const existing = await query('SELECT id FROM categories WHERE name = ? AND id != ?', [name, categoryId])
    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Ya existe otra categoría con ese nombre' },
        { status: 400 }
      )
    }

    // Actualizar la categoría
    await query(`
      UPDATE categories SET 
        name = ?,
        description = ?,
        status = ?,
        updated_at = NOW()
      WHERE id = ?
    `, [name, description, status, categoryId])

    // Si la categoría se inactiva, también inactivar todos los productos asociados
    if (status === 'inactive') {
      await query(`
        UPDATE products SET 
          status = 'inactive',
          updated_at = NOW()
        WHERE category_id = ?
      `, [categoryId])
    }

    return NextResponse.json({
      success: true,
      message: 'Categoría actualizada exitosamente'
    })

  } catch (error) {
    console.error('Error actualizando categoría:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar categoría
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const categoryId = parseInt(id)

    if (!categoryId) {
      return NextResponse.json(
        { error: 'ID de categoría inválido' },
        { status: 400 }
      )
    }

    // Verificar si la categoría existe
    const category = await query('SELECT id FROM categories WHERE id = ?', [categoryId])
    
    if (!category || category.length === 0) {
      return NextResponse.json(
        { error: 'Categoría no encontrada' },
        { status: 404 }
      )
    }

    // Verificar si hay productos asociados a esta categoría
    const products = await query('SELECT id FROM products WHERE category_id = ? AND status = "active"', [categoryId])
    
    if (products.length > 0) {
      return NextResponse.json(
        { error: `No se puede eliminar la categoría porque tiene ${products.length} productos asociados` },
        { status: 400 }
      )
    }

    // Eliminar la categoría (cambiar estado a inactive en lugar de eliminar físicamente)
    await query('UPDATE categories SET status = ? WHERE id = ?', ['inactive', categoryId])

    return NextResponse.json({
      success: true,
      message: 'Categoría eliminada exitosamente'
    })

  } catch (error) {
    console.error('Error eliminando categoría:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}









