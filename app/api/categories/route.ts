import { NextRequest, NextResponse } from 'next/server'
import { getAllCategories } from '@/lib/db-utils'

export async function GET() {
  try {
    const categories = await getAllCategories()
    return NextResponse.json({ categories })

  } catch (error) {
    console.error('Error obteniendo categorías:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 