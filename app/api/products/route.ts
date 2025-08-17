import { NextRequest, NextResponse } from 'next/server'
import { getAllProducts, getFeaturedProducts, searchProducts, getProductsByCategory } from '@/lib/db-utils'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const featured = searchParams.get('featured')
    const limit = searchParams.get('limit')

    let products

    if (featured === 'true') {
      // Obtener productos destacados
      products = await getFeaturedProducts()
    } else if (search) {
      // Buscar productos
      products = await searchProducts(search)
    } else if (category && category !== 'all' && category !== 'Todos') {
      // Filtrar por categoría
      const categoryId = parseInt(category)
      if (!isNaN(categoryId)) {
        products = await getProductsByCategory(categoryId)
      } else {
        products = await getAllProducts()
      }
    } else {
      // Obtener todos los productos
      products = await getAllProducts()
    }

    // Aplicar límite si se especifica
    if (limit) {
      products = products.slice(0, parseInt(limit))
    }

    return NextResponse.json({ products })

  } catch (error) {
    console.error('Error obteniendo productos:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 