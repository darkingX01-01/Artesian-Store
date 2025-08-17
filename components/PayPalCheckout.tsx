"use client"

import { useState } from 'react'
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { useToast } from '@/contexts/ToastContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

interface PayPalCheckoutProps {
	totalAmount: number
	items: Array<{
		id: number
		name: string
		price: number
		quantity: number
		product_id: number
		total: number
	}>
	shippingAddress?: any
	taxAmount?: number
	shippingCost?: number
	onSuccess?: (data: any) => void
	onError?: (error: any) => void
}

export default function PayPalCheckout({
	totalAmount,
	items,
	shippingAddress,
	taxAmount = 0,
	shippingCost = 0,
	onSuccess,
	onError
}: PayPalCheckoutProps) {
	const { user } = useAuth()
	const { clearCart } = useCart()
	const { showSuccess, showError } = useToast()
	const [isProcessing, setIsProcessing] = useState(false)

	const initialOptions = {
		clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!,
		currency: "USD",
		intent: "capture"
	}

	const createOrder = async () => {
		try {
			setIsProcessing(true)

			// Preparar items para PayPal
			const paypalItems = items.map(item => ({
				name: item.name,
				quantity: item.quantity,
				price: item.price,
				product_id: item.product_id,
				total: item.total
			}))

			const response = await fetch('/api/paypal/create-order', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					items: paypalItems,
					totalAmount: totalAmount
				})
			})

			if (!response.ok) {
				throw new Error('Error creando la orden de PayPal')
			}

			const data = await response.json()
			return data.orderId

		} catch (error) {
			console.error('Error creando orden:', error)
			showError('Error', 'No se pudo crear la orden de pago')
			throw error
		} finally {
			setIsProcessing(false)
		}
	}

	const onApprove = async (data: any) => {
		try {
			setIsProcessing(true)

			// Preparar datos de la orden para nuestra base de datos
			const orderData = {
				userId: user?.id,
				items: items,
				shippingAddress: shippingAddress || {},
				totalAmount,
				taxAmount,
				shippingCost
			}

			const response = await fetch('/api/paypal/capture-order', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					orderId: data.orderID,
					orderData
				})
			})

			if (!response.ok) {
				throw new Error('Error capturando el pago')
			}

			const result = await response.json()
			
			if (result.success) {
				showSuccess('¡Pago exitoso!', 'Tu pedido ha sido procesado correctamente')
				clearCart()
				
				if (onSuccess) {
					onSuccess(result)
				}
			} else {
				throw new Error(result.message || 'Error procesando el pago')
			}

		} catch (error) {
			console.error('Error capturando orden:', error)
			showError('Error en el pago', 'No se pudo procesar el pago. Inténtalo de nuevo.')
			
			if (onError) {
				onError(error)
			}
		} finally {
			setIsProcessing(false)
		}
	}

	const onErrorHandler = (error: any) => {
		console.error('Error de PayPal:', error)
		showError('Error', 'Hubo un problema con PayPal. Inténtalo de nuevo.')
		
		if (onError) {
			onError(error)
		}
	}

	const onCancel = () => {
		showError('Pago cancelado', 'El pago fue cancelado')
	}

	if (!user) {
		return (
			<Card className="p-6">
				<CardHeader>
					<CardTitle>Inicia sesión para continuar</CardTitle>
				</CardHeader>
				<CardContent>
					<p>Debes iniciar sesión para proceder con el pago.</p>
				</CardContent>
			</Card>
		)
	}

	if (!process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID) {
		return (
			<Card className="p-6">
				<CardHeader>
					<CardTitle>Error de configuración</CardTitle>
				</CardHeader>
				<CardContent>
					<p>PayPal no está configurado correctamente.</p>
				</CardContent>
			</Card>
		)
	}

	return (
		<Card className="p-6">
			<CardHeader>
				<CardTitle>Pagar con PayPal</CardTitle>
			</CardHeader>
			<CardContent>
				{isProcessing && (
					<div className="flex items-center justify-center p-4">
						<Loader2 className="h-6 w-6 animate-spin mr-2" />
						<span>Procesando pago...</span>
					</div>
				)}
				
				<PayPalScriptProvider options={initialOptions}>
					<PayPalButtons
						style={{
							layout: "vertical",
							color: "gold",
							shape: "rect",
							label: "paypal"
						}}
						disabled={isProcessing}
						createOrder={createOrder}
						onApprove={onApprove}
						onError={onErrorHandler}
						onCancel={onCancel}
					/>
				</PayPalScriptProvider>

				<div className="mt-4 text-sm text-gray-500">
					<p>Al proceder con el pago, aceptas nuestros términos y condiciones.</p>
					<p>Total a pagar: <span className="font-semibold">${totalAmount.toFixed(2)} USD</span></p>
				</div>
			</CardContent>
		</Card>
	)
}

