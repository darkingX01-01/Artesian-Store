"use client"

import { useState, useEffect } from "react"
import { 
  Search, 
  Edit, 
  Users, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Eye,
  ToggleLeft,
  ToggleRight,
  Filter,
  X
} from "lucide-react"
import { useToast } from "@/contexts/ToastContext"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function CustomersPage() {
  const { showSuccess, showError, showWarning } = useToast()
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("Todos")
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [viewCustomer, setViewCustomer] = useState<any>(null)

  // Cargar clientes desde la API
  const loadCustomers = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/customers')
      if (response.ok) {
        const data = await response.json()
        setCustomers(data.customers || [])
      } else {
        showError("Error", "Error al cargar clientes")
      }
    } catch (error) {
      console.error('Error cargando clientes:', error)
      showError("Error", "Error de conexión al cargar clientes")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  const handleEditCustomer = async () => {
    if (!selectedCustomer?.firstName.trim() || !selectedCustomer?.lastName.trim() || !selectedCustomer?.email.trim()) {
      showError("Error", "Por favor completa los campos obligatorios")
      return
    }

    try {
      const response = await fetch('/api/admin/customers', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: selectedCustomer.id,
          firstName: selectedCustomer.firstName,
          lastName: selectedCustomer.lastName,
          email: selectedCustomer.email,
          phone: selectedCustomer.phone,
          address: selectedCustomer.address,
          city: selectedCustomer.city,
          cedula: selectedCustomer.cedula,
          status: selectedCustomer.status === 'Activo' ? 'active' : 'inactive'
        })
      })

      if (response.ok) {
        showSuccess("Cliente actualizado", "La información del cliente se ha actualizado correctamente")
        setShowEditDialog(false)
        setSelectedCustomer(null)
        // Recargar lista de clientes
        loadCustomers()
      } else {
        const errorData = await response.json()
        showError("Error", errorData.error || "Error al actualizar cliente")
      }
    } catch (error) {
      console.error('Error actualizando cliente:', error)
      showError("Error", "Error de conexión al actualizar cliente")
    }
  }

  const handleToggleStatus = async (customerId: number, customerName: string, currentStatus: string) => {
    const newStatus = currentStatus === "Activo" ? "Inactivo" : "Activo"
    
    if (!confirm(`¿Estás seguro de que quieres cambiar el estado de "${customerName}" a ${newStatus}?`)) {
      return
    }

    try {
      const response = await fetch('/api/admin/customers/toggle-status', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: customerId,
          status: newStatus === "Activo" ? "active" : "inactive"
        })
      })

      if (response.ok) {
        showSuccess("Estado actualizado", `El estado del cliente se ha cambiado a ${newStatus}`)
        // Recargar lista de clientes
        loadCustomers()
      } else {
        const errorData = await response.json()
        showError("Error", errorData.error || "Error al cambiar estado del cliente")
      }
    } catch (error) {
      console.error('Error cambiando estado del cliente:', error)
      showError("Error", "Error de conexión al cambiar estado del cliente")
    }
  }

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch = 
      customer.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone?.includes(searchTerm)
    const matchesStatus = selectedStatus === "Todos" || customer.status === selectedStatus
    
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    return status === "Activo" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
  }

  const getStatusIcon = (status: string) => {
    return status === "Activo" ? ToggleRight : ToggleLeft
  }

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedStatus("Todos")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-600">Gestiona la información de los clientes</p>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar clientes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos los estados</SelectItem>
                <SelectItem value="Activo">Activo</SelectItem>
                <SelectItem value="Inactivo">Inactivo</SelectItem>
              </SelectContent>
            </Select>
            {(searchTerm || selectedStatus !== "Todos") && (
              <Button variant="outline" onClick={clearFilters} size="sm">
                <X className="h-4 w-4 mr-2" />
                Limpiar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Lista de Clientes */}
      {loading ? (
        <Card>
          <CardContent className="p-12">
            <div className="flex justify-center items-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Cargando clientes...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => {
            const StatusIcon = getStatusIcon(customer.status)
            return (
              <Card key={customer.id} className="hover:shadow-lg transition-all duration-200 transform hover:scale-105">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{customer.firstName} {customer.lastName}</h3>
                        <p className="text-sm text-gray-600">{customer.email}</p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(customer.status)}>{customer.status}</Badge>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="h-4 w-4 mr-2" />
                      {customer.phone}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-2" />
                      {customer.address}, {customer.city}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      Desde: {customer.joinDate}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm">
                      <span className="font-medium text-purple-600">{customer.orders}</span> pedidos
                      <span className="text-gray-400 mx-2">•</span>
                      <span className="font-medium text-green-600">${customer.totalSpent}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="hover:bg-blue-50 hover:text-blue-600"
                        onClick={() => {
                          setViewCustomer(customer)
                          setShowViewDialog(true)
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="hover:bg-green-50 hover:text-green-600"
                        onClick={() => {
                          setSelectedCustomer(customer)
                          setShowEditDialog(true)
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="hover:bg-yellow-50 hover:text-yellow-600"
                        onClick={() => handleToggleStatus(customer.id, `${customer.firstName} ${customer.lastName}`, customer.status)}
                      >
                        <StatusIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Mensaje cuando no hay resultados */}
      {!loading && filteredCustomers.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron clientes</h3>
            <p className="text-gray-600">Intenta ajustar los filtros de búsqueda</p>
          </CardContent>
        </Card>
      )}

      {/* Dialog de Edición */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Cliente</DialogTitle>
          </DialogHeader>
          {selectedCustomer && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-firstName">Nombre</Label>
                  <Input
                    id="edit-firstName"
                    value={selectedCustomer.firstName}
                    onChange={(e) => setSelectedCustomer({...selectedCustomer, firstName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-lastName">Apellido</Label>
                  <Input
                    id="edit-lastName"
                    value={selectedCustomer.lastName}
                    onChange={(e) => setSelectedCustomer({...selectedCustomer, lastName: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={selectedCustomer.email}
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, email: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Teléfono</Label>
                <Input
                  id="edit-phone"
                  value={selectedCustomer.phone}
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, phone: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-address">Dirección</Label>
                <Input
                  id="edit-address"
                  value={selectedCustomer.address}
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, address: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-city">Ciudad</Label>
                <Input
                  id="edit-city"
                  value={selectedCustomer.city}
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, city: e.target.value})}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowEditDialog(false)
                  setSelectedCustomer(null)
                }}>
                  Cancelar
                </Button>
                <Button onClick={handleEditCustomer} className="bg-purple-600 hover:bg-purple-700">
                  Guardar Cambios
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de Vista */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalles del Cliente</DialogTitle>
          </DialogHeader>
          {viewCustomer && (
            <div className="space-y-6">
              {/* Información Personal */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                    <User className="h-8 w-8 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {viewCustomer.firstName} {viewCustomer.lastName}
                    </h3>
                    <p className="text-gray-600">{viewCustomer.email}</p>
                    <Badge className={getStatusColor(viewCustomer.status)}>
                      {viewCustomer.status}
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Cliente desde</div>
                  <div className="font-medium">{viewCustomer.joinDate}</div>
                </div>
              </div>

              {/* Información de Contacto */}
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-3">Información de Contacto</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center text-sm">
                    <Phone className="h-4 w-4 mr-2 text-gray-400" />
                    <span>{viewCustomer.phone || 'No proporcionado'}</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Mail className="h-4 w-4 mr-2 text-gray-400" />
                    <span>{viewCustomer.email}</span>
                  </div>
                  <div className="flex items-center text-sm col-span-2">
                    <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                    <span>{viewCustomer.address && viewCustomer.city ? 
                      `${viewCustomer.address}, ${viewCustomer.city}` : 
                      'No proporcionado'}</span>
                  </div>
                  {viewCustomer.cedula && (
                    <div className="flex items-center text-sm col-span-2">
                      <User className="h-4 w-4 mr-2 text-gray-400" />
                      <span>Cédula: {viewCustomer.cedula}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Estadísticas de Compras */}
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-3">Estadísticas de Compras</h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{viewCustomer.orders}</div>
                    <div className="text-sm text-purple-600">Pedidos Total</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">${viewCustomer.totalSpent.toFixed(2)}</div>
                    <div className="text-sm text-green-600">Total Gastado</div>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      ${viewCustomer.orders > 0 ? (viewCustomer.totalSpent / viewCustomer.orders).toFixed(2) : '0.00'}
                    </div>
                    <div className="text-sm text-blue-600">Promedio por Pedido</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setShowViewDialog(false)}>
                  Cerrar
                </Button>
                <Button 
                  onClick={() => {
                    setSelectedCustomer(viewCustomer)
                    setShowViewDialog(false)
                    setShowEditDialog(true)
                  }}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Editar Cliente
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}