import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// GET - Buscar cliente por cédula y obtener sus órdenes
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url)
		const cedula = searchParams.get('cedula')

		if (!cedula) {
			return NextResponse.json(
				{ error: 'Cédula es requerida' },
				{ status: 400 }
			)
		}

		// Buscar cliente por cédula
		const customerResult = await query(`
			SELECT id, first_name, last_name, email, cedula, phone, address, city, created_at
			FROM users 
			WHERE cedula = ?
		`, [cedula]) as any[]

		if (customerResult.length === 0) {
			return NextResponse.json({
				success: true,
				customer: null,
				orders: []
			})
		}

		const customer = customerResult[0]

		// Obtener órdenes del cliente
		const ordersResult = await query(`
			SELECT 
				o.*,
				COUNT(oi.id) as item_count,
				GROUP_CONCAT(CONCAT(oi.quantity, 'x ', oi.product_name) SEPARATOR ', ') as products_summary
			FROM orders o
			LEFT JOIN order_items oi ON o.id = oi.order_id
			WHERE o.user_id = ?
			GROUP BY o.id
			ORDER BY o.created_at DESC
		`, [customer.id]) as any[]

		// Formatear órdenes
		const formattedOrders = ordersResult.map((order: any) => ({
			id: order.id,
			orderNumber: order.order_number,
			status: order.status,
			paymentMethod: order.payment_method,
			paymentStatus: order.payment_status,
			totalAmount: parseFloat(order.total_amount || 0),
			trackingNumber: order.tracking_number,
			itemCount: order.item_count,
			productsSummary: order.products_summary,
			createdAt: order.created_at
		}))

		// Formatear cliente
		const formattedCustomer = {
			id: customer.id,
			name: `${customer.first_name} ${customer.last_name}`,
			email: customer.email,
			cedula: customer.cedula,
			phone: customer.phone,
			address: customer.address,
			city: customer.city,
			memberSince: customer.created_at,
			totalOrders: formattedOrders.length,
			totalSpent: formattedOrders.reduce((sum, order) => sum + order.totalAmount, 0)
		}

		return NextResponse.json({
			success: true,
			customer: formattedCustomer,
			orders: formattedOrders
		})

	} catch (error) {
		console.error('Error buscando cliente:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}

