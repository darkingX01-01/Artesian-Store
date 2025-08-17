"use client"

import { useState, useEffect } from "react"
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package,
  Eye,
  Plus,
  Edit,
  Trash2,
  Calendar,
  BarChart3
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ReportGenerator from "@/components/ReportGenerator"



export default function DashboardPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("week")
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showReports, setShowReports] = useState(false)

  // Transformar pedidos recientes
  const recentOrders = dashboardData?.recentOrders?.map((order: any) => ({
    id: order.order_number,
    customer: order.customer_name,
    product: "Productos variados",
    amount: `$${parseFloat(order.total_amount || 0).toFixed(2)}`,
    status: order.status === 'delivered' ? 'Entregado' : 
            order.status === 'completed' ? 'Entregado' :
            order.status === 'shipped' ? 'En tránsito' : 
            order.status === 'processing' ? 'Procesando' : 
            order.status === 'confirmed' ? 'Confirmado' :
            order.status === 'pending' ? 'Pendiente' : 'Pendiente',
    date: new Date(order.created_at).toLocaleDateString('es-ES'),
  })) || []

  // Transformar productos más vendidos
  const topProducts = dashboardData?.bestSellers?.map((product: any) => ({
    name: product.name,
    category: "Categoría",
    sales: product.total_sold || 0,
    revenue: `$${parseFloat(product.total_revenue || 0).toFixed(2)}`,
    image: "/placeholder.jpg",
  })) || []

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/admin/dashboard')
        const data = await response.json()
        
        if (response.ok) {
          setDashboardData(data.dashboard)
        } else {
          console.error('Error fetching dashboard data:', data.error)
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  // Transformar datos para las estadísticas
  const stats = [
    {
      name: "Ventas Totales",
      value: dashboardData?.sales?.total_revenue ? `$${dashboardData.sales.total_revenue.toFixed(2)}` : "$0.00",
      change: "+12%",
      changeType: "positive",
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      name: "Productos Vendidos",
      value: dashboardData?.sales?.total_orders?.toString() || "0",
      change: "+8%",
      changeType: "positive",
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      name: "Clientes Activos",
      value: dashboardData?.users?.active_users?.toString() || "0",
      change: "+5%",
      changeType: "positive",
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      name: "Productos en Stock",
      value: dashboardData?.products?.in_stock?.toString() || "0",
      change: "-3%",
      changeType: "negative",
      icon: ShoppingCart,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Entregado":
        return "bg-green-100 text-green-800"
      case "En tránsito":
        return "bg-blue-100 text-blue-800"
      case "Procesando":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Cargando datos...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded"></div>
                  </div>
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Resumen de ventas y actividad de la tienda</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Última semana
          </Button>
          <Button 
            size="sm" 
            onClick={() => setShowReports(!showReports)}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            {showReports ? 'Ocultar Reportes' : 'Generar Reporte'}
          </Button>
        </div>
      </div>

      {/* Sección de Reportes */}
      {showReports && (
        <div className="mb-6">
          <ReportGenerator dashboardData={dashboardData} />
        </div>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.name} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
              <div className="flex items-center mt-4">
                {stat.changeType === "positive" ? (
                  <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                )}
                <span
                  className={`text-sm font-medium ${
                    stat.changeType === "positive" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {stat.change}
                </span>
                <span className="text-sm text-gray-500 ml-1">vs mes anterior</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Contenido principal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pedidos Recientes */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Pedidos Recientes</CardTitle>
              <Button variant="outline" size="sm">
                Ver Todos
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{order.customer}</p>
                        <p className="text-sm text-gray-600">{order.product}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{order.amount}</p>
                        <p className="text-sm text-gray-500">{order.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => window.location.href = '/admin/orders'}
                          title="Ver detalles del pedido"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Productos Más Vendidos */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Productos Más Vendidos</CardTitle>
              <Button variant="outline" size="sm">
                Ver Todos
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={product.name} className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                      <Package className="h-6 w-6 text-gray-500" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{product.name}</p>
                        <p className="text-sm text-gray-600">{product.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{product.revenue}</p>
                        <p className="text-sm text-gray-500">{product.sales} ventas</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos y Métricas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ventas por Categoría */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Ventas por Categoría</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center justify-between animate-pulse">
                      <div className="flex items-center space-x-3">
                        <div className="w-4 h-4 rounded-full bg-gray-300"></div>
                        <div className="h-4 bg-gray-300 rounded w-24"></div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="w-32 bg-gray-300 rounded-full h-2"></div>
                        <div className="h-4 bg-gray-300 rounded w-16"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : dashboardData?.salesByCategory?.length > 0 ? (
                (() => {
                  const maxSales = Math.max(...dashboardData.salesByCategory.map((item: any) => item.total_sales || 0))
                  const colors = ["bg-blue-500", "bg-purple-500", "bg-green-500", "bg-orange-500", "bg-red-500", "bg-indigo-500"]
                  
                  return dashboardData.salesByCategory.map((item: any, index: number) => {
                    const percentage = maxSales > 0 ? Math.round((item.total_sales / maxSales) * 100) : 0
                    const color = colors[index % colors.length]
                    
                    return (
                      <div key={item.category} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-4 h-4 rounded-full ${color}`}></div>
                          <span className="font-medium text-gray-900">{item.category || 'Sin categoría'}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${color}`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {item.total_sales || 0} ventas
                          </span>
                        </div>
                      </div>
                    )
                  })
                })()
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No hay datos de ventas por categoría disponibles</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Actividad Reciente */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Actividad Reciente</CardTitle>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.location.href = '/admin/orders'}
            >
              Ver todos
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-start space-x-3 animate-pulse">
                      <div className="flex-shrink-0">
                        <div className="w-2 h-2 bg-gray-300 rounded-full mt-2"></div>
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                        <div className="h-3 bg-gray-300 rounded w-1/4"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : dashboardData?.recentOrders?.length > 0 ? (
                dashboardData.recentOrders.slice(0, 5).map((order: any, index: number) => {
                  const timeAgo = new Date(order.created_at).toLocaleString('es-ES', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })
                  
                  const statusColor = order.status === 'delivered' ? 'bg-green-500' :
                                    order.status === 'completed' ? 'bg-green-500' : 
                                    order.status === 'shipped' ? 'bg-blue-500' : 
                                    order.status === 'processing' ? 'bg-yellow-500' : 
                                    order.status === 'confirmed' ? 'bg-blue-400' :
                                    order.status === 'pending' ? 'bg-gray-500' : 'bg-gray-500'
                  
                  const statusText = order.status === 'delivered' ? 'Pedido entregado' :
                                   order.status === 'completed' ? 'Pedido completado' : 
                                   order.status === 'shipped' ? 'Pedido enviado' : 
                                   order.status === 'processing' ? 'Pedido en proceso' : 
                                   order.status === 'confirmed' ? 'Pedido confirmado' :
                                   order.status === 'pending' ? 'Nuevo pedido' : 'Nuevo pedido'
                  
                  return (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className={`w-2 h-2 ${statusColor} rounded-full mt-2`}></div>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{statusText}</p>
                        <p className="text-sm text-gray-600">
                          {order.order_number} - {order.customer_name}
                        </p>
                        <p className="text-sm text-gray-600">
                          ${parseFloat(order.total_amount || 0).toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500">{timeAgo}</p>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No hay actividad reciente disponible</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Productos Más Vendidos */}
      <div className="mt-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Productos Más Vendidos</CardTitle>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.location.href = '/admin/products'}
            >
              Ver todos
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center justify-between animate-pulse">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gray-300 rounded"></div>
                        <div className="space-y-1">
                          <div className="h-4 bg-gray-300 rounded w-32"></div>
                          <div className="h-3 bg-gray-300 rounded w-24"></div>
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="h-4 bg-gray-300 rounded w-16"></div>
                        <div className="h-3 bg-gray-300 rounded w-20"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : dashboardData?.bestSellers?.length > 0 ? (
                dashboardData.bestSellers.map((product: any, index: number) => (
                  <div key={product.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-blue-100 text-blue-600 rounded-lg font-bold">
                        #{index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{product.name}</p>
                        <p className="text-sm text-gray-600">{product.category_name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{product.total_sold} vendidos</p>
                      <p className="text-sm text-gray-600">${parseFloat(product.total_revenue || 0).toFixed(2)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No hay productos vendidos disponibles</p>
                  <p className="text-sm mt-2">Los productos aparecerán aquí cuando se realicen ventas</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 