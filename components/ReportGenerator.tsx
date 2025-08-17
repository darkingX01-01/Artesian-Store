"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileText, Download, Calendar, BarChart3, TrendingUp, Users, Package, DollarSign } from 'lucide-react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface ReportGeneratorProps {
  dashboardData: any
}

export default function ReportGenerator({ dashboardData }: ReportGeneratorProps) {
  const [reportType, setReportType] = useState('general')
  const [period, setPeriod] = useState('week')
  const [generating, setGenerating] = useState(false)

  const generatePDF = async () => {
    if (!dashboardData) return

    setGenerating(true)
    
    try {
      const doc = new jsPDF()
      
      // Configurar el documento
      doc.setFont('helvetica')
      doc.setFontSize(20)
      
      // Título principal
      doc.text('Reporte de Artesanía Store', 105, 20, { align: 'center' })
      
      // Información del reporte
      doc.setFontSize(12)
      doc.text(`Fecha: ${new Date().toLocaleDateString('es-ES')}`, 20, 35)
      doc.text(`Período: ${getPeriodText(period)}`, 20, 45)
      doc.text(`Tipo: ${getReportTypeText(reportType)}`, 20, 55)
      
      let yPosition = 70
      
      if (reportType === 'general' || reportType === 'sales') {
        // Estadísticas de ventas
        doc.setFontSize(16)
        doc.text('Estadísticas de Ventas', 20, yPosition)
        yPosition += 15
        
        doc.setFontSize(10)
        const salesData = [
          ['Métrica', 'Valor'],
          ['Ventas Totales', `$${dashboardData.sales?.total_revenue?.toFixed(2) || '0.00'}`],
          ['Pedidos Totales', dashboardData.sales?.total_orders?.toString() || '0'],
          ['Promedio por Pedido', `$${dashboardData.sales?.average_order_value?.toFixed(2) || '0.00'}`],
          ['Pedidos Completados', dashboardData.sales?.completed_orders?.toString() || '0'],
          ['Pedidos Pendientes', dashboardData.sales?.pending_orders?.toString() || '0'],
          ['Pedidos en Proceso', dashboardData.sales?.processing_orders?.toString() || '0'],
          ['Clientes Únicos', dashboardData.sales?.unique_customers?.toString() || '0'],
        ]
        
        autoTable(doc, {
          startY: yPosition,
          head: [salesData[0]],
          body: salesData.slice(1),
          theme: 'grid',
          headStyles: { fillColor: [59, 130, 246] },
        })
        
        yPosition = (doc as any).lastAutoTable.finalY + 20
      }
      
      if (reportType === 'general' || reportType === 'products') {
        // Productos más vendidos
        if (dashboardData.bestSellers?.length > 0) {
          doc.setFontSize(16)
          doc.text('Productos Más Vendidos', 20, yPosition)
          yPosition += 15
          
          const productData = [
            ['Producto', 'Categoría', 'Vendidos', 'Ingresos'],
            ...dashboardData.bestSellers.map((product: any) => [
              product.name,
              product.category_name || 'N/A',
              product.total_sold?.toString() || '0',
              `$${parseFloat(product.total_revenue || 0).toFixed(2)}`
            ])
          ]
          
          autoTable(doc, {
            startY: yPosition,
            head: [productData[0]],
            body: productData.slice(1),
            theme: 'grid',
            headStyles: { fillColor: [34, 197, 94] },
            columnStyles: {
              0: { cellWidth: 60 },
              1: { cellWidth: 40 },
              2: { cellWidth: 30 },
              3: { cellWidth: 30 }
            }
          })
          
          yPosition = (doc as any).lastAutoTable.finalY + 20
        }
      }
      
      if (reportType === 'general' || reportType === 'orders') {
        // Pedidos recientes
        if (dashboardData.recentOrders?.length > 0) {
          doc.setFontSize(16)
          doc.text('Pedidos Recientes', 20, yPosition)
          yPosition += 15
          
          const orderData = [
            ['Pedido', 'Cliente', 'Monto', 'Estado', 'Fecha'],
            ...dashboardData.recentOrders.slice(0, 10).map((order: any) => [
              order.order_number,
              order.customer_name,
              `$${parseFloat(order.total_amount || 0).toFixed(2)}`,
              getStatusText(order.status),
              new Date(order.created_at).toLocaleDateString('es-ES')
            ])
          ]
          
          autoTable(doc, {
            startY: yPosition,
            head: [orderData[0]],
            body: orderData.slice(1),
            theme: 'grid',
            headStyles: { fillColor: [245, 158, 11] },
            columnStyles: {
              0: { cellWidth: 30 },
              1: { cellWidth: 50 },
              2: { cellWidth: 30 },
              3: { cellWidth: 30 },
              4: { cellWidth: 30 }
            }
          })
          
          yPosition = (doc as any).lastAutoTable.finalY + 20
        }
      }
      
      if (reportType === 'general' || reportType === 'users') {
        // Estadísticas de usuarios
        doc.setFontSize(16)
        doc.text('Estadísticas de Usuarios', 20, yPosition)
        yPosition += 15
        
        doc.setFontSize(10)
        const userData = [
          ['Métrica', 'Valor'],
          ['Total de Usuarios', dashboardData.users?.total_users?.toString() || '0'],
          ['Usuarios Activos', dashboardData.users?.active_users?.toString() || '0'],
          ['Usuarios Inactivos', dashboardData.users?.inactive_users?.toString() || '0'],
          ['Nuevos Usuarios (Mes)', dashboardData.users?.new_users_month?.toString() || '0'],
          ['Nuevos Usuarios (Semana)', dashboardData.users?.new_users_week?.toString() || '0'],
        ]
        
        autoTable(doc, {
          startY: yPosition,
          head: [userData[0]],
          body: userData.slice(1),
          theme: 'grid',
          headStyles: { fillColor: [147, 51, 234] },
        })
        
        yPosition = (doc as any).lastAutoTable.finalY + 20
      }
      
      if (reportType === 'general' || reportType === 'inventory') {
        // Estadísticas de inventario
        doc.setFontSize(16)
        doc.text('Estadísticas de Inventario', 20, yPosition)
        yPosition += 15
        
        doc.setFontSize(10)
        const inventoryData = [
          ['Métrica', 'Valor'],
          ['Total de Productos', dashboardData.products?.total_products?.toString() || '0'],
          ['Productos en Stock', dashboardData.products?.in_stock?.toString() || '0'],
          ['Productos sin Stock', dashboardData.products?.out_of_stock?.toString() || '0'],
          ['Productos Destacados', dashboardData.products?.featured_products?.toString() || '0'],
        ]
        
        autoTable(doc, {
          startY: yPosition,
          head: [inventoryData[0]],
          body: inventoryData.slice(1),
          theme: 'grid',
          headStyles: { fillColor: [239, 68, 68] },
        })
        
        yPosition = (doc as any).lastAutoTable.finalY + 20
      }
      
      // Pie de página
      doc.setFontSize(10)
      doc.text('Reporte generado automáticamente por Artesanía Store', 105, yPosition + 10, { align: 'center' })
      
      // Guardar el PDF
      const fileName = `reporte_${reportType}_${period}_${new Date().toISOString().split('T')[0]}.pdf`
      doc.save(fileName)
      
    } catch (error) {
      console.error('Error generando PDF:', error)
    } finally {
      setGenerating(false)
    }
  }

  const getPeriodText = (period: string) => {
    switch (period) {
      case 'week': return 'Última semana'
      case 'month': return 'Último mes'
      case 'quarter': return 'Último trimestre'
      case 'year': return 'Último año'
      default: return 'Última semana'
    }
  }

  const getReportTypeText = (type: string) => {
    switch (type) {
      case 'general': return 'Reporte General'
      case 'sales': return 'Reporte de Ventas'
      case 'products': return 'Reporte de Productos'
      case 'orders': return 'Reporte de Pedidos'
      case 'users': return 'Reporte de Usuarios'
      case 'inventory': return 'Reporte de Inventario'
      default: return 'Reporte General'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'delivered': return 'Entregado'
      case 'completed': return 'Completado'
      case 'shipped': return 'Enviado'
      case 'processing': return 'Procesando'
      case 'confirmed': return 'Confirmado'
      case 'pending': return 'Pendiente'
      default: return 'Pendiente'
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Generador de Reportes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Tipo de Reporte</label>
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">Reporte General</SelectItem>
                <SelectItem value="sales">Reporte de Ventas</SelectItem>
                <SelectItem value="products">Reporte de Productos</SelectItem>
                <SelectItem value="orders">Reporte de Pedidos</SelectItem>
                <SelectItem value="users">Reporte de Usuarios</SelectItem>
                <SelectItem value="inventory">Reporte de Inventario</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="text-sm font-medium mb-2 block">Período</label>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Última semana</SelectItem>
                <SelectItem value="month">Último mes</SelectItem>
                <SelectItem value="quarter">Último trimestre</SelectItem>
                <SelectItem value="year">Último año</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            onClick={generatePDF} 
            disabled={generating || !dashboardData}
            className="flex-1"
          >
            {generating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Generando...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Generar Reporte PDF
              </>
            )}
          </Button>
        </div>
        
        <div className="text-sm text-gray-600">
          <p>• <strong>Reporte General:</strong> Incluye todas las métricas principales</p>
          <p>• <strong>Reporte de Ventas:</strong> Enfoque en estadísticas de ventas</p>
          <p>• <strong>Reporte de Productos:</strong> Productos más vendidos y rendimiento</p>
          <p>• <strong>Reporte de Pedidos:</strong> Detalles de pedidos recientes</p>
          <p>• <strong>Reporte de Usuarios:</strong> Estadísticas de usuarios y actividad</p>
          <p>• <strong>Reporte de Inventario:</strong> Estado del inventario y productos</p>
        </div>
      </CardContent>
    </Card>
  )
}
