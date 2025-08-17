"use client"

import { useState, useEffect } from "react"
import { Calendar, DollarSign, TrendingUp, Users, Package, Search, Filter } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface HistoryOrder {
	id: number
	orderNumber: string
	customerName: string
	customerEmail: string
	customerCedula: string
	status: string
	paymentMethod: string
	paymentStatus: string
	totalAmount: number
	itemCount: number
	productsSummary: string
	createdAt: string
}

interface HistoryStats {
	totalOrders: number
	totalRevenue: number
	averageOrderValue: number
	completedOrders: number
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

export default function AdminHistoryPage() {
	const [orders, setOrders] = useState<HistoryOrder[]>([])
	const [stats, setStats] = useState<HistoryStats>({
		totalOrders: 0,
		totalRevenue: 0,
		averageOrderValue: 0,
		completedOrders: 0
	})
	const [loading, setLoading] = useState(true)
	const [searchTerm, setSearchTerm] = useState("")
	const [statusFilter, setStatusFilter] = useState("Todos")
	const [dateFilter, setDateFilter] = useState("Todos")
	const [total, setTotal] = useState(0)

	const loadHistory = async () => {
		try {
			setLoading(true)
			const params = new URLSearchParams()
			if (statusFilter !== "Todos") params.append('status', statusFilter)
			if (searchTerm) params.append('search', searchTerm)

			const response = await fetch(`/api/admin/orders?${params.toString()}`)
			if (response.ok) {
				const data = await response.json()
				setOrders(data.orders || [])
				setTotal(data.total || 0)
				
				// Calcular estadísticas
				calculateStats(data.orders || [])
			}
		} catch (error) {
			console.error('Error cargando historial:', error)
		} finally {
			setLoading(false)
		}
	}

	const calculateStats = (ordersList: HistoryOrder[]) => {
		const totalOrders = ordersList.length
		const totalRevenue = ordersList.reduce((sum, order) => sum + order.totalAmount, 0)
		const completedOrders = ordersList.filter(order => 
			order.status === 'delivered' || order.status === 'completed'
		).length
		const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

		setStats({
			totalOrders,
			totalRevenue,
			averageOrderValue,
			completedOrders
		})
	}



	const exportToCSV = () => {
		const headers = [
			'Número de Orden',
			'Cliente',
			'Cédula',
			'Email',
			'Estado',
			'Método de Pago',
			'Total',
			'Productos',
			'Fecha'
		].join(',')

		const csvData = orders.map(order => [
			order.orderNumber,
			`"${order.customerName}"`,
			order.customerCedula,
			order.customerEmail,
			statusLabels[order.status as keyof typeof statusLabels],
			order.paymentMethod,
			order.totalAmount.toFixed(2),
			`"${order.productsSummary}"`,
			new Date(order.createdAt).toLocaleDateString()
		].join(',')).join('\n')

		const csvContent = `${headers}\n${csvData}`
		const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
		const link = document.createElement('a')
		
		if (link.download !== undefined) {
			const url = URL.createObjectURL(blob)
			link.setAttribute('href', url)
			link.setAttribute('download', `historial_compras_${new Date().toISOString().split('T')[0]}.csv`)
			link.style.visibility = 'hidden'
			document.body.appendChild(link)
			link.click()
			document.body.removeChild(link)
		}
	}

	useEffect(() => {
		loadHistory()
	}, [statusFilter, searchTerm])

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-3xl font-bold">Historial de Compras</h1>
				<Button onClick={exportToCSV} variant="outline">
					<TrendingUp className="h-4 w-4 mr-2" />
					Exportar CSV
				</Button>
			</div>

			{/* Estadísticas */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Órdenes</CardTitle>
						<Package className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.totalOrders}</div>
						<p className="text-xs text-muted-foreground">
							Órdenes registradas
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
						<DollarSign className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">${stats.totalRevenue.toFixed(2)}</div>
						<p className="text-xs text-muted-foreground">
							Revenue generado
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Valor Promedio</CardTitle>
						<TrendingUp className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">${stats.averageOrderValue.toFixed(2)}</div>
						<p className="text-xs text-muted-foreground">
							Por orden
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Órdenes Completadas</CardTitle>
						<Users className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.completedOrders}</div>
						<p className="text-xs text-muted-foreground">
							{stats.totalOrders > 0 ? ((stats.completedOrders / stats.totalOrders) * 100).toFixed(1) : 0}% del total
						</p>
					</CardContent>
				</Card>
			</div>

			{/* Filtros */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center">
						<Filter className="h-5 w-5 mr-2" />
						Filtros
					</CardTitle>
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

			{/* Tabla de historial */}
			<Card>
				<CardHeader>
					<CardTitle>Historial Completo</CardTitle>
				</CardHeader>
				<CardContent>
					{loading && orders.length === 0 ? (
						<div className="text-center py-4">Cargando historial...</div>
					) : orders.length === 0 ? (
						<div className="text-center py-4">No se encontraron órdenes</div>
					) : (
						<>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Orden</TableHead>
										<TableHead>Cliente</TableHead>
										<TableHead>Estado</TableHead>
										<TableHead>Pago</TableHead>
										<TableHead>Total</TableHead>
										<TableHead>Productos</TableHead>
										<TableHead>Fecha</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{orders.map((order) => (
										<TableRow key={order.id}>
											<TableCell>
												<div className="font-medium">{order.orderNumber}</div>
											</TableCell>
											<TableCell>
												<div>
													<div className="font-medium">{order.customerName}</div>
													<div className="text-sm text-gray-500">{order.customerCedula}</div>
												</div>
											</TableCell>
											<TableCell>
												<Badge className={statusColors[order.status as keyof typeof statusColors]}>
													{statusLabels[order.status as keyof typeof statusLabels]}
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
												<div className="text-sm max-w-xs truncate">
													{order.productsSummary}
												</div>
											</TableCell>
											<TableCell>
												{new Date(order.createdAt).toLocaleDateString()}
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>

							<div className="mt-4 text-sm text-gray-500 text-center">
								Mostrando {orders.length} órdenes
							</div>
						</>
					)}
				</CardContent>
			</Card>
		</div>
	)
}
