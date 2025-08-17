import { NextRequest, NextResponse } from 'next/server'
import { getAllCategoriesForAdmin } from '@/lib/db-utils'
import { query } from '@/lib/database'

export async function GET() {
  try {
    const categories = await getAllCategoriesForAdmin()
    return NextResponse.json({ categories })

  } catch (error) {
    console.error('Error obteniendo categorías:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, description, status } = await request.json()

    if (!name || !description) {
      return NextResponse.json(
        { error: 'Nombre y descripción son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si ya existe una categoría con el mismo nombre
    const existing = await query('SELECT id FROM categories WHERE name = ?', [name])
    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Ya existe una categoría con ese nombre' },
        { status: 400 }
      )
    }

    // Crear la nueva categoría
    const result = await query(`
      INSERT INTO categories (name, description, status, created_at, updated_at)
      VALUES (?, ?, ?, NOW(), NOW())
    `, [name, description, status || 'active'])

    return NextResponse.json({
      success: true,
      message: 'Categoría creada exitosamente',
      categoryId: result.insertId
    })

  } catch (error) {
    console.error('Error creando categoría:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}