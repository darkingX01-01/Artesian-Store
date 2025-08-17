"use client"

import { useState, useEffect, useCallback, useMemo, memo } from "react"
import { Search, Eye, Package, Truck, CheckCircle, XCircle, Clock, DollarSign, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"

interface Order {
	id: number
	orderNumber: string
	customerName: string
	customerEmail: string
	customerCedula: string
	customerPhone: string
	status: string
	paymentMethod: string
	paymentStatus: string
	totalAmount: number
	taxAmount: number
	shippingCost: number
	shippingAddress: any
	trackingNumber: string
	itemCount: number
	productsSummary: string
	paypalOrderId: string
	createdAt: string
	updatedAt: string
}

interface OrderDetails {
	id: number
	orderNumber: string
	customer: {
		id: number
		name: string
		email: string
		cedula: string
		phone: string
		address: string
		city: string
	}
	status: string
	paymentMethod: string
	paymentStatus: string
	totalAmount: number
	taxAmount: number
	shippingCost: number
	shippingAddress: any
	trackingNumber: string
	notes: string
	paypalOrderId: string
	createdAt: string
	updatedAt: string
	items: Array<{
		id: number
		productId: number
		productName: string
		currentProductName: string
		productPrice: number
		currentProductPrice: number
		quantity: number
		totalPrice: number
		productImage: string
	}>
}

const statusColors = {
	pending: "bg-yellow-100 text-yellow-800",
	confirmed: "bg-blue-100 text-blue-800",
	processing: "bg-purple-100 text-purple-800",
	shipped: "bg-orange-100 text-orange-800",
	delivered: "bg-green-100 text-green-800",
	cancelled: "bg-red-100 text-red-800"
}

const statusLabels = {
	pending: "Pendiente",
	confirmed: "Confirmado",
	processing: "Procesando",
	shipped: "Enviado",
	delivered: "Entregado",
	cancelled: "Cancelado"
}

export default function AdminOrdersPage() {
	const [orders, setOrders] = useState<Order[]>([])
	const [loading, setLoading] = useState(true)
	const [searchTerm, setSearchTerm] = useState("")
	const [statusFilter, setStatusFilter] = useState("Todos")
	const [selectedOrder, setSelectedOrder] = useState<OrderDetails | null>(null)
	const [orderDetailsLoading, setOrderDetailsLoading] = useState(false)
	const [lastUpdateKey, setLastUpdateKey] = useState(0)

	const loadOrders = useCallback(async () => {
		try {
			setLoading(true)
			const params = new URLSearchParams()
			if (statusFilter !== "Todos") params.append('status', statusFilter)
			if (searchTerm.trim()) params.append('search', searchTerm.trim())

			const response = await fetch(`/api/admin/orders?${params.toString()}`)
			if (response.ok) {
				const data = await response.json()
				setOrders(data.orders || [])
			} else {
				console.error('Error response:', await response.text())
			}
		} catch (error) {
			console.error('Error cargando órdenes:', error)
		} finally {
			setLoading(false)
		}
	}, [statusFilter, searchTerm])

	const handleDeleteOrder = async (orderId: number, orderNumber: string) => {
		if (!confirm(`¿Estás seguro de que quieres eliminar la orden ${orderNumber}? Esta acción no se puede deshacer.`)) {
			return
		}

		try {
			const response = await fetch('/api/admin/orders', {
				method: 'DELETE',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ id: orderId })
			})

			if (response.ok) {
				alert('Orden eliminada exitosamente')
				loadOrders() // Recargar la lista
			} else {
				const errorData = await response.json()
				alert(`Error: ${errorData.error || 'No se pudo eliminar la orden'}`)
			}
		} catch (error) {
			console.error('Error eliminando orden:', error)
			alert('Error eliminando la orden')
		}
	}

	const loadOrderDetails = async (orderId: number) => {
		try {
			setOrderDetailsLoading(true)
			const response = await fetch(`/api/admin/orders/${orderId}`)
			if (response.ok) {
				const data = await response.json()
				setSelectedOrder(data.order)
			}
		} catch (error) {
			console.error('Error cargando detalles de orden:', error)
		} finally {
			setOrderDetailsLoading(false)
		}
	}

	const updateOrderStatus = async (orderId: number, newStatus: string, trackingNumber?: string) => {
		try {
			const response = await fetch('/api/admin/orders', {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					id: orderId,
					status: newStatus,
					trackingNumber
				})
			})

			if (response.ok) {
				loadOrders()
				if (selectedOrder && selectedOrder.id === orderId) {
					loadOrderDetails(orderId)
				}
			}
		} catch (error) {
			console.error('Error actualizando orden:', error)
		}
	}

	// Debounced search and filter effect
	useEffect(() => {
		const timeoutId = setTimeout(() => {
			loadOrders()
		}, searchTerm.trim() ? 500 : 0) // 500ms delay para búsqueda, inmediato para cambios de filtro

		return () => clearTimeout(timeoutId)
	}, [loadOrders])

	const getStatusIcon = (status: string) => {
		switch (status) {
			case 'pending': return <Clock className="h-4 w-4" />
			case 'confirmed': return <CheckCircle className="h-4 w-4" />
			case 'processing': return <Package className="h-4 w-4" />
			case 'shipped': return <Truck className="h-4 w-4" />
			case 'delivered': return <CheckCircle className="h-4 w-4" />
			case 'cancelled': return <XCircle className="h-4 w-4" />
			default: return <Clock className="h-4 w-4" />
		}
	}

	// Memoizar las órdenes filtradas para evitar re-renders innecesarios
	const filteredOrders = useMemo(() => {
		return orders.filter(order => {
			const matchesSearch = searchTerm === "" || 
				order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
				order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
				order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())
			
			const matchesStatus = statusFilter === "Todos" || order.status === statusFilter
			
			return matchesSearch && matchesStatus
		})
	}, [orders, searchTerm, statusFilter])

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-3xl font-bold">Gestión de Órdenes</h1>
			</div>

			{/* Filtros */}
			<Card>
				<CardHeader>
					<CardTitle>Filtros</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="flex flex-col sm:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Buscar por número de orden, cédula, nombre o email..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-[200px]">
								<SelectValue placeholder="Estado" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="Todos">Todos los estados</SelectItem>
								<SelectItem value="pending">Pendiente</SelectItem>
								<SelectItem value="confirmed">Confirmado</SelectItem>
								<SelectItem value="processing">Procesando</SelectItem>
								<SelectItem value="shipped">Enviado</SelectItem>
								<SelectItem value="delivered">Entregado</SelectItem>
								<SelectItem value="cancelled">Cancelado</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Tabla de órdenes */}
			<Card>
				<CardHeader>
					<CardTitle>Órdenes</CardTitle>
				</CardHeader>
				<CardContent>
					{loading ? (
						<div className="text-center py-4">Cargando órdenes...</div>
					) : filteredOrders.length === 0 ? (
						<div className="text-center py-4">No se encontraron órdenes</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Orden</TableHead>
									<TableHead>Cliente</TableHead>
									<TableHead>Estado</TableHead>
									<TableHead>Pago</TableHead>
									<TableHead>Total</TableHead>
									<TableHead>Fecha</TableHead>
									<TableHead>Acciones</TableHead>
								</TableRow>
							</TableHeader>
													<TableBody>
							{filteredOrders.map((order) => (
									<TableRow key={order.id}>
										<TableCell>
											<div>
												<div className="font-medium">{order.orderNumber}</div>
												<div className="text-sm text-gray-500">
													{order.itemCount} producto(s)
												</div>
											</div>
										</TableCell>
										<TableCell>
											<div>
												<div className="font-medium">{order.customerName}</div>
												<div className="text-sm text-gray-500">{order.customerCedula}</div>
											</div>
										</TableCell>
										<TableCell>
											<Badge className={statusColors[order.status as keyof typeof statusColors]}>
												{getStatusIcon(order.status)}
												<span className="ml-1">{statusLabels[order.status as keyof typeof statusLabels]}</span>
											</Badge>
										</TableCell>
										<TableCell>
											<div>
												<div className="capitalize">{order.paymentMethod}</div>
												<div className="text-sm text-gray-500">{order.paymentStatus}</div>
											</div>
										</TableCell>
										<TableCell>
											<div className="font-medium">${order.totalAmount.toFixed(2)}</div>
										</TableCell>
										<TableCell>
											{new Date(order.createdAt).toLocaleDateString('es-ES')}
										</TableCell>
										<TableCell>
											<div className="flex space-x-2">
												<Dialog>
													<DialogTrigger asChild>
														<Button
															variant="outline"
															size="sm"
															onClick={() => loadOrderDetails(order.id)}
														>
															<Eye className="h-4 w-4 mr-1" />
															Ver
														</Button>
													</DialogTrigger>
												<DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
													<DialogHeader>
														<DialogTitle>Detalles de Orden #{selectedOrder?.orderNumber}</DialogTitle>
													</DialogHeader>
													{orderDetailsLoading ? (
														<div className="text-center py-4">Cargando detalles...</div>
													) : selectedOrder ? (
														<OrderDetailsModal 
															order={selectedOrder} 
														/>
													) : null}
												</DialogContent>
											</Dialog>
											<Button
												variant="destructive"
												size="sm"
												onClick={() => handleDeleteOrder(order.id, order.orderNumber)}
											>
												<Trash2 className="h-4 w-4 mr-1" />
												Eliminar
											</Button>
										</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</div>
	)
}

function OrderDetailsModal({ order }: { order: OrderDetails }) {

	return (
		<div className="space-y-6">
			{/* Información del cliente */}
			<Card>
				<CardHeader>
					<CardTitle>Información del Cliente</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-2 gap-4">
						<div>
							<strong>Nombre:</strong> {order.customer.name}
						</div>
						<div>
							<strong>Cédula:</strong> {order.customer.cedula}
						</div>
						<div>
							<strong>Email:</strong> {order.customer.email}
						</div>
						<div>
							<strong>Teléfono:</strong> {order.customer.phone}
						</div>
						<div className="col-span-2">
							<strong>Dirección:</strong> {order.customer.address}, {order.customer.city}
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Productos */}
			<Card>
				<CardHeader>
					<CardTitle>Productos</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{order.items.map((item) => (
							<div key={`order-item-${item.id}`} className="flex items-center space-x-4 p-4 border rounded-lg">
								<img 
									src={item.productImage} 
									alt={item.productName}
									className="w-16 h-16 object-cover rounded"
								/>
								<div className="flex-1">
									<div className="font-medium">{item.productName}</div>
									<div className="text-sm text-gray-500">
										Cantidad: {item.quantity} | Precio: ${item.productPrice.toFixed(2)}
									</div>
								</div>
								<div className="text-right">
									<div className="font-medium">${item.totalPrice.toFixed(2)}</div>
								</div>
							</div>
						))}
					</div>
					<Separator className="my-4" />
					<div className="space-y-2">
						<div className="flex justify-between">
							<span>Subtotal:</span>
							<span>${(order.totalAmount - order.taxAmount - order.shippingCost).toFixed(2)}</span>
						</div>
						<div className="flex justify-between">
							<span>Impuestos:</span>
							<span>${order.taxAmount.toFixed(2)}</span>
						</div>
						<div className="flex justify-between">
							<span>Envío:</span>
							<span>${order.shippingCost.toFixed(2)}</span>
						</div>
						<div className="flex justify-between font-bold text-lg">
							<span>Total:</span>
							<span>${order.totalAmount.toFixed(2)}</span>
						</div>
					</div>
				</CardContent>
			</Card>


		</div>
	)
}
