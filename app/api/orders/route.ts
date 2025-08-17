import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// GET - Obtener pedidos del usuario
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

    // Obtener pedidos del usuario (únicos)
    const ordersResult = await query(`
      SELECT DISTINCT
        o.*,
        (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
      FROM orders o
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
    `, [userId]) as any[]

    // Para cada orden, obtener sus items
    const ordersWithItems = await Promise.all(
      ordersResult.map(async (order: any) => {
        const items = await query(`
          SELECT DISTINCT
            oi.id,
            oi.order_id,
            oi.product_id,
            oi.product_name,
            oi.product_price,
            oi.quantity,
            oi.total_price,
            oi.created_at,
            p.name as current_product_name,
            p.price as current_product_price,
            (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = oi.product_id AND pi.is_primary = TRUE LIMIT 1) as product_image
          FROM order_items oi
          LEFT JOIN products p ON oi.product_id = p.id
          WHERE oi.order_id = ?
          ORDER BY oi.id
        `, [order.id]) as any[]

        return {
          ...order,
          items: items.map((item: any) => ({
            id: item.id,
            productId: item.product_id,
            productName: item.product_name || item.current_product_name || 'Producto no disponible',
            productImage: item.product_image || '/placeholder.svg',
            quantity: item.quantity,
            price: parseFloat(item.product_price || 0)
          }))
        }
      })
    )

    return NextResponse.json({
      success: true,
      orders: ordersWithItems || []
    })

  } catch (error) {
    console.error('Error obteniendo pedidos:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo pedido
export async function POST(request: NextRequest) {
  try {
    const {
      userId,
      items,
      shippingAddress,
      paymentMethod,
      totalAmount,
      taxAmount,
      shippingCost
    } = await request.json()

    // Validaciones
    if (!userId || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Usuario y productos son requeridos' },
        { status: 400 }
      )
    }

    // Generar número de pedido
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Crear pedido
    const orderResult = await query(`
      INSERT INTO orders (
        user_id, order_number, total_amount, tax_amount, 
        shipping_cost, shipping_address, payment_method, 
        status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', NOW())
    `, [
      userId, orderNumber, totalAmount, taxAmount,
      shippingCost, JSON.stringify(shippingAddress), paymentMethod
    ])

    const orderId = orderResult.insertId

    // Insertar items del pedido
    for (const item of items) {
      await query(`
        INSERT INTO order_items (
          order_id, product_id, quantity, price, total
        ) VALUES (?, ?, ?, ?, ?)
      `, [orderId, item.product_id, item.quantity, item.price, item.total])

      // Actualizar stock del producto
      await query(`
        UPDATE products SET stock = stock - ? WHERE id = ?
      `, [item.quantity, item.product_id])
    }

    // Limpiar carrito del usuario
    await query('DELETE FROM cart_items WHERE user_id = ?', [userId])

    return NextResponse.json({
      success: true,
      message: 'Pedido creado exitosamente',
      order: {
        id: orderId,
        order_number: orderNumber,
        total_amount: totalAmount
      }
    })

  } catch (error) {
    console.error('Error creando pedido:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 