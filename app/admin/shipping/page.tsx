"use client"

import { useState, useEffect } from "react"
import { Search, Package, Truck, User, ShoppingBag, MapPin, Phone, Mail } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface Customer {
	id: number
	name: string
	email: string
	cedula: string
	phone: string
	address: string
	city: string
	memberSince: string
	totalOrders: number
	totalSpent: number
}

interface Order {
	id: number
	orderNumber: string
	status: string
	paymentMethod: string
	paymentStatus: string
	totalAmount: number
	trackingNumber: string
	itemCount: number
	productsSummary: string
	createdAt: string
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

export default function AdminShippingPage() {
	const [cedulaSearch, setCedulaSearch] = useState("")
	const [customer, setCustomer] = useState<Customer | null>(null)
	const [orders, setOrders] = useState<Order[]>([])
	const [loading, setLoading] = useState(false)
	const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)
	const [newStatus, setNewStatus] = useState("")
	const [trackingNumber, setTrackingNumber] = useState("")
	const [notes, setNotes] = useState("")
	const [customersWithOrders, setCustomersWithOrders] = useState<Customer[]>([])
	const [loadingCustomers, setLoadingCustomers] = useState(false)

	// Cargar lista de clientes con pedidos
	const loadCustomersWithOrders = async () => {
		try {
			setLoadingCustomers(true)
			const response = await fetch('/api/admin/customers')
			if (response.ok) {
				const data = await response.json()
				// Filtrar solo clientes que tienen pedidos
				const customersWithOrdersData = data.customers.filter((customer: Customer) => customer.totalOrders > 0)
				setCustomersWithOrders(customersWithOrdersData)
			}
		} catch (error) {
			console.error('Error cargando clientes:', error)
		} finally {
			setLoadingCustomers(false)
		}
	}

	// Seleccionar cliente por doble clic
	const selectCustomerByDoubleClick = async (selectedCustomer: Customer) => {
		try {
			setLoading(true)
			const response = await fetch(`/api/admin/search-customer?cedula=${encodeURIComponent(selectedCustomer.cedula)}`)
			if (response.ok) {
				const data = await response.json()
				setCustomer(data.customer)
				setOrders(data.orders || [])
				setCedulaSearch(selectedCustomer.cedula) // Llenar el campo de búsqueda
			}
		} catch (error) {
			console.error('Error cargando datos del cliente:', error)
			alert('Error cargando datos del cliente')
		} finally {
			setLoading(false)
		}
	}

	const searchCustomer = async () => {
		if (!cedulaSearch.trim()) {
			alert('Por favor ingrese una cédula')
			return
		}

		try {
			setLoading(true)
			const response = await fetch(`/api/admin/search-customer?cedula=${encodeURIComponent(cedulaSearch)}`)
			if (response.ok) {
				const data = await response.json()
				setCustomer(data.customer)
				setOrders(data.orders || [])
				
				if (!data.customer) {
					alert('Cliente no encontrado')
				}
			}
		} catch (error) {
			console.error('Error buscando cliente:', error)
			alert('Error buscando cliente')
		} finally {
			setLoading(false)
		}
	}

	// Función para generar número de tracking automático
	const generateTrackingNumber = () => {
		const timestamp = Date.now().toString()
		const random = Math.random().toString(36).substr(2, 6).toUpperCase()
		return `TRK-${timestamp.slice(-6)}-${random}`
	}

	const updateOrderStatus = async () => {
		if (!selectedOrderId || !newStatus) {
			alert('Por favor seleccione una orden y un estado')
			return
		}

		// Generar número de tracking automático si el estado es 'shipped' y no tiene uno
		let finalTrackingNumber = trackingNumber
		if (newStatus === 'shipped' && !trackingNumber) {
			finalTrackingNumber = generateTrackingNumber()
			setTrackingNumber(finalTrackingNumber)
		}

		try {
			const response = await fetch('/api/admin/orders', {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					id: selectedOrderId,
					status: newStatus,
					trackingNumber: finalTrackingNumber || null,
					notes: notes || null
				})
			})

