import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

export async function POST(request: NextRequest) {
	try {
		const { orderId, orderData } = await request.json()

		if (!orderId) {
			return NextResponse.json(
				{ error: 'ID de orden es requerido' },
				{ status: 400 }
			)
		}

		// Obtener token de acceso de PayPal
		const auth = Buffer.from(
			`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
		).toString('base64')

		const tokenResponse = await fetch(
			`https://api-m.sandbox.paypal.com/v1/oauth2/token`,
			{
				method: 'POST',
				headers: {
					'Authorization': `Basic ${auth}`,
					'Content-Type': 'application/x-www-form-urlencoded',
				},
				body: 'grant_type=client_credentials',
			}
		)

		if (!tokenResponse.ok) {
			throw new Error('Error obteniendo token de PayPal')
		}

		const tokenData = await tokenResponse.json()
		const accessToken = tokenData.access_token

		// Capturar el pago en PayPal
		const captureResponse = await fetch(
			`https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderId}/capture`,
			{
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${accessToken}`,
				},
			}
		)

		if (!captureResponse.ok) {
			const errorData = await captureResponse.json()
			console.error('Error capturando orden PayPal:', errorData)
			throw new Error('Error capturando pago en PayPal')
		}

		const captureData = await captureResponse.json()
		
		// Verificar que el pago fue exitoso
		if (captureData.status === 'COMPLETED') {
			// Si se proporciona orderData, crear la orden en nuestra base de datos
			if (orderData) {
				const {
					userId,
					items,
					shippingAddress,
					totalAmount,
					taxAmount,
					shippingCost
				} = orderData

				// Verificar si ya existe una orden con este PayPal Order ID
				const existingOrder = await query(`
					SELECT id FROM orders WHERE notes LIKE ?
				`, [`%PayPal Order ID: ${orderId}%`])

				if (existingOrder.length > 0) {
					return NextResponse.json({
						success: true,
						message: 'Orden ya procesada anteriormente',
						order: {
							id: existingOrder[0].id,
							order_number: existingOrder[0].order_number || 'N/A'
						}
					})
				}

				// Generar número de pedido único
				const timestamp = Date.now()
				const randomSuffix = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
				const orderNumber = `ORD-${timestamp}-${randomSuffix}`

				// Crear pedido en nuestra base de datos
				const orderResult = await query(`
					INSERT INTO orders (
						user_id, order_number, total_amount, subtotal, tax_amount, 
						shipping_amount, shipping_address, status, notes, created_at
					) VALUES (?, ?, ?, ?, ?, ?, ?, 'processing', ?, NOW())
				`, [
					userId, orderNumber, totalAmount, (totalAmount - taxAmount - shippingCost), 
					taxAmount, shippingCost, JSON.stringify(shippingAddress), 
					`PayPal Order ID: ${orderId} - Payment completed`
				])

				const dbOrderId = orderResult.insertId

				// Insertar items del pedido (evitando duplicados)
				for (const item of items) {
					// Verificar si el item ya existe para esta orden
					const existingItem = await query(`
						SELECT id FROM order_items 
						WHERE order_id = ? AND product_id = ?
					`, [dbOrderId, item.product_id])

					if (existingItem.length === 0) {
						await query(`
							INSERT INTO order_items (
								order_id, product_id, product_name, product_price, quantity, total_price
							) VALUES (?, ?, ?, ?, ?, ?)
						`, [dbOrderId, item.product_id, item.name, item.price, item.quantity, item.total])

						// Actualizar stock del producto
						await query(`
							UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?
						`, [item.quantity, item.product_id])
					}
				}

				// Limpiar carrito del usuario
				await query('DELETE FROM cart_items WHERE user_id = ?', [userId])

				return NextResponse.json({
					success: true,
					message: 'Pago procesado exitosamente',
					captureData,
					order: {
						id: dbOrderId,
						order_number: orderNumber,
						total_amount: totalAmount
					}
				})
			}

			return NextResponse.json({
				success: true,
				message: 'Pago procesado exitosamente',
				captureData
			})
		} else {
			return NextResponse.json(
				{ error: 'El pago no se completó correctamente' },
				{ status: 400 }
			)
		}

	} catch (error) {
		console.error('Error en capture-order:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}
