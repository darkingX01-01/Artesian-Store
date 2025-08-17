import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// GET - Obtener detalles de una orden específica
export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id: orderId } = await params

		// Obtener información de la orden
		const orderResult = await query(`
			SELECT 
				o.*,
				u.first_name,
				u.last_name,
				u.email,
				u.cedula,
				u.phone,
				u.address,
				u.city
			FROM orders o
			LEFT JOIN users u ON o.user_id = u.id
			WHERE o.id = ?
		`, [orderId]) as any[]

		if (orderResult.length === 0) {
			return NextResponse.json(
				{ error: 'Orden no encontrada' },
				{ status: 404 }
			)
		}

		const order = orderResult[0]

		// Obtener items de la orden
		const orderItems = await query(`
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
		`, [orderId]) as any[]

		// Determinar método de pago
		let paymentMethod = 'Efectivo'
		if (order.notes && order.notes.includes('PayPal')) {
			paymentMethod = 'PayPal'
		}
		
		// Determinar estado de pago basado en el estado de la orden
		let paymentStatus = 'Pendiente'
		if (['processing', 'shipped', 'delivered'].includes(order.status)) {
			paymentStatus = 'Completado'
		} else if (order.status === 'cancelled') {
			paymentStatus = 'Cancelado'
		}

		// Formatear la respuesta
		const formattedOrder = {
			id: order.id,
			orderNumber: order.order_number,
			customer: {
				id: order.user_id,
				name: `${order.first_name || ''} ${order.last_name || ''}`.trim(),
				email: order.email,
				cedula: order.cedula,
				phone: order.phone,
				address: order.address,
				city: order.city
			},
			status: order.status,
			paymentMethod: paymentMethod,
			paymentStatus: paymentStatus,
			totalAmount: parseFloat(order.total_amount || 0),
			taxAmount: parseFloat(order.tax_amount || 0),
			shippingCost: parseFloat(order.shipping_amount || 0),
			shippingAddress: order.shipping_address ? JSON.parse(order.shipping_address) : null,
			trackingNumber: order.tracking_number,
			notes: order.notes,
			paypalOrderId: order.notes && order.notes.includes('PayPal Order ID:') ? 
				order.notes.match(/PayPal Order ID: ([A-Z0-9]+)/)?.[1] || null : null,
			createdAt: order.created_at,
			updatedAt: order.updated_at,
			items: orderItems.map((item: any) => ({
				id: item.id,
				productId: item.product_id,
				productName: item.product_name,
				currentProductName: item.current_product_name,
				productPrice: parseFloat(item.product_price || 0),
				currentProductPrice: parseFloat(item.current_product_price || 0),
				quantity: item.quantity,
				totalPrice: parseFloat(item.total_price || 0),
				productImage: item.product_image || '/placeholder.svg'
			}))
		}

		return NextResponse.json({
			success: true,
			order: formattedOrder
		})

	} catch (error) {
		console.error('Error obteniendo detalles de orden:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}