			if (response.ok) {
				alert('Estado actualizado exitosamente')
				// Actualizar la orden en la lista local
				setOrders(orders.map(order => 
					order.id === selectedOrderId 
						? { ...order, status: newStatus, trackingNumber: trackingNumber || order.trackingNumber }
						: order
				))
				// Limpiar formulario
				setSelectedOrderId(null)
				setNewStatus("")
				setTrackingNumber("")
				setNotes("")
			} else {
				alert('Error actualizando estado')
			}
		} catch (error) {
			console.error('Error actualizando orden:', error)
			alert('Error actualizando orden')
		}
	}

	const selectOrder = (order: Order) => {
		setSelectedOrderId(order.id)
		setNewStatus(order.status)
		setTrackingNumber(order.trackingNumber || "")
	}

	// Efecto para cargar clientes al montar el componente
	useEffect(() => {
		loadCustomersWithOrders()
	}, [])

	// Efecto para generar tracking automáticamente cuando el estado cambia a 'shipped'
	useEffect(() => {
		if (newStatus === 'shipped' && selectedOrderId && !trackingNumber) {
			const autoTrackingNumber = generateTrackingNumber()
			setTrackingNumber(autoTrackingNumber)
		}
	}, [newStatus, selectedOrderId])

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-3xl font-bold">Procesamiento de Envíos</h1>
				<Button 
					variant="outline"
					onClick={() => {
						setCustomer(null)
						setOrders([])
						setCedulaSearch("")
						setSelectedOrderId(null)
						loadCustomersWithOrders()
					}}
				>
					Limpiar y Recargar
				</Button>
			</div>

			{/* Búsqueda por cédula */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center">
						<Search className="h-5 w-5 mr-2" />
						Buscar Cliente por Cédula
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="flex gap-4">
						<Input
							placeholder="Cédula"
							value={cedulaSearch}
							onChange={(e) => setCedulaSearch(e.target.value)}
							onKeyPress={(e) => e.key === 'Enter' && searchCustomer()}
							className="flex-1"
						/>
						<Button onClick={searchCustomer} disabled={loading}>
							{loading ? 'Buscando...' : 'Buscar'}
						</Button>
					</div>
				</CardContent>
			</Card>

			{/* Lista de clientes con pedidos */}
			{!customer && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center">
							<User className="h-5 w-5 mr-2" />
							Clientes con Pedidos Disponibles
						</CardTitle>
					</CardHeader>
					<CardContent>
						{loadingCustomers ? (
							<div className="text-center py-8">
								<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
								<p className="mt-2 text-gray-500">Cargando clientes...</p>
							</div>
						) : customersWithOrders.length > 0 ? (
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
								{customersWithOrders.map((customer) => (
									<div
										key={customer.id}
										className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
										onDoubleClick={() => selectCustomerByDoubleClick(customer)}
										title="Doble clic para seleccionar"
									>
										<div className="space-y-2">
											<div className="font-medium text-gray-900">{customer.name}</div>
											<div className="text-sm text-gray-600">
												<div className="flex items-center">
													<Mail className="h-3 w-3 mr-1" />
													{customer.email}
												</div>
												<div className="flex items-center mt-1">
													<Phone className="h-3 w-3 mr-1" />
													{customer.phone}
												</div>
												<div className="flex items-center mt-1">
													<MapPin className="h-3 w-3 mr-1" />
													{customer.city}
												</div>
											</div>
											<div className="flex justify-between items-center pt-2 border-t">
												<span className="text-sm font-medium text-blue-600">
													{customer.totalOrders} pedidos
												</span>
												<span className="text-sm font-medium text-green-600">
													${customer.totalSpent.toFixed(2)}
												</span>
											</div>
										</div>
									</div>
								))}
							</div>
						) : (
							<div className="text-center py-8 text-gray-500">
								<User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
								<p>No hay clientes con pedidos registrados</p>
							</div>
						)}

					</CardContent>
				</Card>
			)}

			{/* Información del cliente */}
			{customer && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center">
							<User className="h-5 w-5 mr-2" />
							Información del Cliente
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
							<div className="space-y-4">
								<div>
									<strong>Nombre:</strong> {customer.name}
								</div>
								<div className="flex items-center">
									<Mail className="h-4 w-4 mr-2 text-gray-500" />
									{customer.email}
								</div>
								<div className="flex items-center">
									<Phone className="h-4 w-4 mr-2 text-gray-500" />
									{customer.phone}
								</div>
							</div>
							<div className="space-y-4">
								<div>
									<strong>Cédula:</strong> {customer.cedula}
								</div>
								<div className="flex items-center">
									<MapPin className="h-4 w-4 mr-2 text-gray-500" />
									{customer.address}, {customer.city}
								</div>
								<div>
									<strong>Cliente desde:</strong> {new Date(customer.memberSince).toLocaleDateString()}
								</div>
							</div>
							<div className="space-y-4">
								<div className="flex items-center">
									<ShoppingBag className="h-4 w-4 mr-2 text-gray-500" />
									<strong>{customer.totalOrders}</strong> órdenes totales
								</div>
								<div>
									<strong>Total gastado:</strong> ${customer.totalSpent.toFixed(2)}
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Órdenes del cliente */}
			{orders.length > 0 && (
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<Card>
						<CardHeader>
							<CardTitle>Órdenes del Cliente</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								{orders.map((order) => (
									<div 
										key={order.id}
										className={`p-4 border rounded-lg cursor-pointer transition-colors ${
											selectedOrderId === order.id ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'
										}`}
										onClick={() => selectOrder(order)}
									>
										<div className="flex justify-between items-start mb-2">
											<div>
												<h4 className="font-medium">{order.orderNumber}</h4>
												<p className="text-sm text-gray-500">
													{new Date(order.createdAt).toLocaleDateString()}
												</p>
											</div>
											<Badge className={statusColors[order.status as keyof typeof statusColors]}>
												{statusLabels[order.status as keyof typeof statusLabels]}
											</Badge>
										</div>
										<div className="text-sm text-gray-600 mb-2">
											{order.productsSummary}
										</div>
										<div className="flex justify-between items-center">
											<span className="font-medium">${order.totalAmount.toFixed(2)}</span>
											{order.trackingNumber && (
												<span className="text-sm text-blue-600">
													Tracking: {order.trackingNumber}
												</span>
											)}
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>

					{/* Procesamiento de envío */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center">
								<Package className="h-5 w-5 mr-2" />
								Procesar Envío
							</CardTitle>
						</CardHeader>
						<CardContent>
							{selectedOrderId ? (
								<div className="space-y-4">
									<div>
										<label className="block text-sm font-medium mb-2">Estado de la Orden:</label>
										<Select value={newStatus} onValueChange={setNewStatus}>
											<SelectTrigger>
												<SelectValue placeholder="Seleccionar estado" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="pending">Pendiente</SelectItem>
												<SelectItem value="confirmed">Confirmado</SelectItem>
												<SelectItem value="processing">Procesando</SelectItem>
												<SelectItem value="shipped">Enviado</SelectItem>
												<SelectItem value="delivered">Entregado</SelectItem>
												<SelectItem value="cancelled">Cancelado</SelectItem>
											</SelectContent>
										</Select>
									</div>

									<div>
										<label className="block text-sm font-medium mb-2">
											Número de Tracking:
											{newStatus === 'shipped' && !trackingNumber && (
												<span className="text-sm text-blue-600 ml-2">(Se generará automáticamente)</span>
											)}
										</label>
										<Input
											value={trackingNumber}
											onChange={(e) => setTrackingNumber(e.target.value)}
											placeholder={newStatus === 'shipped' ? "Se generará automáticamente al enviar" : "Número de tracking (opcional)"}
											readOnly={newStatus === 'shipped' && trackingNumber !== ""}
											className={trackingNumber && newStatus === 'shipped' ? "bg-gray-50" : ""}
										/>
										{newStatus === 'shipped' && trackingNumber && (
											<p className="text-xs text-green-600 mt-1">✓ Número de tracking generado automáticamente</p>
										)}
									</div>

									<div>
										<label className="block text-sm font-medium mb-2">Notas adicionales:</label>
										<Textarea
											value={notes}
											onChange={(e) => setNotes(e.target.value)}
											placeholder="Notas sobre el envío o procesamiento"
											rows={3}
										/>
									</div>

									<Button onClick={updateOrderStatus} className="w-full">
										<Truck className="h-4 w-4 mr-2" />
										Actualizar Estado del Envío
									</Button>
								</div>
							) : (
								<div className="text-center text-gray-500 py-8">
									Seleccione una orden para procesar el envío
								</div>
							)}
						</CardContent>
					</Card>
				</div>
			)}


		</div>
	)
}

