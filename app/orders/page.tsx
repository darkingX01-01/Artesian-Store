"use client"

import { useState, useEffect } from "react"
import { Package, Calendar, MapPin, CreditCard, Truck, CheckCircle, Clock, XCircle, Eye } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/contexts/ToastContext"
import Header from "@/components/Header"

interface OrderItem {
	id: number
	productId: number
	productName: string
	productImage: string
	quantity: number
	price: number
}

interface Order {
	id: number
	orderNumber: string
	status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
	total?: number
	total_amount?: number | string
	createdAt: string
	shippingAddress: string
	items: OrderItem[]
}

export default function OrdersPage() {
	const [orders, setOrders] = useState<Order[]>([])
	const [loading, setLoading] = useState(true)
	const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
	const { user, isAuthenticated } = useAuth()
	const { showError } = useToast()
	const router = useRouter()

	// Función helper para formatear precios de forma segura
	const formatPrice = (value: any): string => {
		const numValue = Number(value || 0)
		return isNaN(numValue) ? "0.00" : numValue.toFixed(2)
	}

	// Cargar pedidos del usuario
	const loadOrders = async () => {
		if (!isAuthenticated || !user) {
			setOrders([])
			setLoading(false)
			return
		}

		try {
			const response = await fetch(`/api/orders?userId=${user.id}`)
			if (response.ok) {
				const data = await response.json()
				console.log('Data from API:', data) // Debug: ver datos de la API
				if (Array.isArray(data.orders)) {
					// Transformar los datos para asegurar tipos correctos y eliminar duplicados
					const transformedOrders = data.orders.map((order: any) => {
						console.log('Order createdAt field:', order.created_at, 'Order data:', order) // Debug: ver campo de fecha específicamente
						// Eliminar items duplicados basándose en product_id
						const uniqueItems = order.items ? order.items.filter((item: any, index: number, arr: any[]) => 
							arr.findIndex(i => i.productId === item.productId) === index
						) : []
						
						return {
							...order,
							createdAt: order.created_at || order.createdAt, // Mapear correctamente el campo de fecha
							total: Number(order.total_amount || order.total || 0),
							total_amount: Number(order.total_amount || order.total || 0),
							items: uniqueItems
						}
					})
					setOrders(transformedOrders)
				} else {
					setOrders([])
				}
			} else {
				console.error('Error loading orders:', response.status, response.statusText)
				showError('Error al cargar pedidos')
				setOrders([])
			}
		} catch (error) {
			console.error('Error cargando pedidos:', error)
			showError('Error al cargar pedidos')
		} finally {
			setLoading(false)
		}
	}

	// Redirigir si no está autenticado
	useEffect(() => {
		if (!isAuthenticated) {
			router.push('/auth/login')
			return
		}
		loadOrders()
	}, [user, isAuthenticated, router])

	const getStatusColor = (status: string) => {
		switch (status) {
			case 'pending':
				return 'bg-yellow-100 text-yellow-800'
			case 'processing':
				return 'bg-blue-100 text-blue-800'
			case 'shipped':
				return 'bg-purple-100 text-purple-800'
			case 'delivered':
				return 'bg-green-100 text-green-800'
			case 'cancelled':
				return 'bg-red-100 text-red-800'
			default:
				return 'bg-gray-100 text-gray-800'
		}
	}

	const getStatusIcon = (status: string) => {
		switch (status) {
			case 'pending':
				return <Clock className="h-4 w-4" />
			case 'processing':
				return <Package className="h-4 w-4" />
			case 'shipped':
				return <Truck className="h-4 w-4" />
			case 'delivered':
				return <CheckCircle className="h-4 w-4" />
			case 'cancelled':
				return <XCircle className="h-4 w-4" />
			default:
				return <Clock className="h-4 w-4" />
		}
	}

	const getStatusText = (status: string) => {
		switch (status) {
			case 'pending':
				return 'Pendiente'
			case 'processing':
				return 'Procesando'
			case 'shipped':
				return 'Enviado'
			case 'delivered':
				return 'Entregado'
			case 'cancelled':
				return 'Cancelado'
			default:
				return 'Desconocido'
		}
	}

	if (!isAuthenticated) {
		return <div>Redirigiendo...</div>
	}

	if (loading) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
				<Header />
				<div className="container mx-auto px-4 py-12">
					<div className="flex items-center justify-center">
						<div className="text-center">
							<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
							<p className="mt-4 text-gray-600">Cargando pedidos...</p>
						</div>
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
			<Header />

			<div className="container mx-auto px-4 py-12">
				{/* Título */}
				<div className="mb-8">
					<h1 className="text-3xl font-bold text-gray-900 mb-2">Mis Pedidos</h1>
					<p className="text-gray-600">Aquí puedes ver el historial de todos tus pedidos</p>
				</div>

				{(!orders || orders.length === 0) ? (
					/* Estado vacío */
					<Card className="p-12 text-center">
						<div className="flex flex-col items-center">
							<Package className="h-16 w-16 text-gray-400 mb-4" />
							<h3 className="text-xl font-semibold text-gray-900 mb-2">
								No tienes pedidos aún
							</h3>
							<p className="text-gray-600 mb-6">
								¡Explora nuestros productos y haz tu primer pedido!
							</p>
							<Link href="/products">
								<Button className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
									Explorar Productos
								</Button>
							</Link>
						</div>
					</Card>
				) : (
					/* Lista de pedidos */
					<div className="space-y-6">
						{(orders || []).map((order) => (
							<Card key={order.id} className="overflow-hidden">
								<CardHeader className="bg-gray-50 border-b">
									<div className="flex items-center justify-between">
										<div>
											<CardTitle className="text-lg font-semibold">
												Pedido #{order.orderNumber}
											</CardTitle>
											<p className="text-sm text-gray-600 mt-1">
												<Calendar className="h-4 w-4 inline mr-1" />
												{order.createdAt ? new Date(order.createdAt).toLocaleDateString('es-ES', {
													year: 'numeric',
													month: 'long',
													day: 'numeric'
												}) : 'Fecha no disponible'}
											</p>
										</div>
										<div className="text-right">
											<Badge className={`${getStatusColor(order.status)} mb-2`}>
												{getStatusIcon(order.status)}
												<span className="ml-1">{getStatusText(order.status)}</span>
											</Badge>
											<p className="text-lg font-bold text-orange-600">
												${formatPrice(order.total_amount || order.total)}
											</p>
										</div>
									</div>
								</CardHeader>

								<CardContent className="p-6">
									{/* Dirección de envío */}
									<div className="mb-4">
										<div className="flex items-start space-x-2 text-sm text-gray-600">
											<MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
											<span>{order.shippingAddress}</span>
										</div>
									</div>

									<Separator className="my-4" />

									{/* Items del pedido */}
									<div className="space-y-3">
										<h4 className="font-medium text-gray-900">Productos</h4>
										{order.items.map((item, index) => (
											<div key={`${order.id}-${item.id}-${index}`} className="flex items-center space-x-4">
												<div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
													<Package className="h-6 w-6 text-gray-400" />
												</div>
												<div className="flex-1">
													<p className="font-medium text-gray-900">{item.productName}</p>
													<p className="text-sm text-gray-600">
														Cantidad: {item.quantity} × ${item.price.toFixed(2)}
													</p>
												</div>
												<div className="text-right">
													<p className="font-medium">
														${(item.quantity * item.price).toFixed(2)}
													</p>
												</div>
											</div>
										))}
									</div>

									{/* Acciones */}
									<div className="flex justify-between items-center mt-6 pt-4 border-t">
										<div className="flex space-x-3">
											{order.status === 'delivered' && (
												<Button variant="outline" size="sm">
													Recomprar
												</Button>
											)}
											{(order.status === 'pending' || order.status === 'processing') && (
												<Button variant="outline" size="sm">
													Cancelar Pedido
												</Button>
											)}
										</div>
										<Dialog>
											<DialogTrigger asChild>
												<Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
													<Eye className="h-4 w-4 mr-2" />
													Ver Detalles
												</Button>
											</DialogTrigger>
											<DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
												<DialogHeader>
													<DialogTitle>Detalles del Pedido #{order.orderNumber}</DialogTitle>
												</DialogHeader>
												<div className="space-y-6">
													{/* Información del pedido */}
													<div className="grid grid-cols-2 gap-4">
														<div>
															<h4 className="font-semibold text-gray-900">Estado</h4>
															<Badge className={`${getStatusColor(order.status)} mt-1`}>
																{getStatusIcon(order.status)}
																<span className="ml-1">{getStatusText(order.status)}</span>
															</Badge>
														</div>
														<div>
															<h4 className="font-semibold text-gray-900">Fecha</h4>
															<p className="text-sm text-gray-600 mt-1">
																{order.createdAt ? new Date(order.createdAt).toLocaleDateString('es-ES', {
																	year: 'numeric',
																	month: 'long',
																	day: 'numeric',
																	hour: '2-digit',
																	minute: '2-digit'
																}) : 'Fecha no disponible'}
															</p>
														</div>
														<div>
															<h4 className="font-semibold text-gray-900">Total</h4>
															<p className="text-lg font-bold text-orange-600">${formatPrice(order.total_amount || order.total)}</p>
														</div>
														<div>
															<h4 className="font-semibold text-gray-900">Número de Seguimiento</h4>
															<p className="text-sm text-gray-600">{order.tracking_number || 'No asignado'}</p>
														</div>
													</div>

													{/* Dirección de envío */}
													<div>
														<h4 className="font-semibold text-gray-900 mb-2">Dirección de Envío</h4>
														<div className="bg-gray-50 p-3 rounded-lg">
															<p className="text-sm text-gray-600">{order.shippingAddress}</p>
														</div>
													</div>

													{/* Productos */}
													<div>
														<h4 className="font-semibold text-gray-900 mb-3">Productos</h4>
														<div className="space-y-3">
															{order.items.map((item, index) => (
																<div key={`order-item-${item.id}-${index}`} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
																	<div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
																		<Package className="h-6 w-6 text-gray-400" />
																	</div>
																	<div className="flex-1">
																		<p className="font-medium text-gray-900">{item.productName}</p>
																		<p className="text-sm text-gray-600">
																			Cantidad: {item.quantity} × ${item.price.toFixed(2)}
																		</p>
																	</div>
																	<div className="text-right">
																		<p className="font-medium">
																			${(item.quantity * item.price).toFixed(2)}
																		</p>
																	</div>
																</div>
															))}
														</div>
													</div>
												</div>
											</DialogContent>
										</Dialog>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				)}

				{/* Botón para volver */}
				<div className="mt-8 text-center">
					<Link href="/profile">
						<Button variant="outline">
							Volver al Perfil
						</Button>
					</Link>
				</div>
			</div>
		</div>
	)
}

