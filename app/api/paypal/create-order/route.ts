import { NextRequest, NextResponse } from 'next/server'

interface PayPalOrderItem {
	name: string
	quantity: string
	unit_amount: {
		currency_code: string
		value: string
	}
}

interface PayPalOrderRequest {
	intent: string
	purchase_units: Array<{
		amount: {
			currency_code: string
			value: string
			breakdown: {
				item_total: {
					currency_code: string
					value: string
				}
			}
		}
		items: PayPalOrderItem[]
	}>
	application_context: {
		return_url: string
		cancel_url: string
	}
}

export async function POST(request: NextRequest) {
	try {
		const { items, totalAmount } = await request.json()

		if (!items || items.length === 0 || !totalAmount) {
			return NextResponse.json(
				{ error: 'Items y monto total son requeridos' },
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

		// Convertir items al formato de PayPal
		const paypalItems: PayPalOrderItem[] = items.map((item: any) => ({
			name: item.name,
			quantity: item.quantity.toString(),
			unit_amount: {
				currency_code: 'USD',
				value: item.price.toFixed(2)
			}
		}))

		// Calcular el total real de los items
		const itemsTotal = items.reduce((sum: number, item: any) => 
			sum + (item.price * item.quantity), 0
		)

		// Crear orden en PayPal
		const orderData: PayPalOrderRequest = {
			intent: 'CAPTURE',
			purchase_units: [
				{
					amount: {
						currency_code: 'USD',
						value: itemsTotal.toFixed(2),
						breakdown: {
							item_total: {
								currency_code: 'USD',
								value: itemsTotal.toFixed(2)
							}
						}
					},
					items: paypalItems
				}
			],
			application_context: {
				return_url: `${process.env.NEXT_PUBLIC_APP_URL}/orders`,
				cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cart`
			}
		}

		const orderResponse = await fetch(
			'https://api-m.sandbox.paypal.com/v2/checkout/orders',
			{
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${accessToken}`,
				},
				body: JSON.stringify(orderData),
			}
		)

		if (!orderResponse.ok) {
			const errorData = await orderResponse.json()
			console.error('Error creando orden PayPal:', errorData)
			throw new Error('Error creando orden en PayPal')
		}

		const order = await orderResponse.json()

		return NextResponse.json({
			success: true,
			orderId: order.id,
			order
		})

	} catch (error) {
		console.error('Error en create-order:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}
