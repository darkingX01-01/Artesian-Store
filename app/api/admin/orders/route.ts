import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// GET - Obtener todas las órdenes para administración
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url)
		const status = searchParams.get('status') || ''
		const search = searchParams.get('search') || ''

		let sql = `
			SELECT 
				o.*,
				u.first_name,
				u.last_name,
				u.email,
				u.cedula,
				u.phone,
				COALESCE(oi_summary.item_count, 0) as item_count,
				oi_summary.products_summary
			FROM orders o
			LEFT JOIN users u ON o.user_id = u.id
			LEFT JOIN (
				SELECT 
					order_id,
					COUNT(*) as item_count,
					GROUP_CONCAT(CONCAT(quantity, 'x ', product_name) SEPARATOR ', ') as products_summary
				FROM order_items
				GROUP BY order_id
			) oi_summary ON o.id = oi_summary.order_id
			WHERE 1=1
		`
		const params: any[] = []

		if (status && status !== 'Todos') {
			sql += ` AND o.status = ?`
			params.push(status)
		}

		if (search) {
			sql += ` AND (o.order_number LIKE ? OR u.cedula LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)`
			const searchPattern = `%${search}%`
			params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern)
		}

		sql += ` ORDER BY o.created_at DESC LIMIT 100`

		const orders = await query(sql, params) as any[]
		const total = orders.length

		// Formatear órdenes para el frontend
		const formattedOrders = orders.map((order: any) => {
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
			
			return {
				id: order.id,
				orderNumber: order.order_number,
				customerName: `${order.first_name || ''} ${order.last_name || ''}`.trim(),
				customerEmail: order.email,
				customerCedula: order.cedula,
				customerPhone: order.phone,
				status: order.status,
				paymentMethod: paymentMethod,
				paymentStatus: paymentStatus,
				totalAmount: parseFloat(order.total_amount || 0),
				taxAmount: parseFloat(order.tax_amount || 0),
				shippingCost: parseFloat(order.shipping_amount || 0),
				shippingAddress: order.shipping_address ? JSON.parse(order.shipping_address) : null,
				trackingNumber: order.tracking_number,
				itemCount: order.item_count,
				productsSummary: order.products_summary,
				paypalOrderId: order.notes && order.notes.includes('PayPal Order ID:') ? 
					order.notes.match(/PayPal Order ID: ([A-Z0-9]+)/)?.[1] || null : null,
				createdAt: order.created_at,
				updatedAt: order.updated_at
			}
		})

		return NextResponse.json({
			success: true,
			orders: formattedOrders,
			total: total
		})

	} catch (error) {
		console.error('Error obteniendo órdenes:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}

// PUT - Actualizar estado de una orden
export async function PUT(request: NextRequest) {
	try {
		const { id, status, trackingNumber, notes } = await request.json()

		if (!id || !status) {
			return NextResponse.json(
				{ error: 'ID y estado son requeridos' },
				{ status: 400 }
			)
		}

		// Actualizar orden
		await query(`
			UPDATE orders SET 
				status = ?,
				tracking_number = ?,
				notes = ?,
				updated_at = NOW()
			WHERE id = ?
		`, [status, trackingNumber || null, notes || null, id])

		return NextResponse.json({
			success: true,
			message: 'Estado de orden actualizado exitosamente'
		})

	} catch (error) {
		console.error('Error actualizando orden:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}

// DELETE - Eliminar orden
export async function DELETE(request: NextRequest) {
	try {
		const { id } = await request.json()

		if (!id) {
			return NextResponse.json(
				{ error: 'ID de orden es requerido' },
				{ status: 400 }
			)
		}

		// Obtener los items de la orden antes de eliminar para restaurar stock
		const orderItems = await query(`
			SELECT product_id, quantity 
			FROM order_items 
			WHERE order_id = ?
		`, [id]) as any[]

		// Restaurar stock de productos
		for (const item of orderItems) {
			await query(`
				UPDATE products 
				SET stock_quantity = stock_quantity + ? 
				WHERE id = ?
			`, [item.quantity, item.product_id])
		}

		// Eliminar order_items primero (integridad referencial)
		await query(`DELETE FROM order_items WHERE order_id = ?`, [id])

		// Eliminar la orden
		await query(`DELETE FROM orders WHERE id = ?`, [id])

		return NextResponse.json({
			success: true,
			message: 'Orden eliminada exitosamente'
		})

	} catch (error) {
		console.error('Error eliminando orden:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}
