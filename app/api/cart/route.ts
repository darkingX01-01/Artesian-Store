import { NextRequest, NextResponse } from 'next/server'
import { getCartItems, addToCart, removeFromCart, updateCartItemQuantity, clearCart } from '@/lib/db-utils'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'ID de usuario requerido' },
        { status: 400 }
      )
    }

    const cartItems = await getCartItems(parseInt(userId))
    return NextResponse.json({ items: cartItems })

  } catch (error) {
    console.error('Error obteniendo carrito:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, productId, quantity } = body

    if (!userId || !productId || !quantity) {
      return NextResponse.json(
        { error: 'Todos los campos son requeridos' },
        { status: 400 }
      )
    }

    const result = await addToCart(parseInt(userId), parseInt(productId), quantity)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      )
    }
    
    return NextResponse.json({ message: 'Producto agregado al carrito' })

  } catch (error) {
    console.error('Error agregando al carrito:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, productId, quantity } = body

    if (!userId || !productId || quantity === undefined) {
      return NextResponse.json(
        { error: 'Todos los campos son requeridos' },
        { status: 400 }
      )
    }

    const result = await updateCartItemQuantity(parseInt(userId), parseInt(productId), quantity)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      )
    }
    
    return NextResponse.json({ message: 'Cantidad actualizada' })

  } catch (error) {
    console.error('Error actualizando carrito:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, productId, clearAll } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'ID de usuario requerido' },
        { status: 400 }
      )
    }

    if (clearAll) {
      // Limpiar todo el carrito
      await clearCart(parseInt(userId))
      return NextResponse.json({ message: 'Carrito limpiado' })
    } else if (productId) {
      // Eliminar producto específico del carrito
      await removeFromCart(parseInt(userId), parseInt(productId))
      return NextResponse.json({ message: 'Producto eliminado del carrito' })
    } else {
      return NextResponse.json(
        { error: 'Se requiere productId o clearAll' },
        { status: 400 }
      )
    }

  } catch (error) {
    console.error('Error eliminando del carrito:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 