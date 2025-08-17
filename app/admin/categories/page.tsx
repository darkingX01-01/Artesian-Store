"use client"

import { useState, useEffect } from "react"
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Tag,
  Package,
  Eye,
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
import { Textarea } from "@/components/ui/textarea"

export default function CategoriesPage() {
  const { showSuccess, showError, showWarning } = useToast()
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("Todos")
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "active"
  })

  // Función para cargar categorías desde la API
  const loadCategories = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/categories')
      if (response.ok) {
        const data = await response.json()
        // Agregar conteo de productos para cada categoría
        const categoriesWithCount = await Promise.all(
          data.categories.map(async (category: any) => {
            const productsResponse = await fetch(`/api/admin/products?category=${category.name}`)
            const productsData = await productsResponse.json()
            return {
              ...category,
              productCount: productsData.products?.length || 0,
              status: category.status === 'active' ? 'Activa' : 'Inactiva'
            }
          })
        )
        setCategories(categoriesWithCount)
      } else {
        showError("Error", "Error al cargar categorías")
        }
      } catch (error) {
        console.error('Error cargando categorías:', error)
        showError("Error", "Error de conexión al cargar categorías")
      } finally {
        setLoading(false)
      }
    }

  // Cargar categorías al montar el componente
  useEffect(() => {
    loadCategories()
  }, [])

  const handleAddCategory = async () => {
    if (!formData.name.trim() || !formData.description.trim()) {
      showError("Error", "Por favor completa todos los campos")
      return
    }

    try {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        showSuccess("Categoría agregada", `La categoría "${formData.name}" se ha agregado correctamente`)
        setShowAddDialog(false)
        setFormData({ name: "", description: "", status: "active" })
        // Recargar categorías para actualizar el conteo de productos
        loadCategories()
      } else {
        showError("Error", "Error al agregar la categoría")
      }
    } catch (error) {
      console.error('Error agregando categoría:', error)
      showError("Error", "Error de conexión al agregar categoría")
    }
  }

  const handleEditCategory = async () => {
    if (!selectedCategory?.name.trim() || !selectedCategory?.description.trim()) {
      showError("Error", "Por favor completa todos los campos")
      return
    }

    try {
      const response = await fetch(`/api/admin/categories/${selectedCategory.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: selectedCategory.name,
          description: selectedCategory.description,
          status: selectedCategory.status === 'Activa' ? 'active' : 'inactive'
        })
      })

      if (response.ok) {
        showSuccess("Categoría actualizada", `La categoría "${selectedCategory.name}" se ha actualizado correctamente`)
        setShowEditDialog(false)
        setSelectedCategory(null)
        // Recargar categorías para actualizar el conteo de productos
        loadCategories()
      } else {
        showError("Error", "Error al actualizar la categoría")
      }
    } catch (error) {
      console.error('Error actualizando categoría:', error)
      showError("Error", "Error de conexión al actualizar categoría")
    }
  }

  const handleDeleteCategory = async (categoryId: number, categoryName: string) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar la categoría "${categoryName}"?`)) {
      try {
        const response = await fetch(`/api/admin/categories/${categoryId}`, {
          method: 'DELETE'
        })

        if (response.ok) {
          showSuccess("Categoría eliminada", `La categoría "${categoryName}" se ha eliminado correctamente`)
          // Recargar categorías para actualizar el conteo de productos
          loadCategories()
        } else {
          showError("Error", "Error al eliminar la categoría")
        }
      } catch (error) {
        console.error('Error eliminando categoría:', error)
        showError("Error", "Error de conexión al eliminar categoría")
      }
    }
  }

  const filteredCategories = categories.filter((category) => {
    const matchesSearch = category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         category.description.toLowerCase().includes(searchTerm.toLowerCase())
    
    // Corregir la lógica del filtro de estado
    let matchesStatus = true
    if (selectedStatus === "Activa") {
      matchesStatus = category.status === "Activa"
    } else if (selectedStatus === "Inactiva") {
      matchesStatus = category.status === "Inactiva"
    }
    // Si es "Todos", matchesStatus ya es true
    
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    return status === "Activa" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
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
          <h1 className="text-3xl font-bold text-gray-900">Categorías</h1>
          <p className="text-gray-600">Gestiona las categorías de productos</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} className="bg-purple-600 hover:bg-purple-700">
          <Plus className="h-4 w-4 mr-2" />
          Agregar Categoría
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar categorías..."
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
                <SelectItem value="Activa">Activa</SelectItem>
                <SelectItem value="Inactiva">Inactiva</SelectItem>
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

      {/* Lista de Categorías */}
      {loading ? (
        <Card>
          <CardContent className="p-12">
            <div className="flex justify-center items-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Cargando categorías...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category) => (
            <Card key={category.id} className="hover:shadow-lg transition-all duration-200 transform hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Tag className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{category.name}</h3>
                      <p className="text-sm text-gray-600">{category.productCount} productos</p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(category.status)}>{category.status}</Badge>
                </div>
                
                <p className="text-sm text-gray-600 mb-4">{category.description}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-gray-500">
                    <Package className="h-4 w-4 mr-1" />
                    {category.productCount} productos
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="hover:bg-blue-50 hover:text-blue-600"
                      onClick={() => {
                        setSelectedCategory(category)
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
                        setSelectedCategory(category)
                        setShowEditDialog(true)
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="hover:bg-red-50 hover:text-red-600"
                      onClick={() => handleDeleteCategory(category.id, category.name)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Mensaje cuando no hay resultados */}
      {!loading && filteredCategories.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Tag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron categorías</h3>
            <p className="text-gray-600">Intenta ajustar los filtros de búsqueda</p>
          </CardContent>
        </Card>
      )}

      {/* Dialog de Agregar */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Agregar Nueva Categoría</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="add-name">Nombre de la Categoría</Label>
              <Input
                id="add-name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Ej: Cerámica"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-description">Descripción</Label>
              <Textarea
                id="add-description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Describe la categoría..."
                rows={3}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancelar
              </Button>
              <Button onClick={handleAddCategory} className="bg-purple-600 hover:bg-purple-700">
                Agregar Categoría
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog de Edición */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Categoría</DialogTitle>
          </DialogHeader>
          {selectedCategory && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nombre de la Categoría</Label>
                <Input
                  id="edit-name"
                  value={selectedCategory.name}
                  onChange={(e) => setSelectedCategory({...selectedCategory, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Descripción</Label>
                <Textarea
                  id="edit-description"
                  value={selectedCategory.description}
                  onChange={(e) => setSelectedCategory({...selectedCategory, description: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-status">Estado</Label>
                <Select value={selectedCategory.status} onValueChange={(value) => setSelectedCategory({...selectedCategory, status: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Activa">Activa</SelectItem>
                    <SelectItem value="Inactiva">Inactiva</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowEditDialog(false)
                  setSelectedCategory(null)
                }}>
                  Cancelar
                </Button>
                <Button onClick={handleEditCategory} className="bg-purple-600 hover:bg-purple-700">
                  Guardar Cambios
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de Vista */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Detalles de la Categoría</DialogTitle>
          </DialogHeader>
          {selectedCategory && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Tag className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">{selectedCategory.name}</h3>
                <Badge className={getStatusColor(selectedCategory.status)} variant="outline">
                  {selectedCategory.status}
                </Badge>
              </div>
              
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-500">Descripción:</span>
                  <p className="text-gray-900">{selectedCategory.description}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Productos asociados:</span>
                  <p className="text-gray-900">{selectedCategory.productCount} productos</p>
                </div>
              </div>
              
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => setShowViewDialog(false)}>
                  Cerrar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}