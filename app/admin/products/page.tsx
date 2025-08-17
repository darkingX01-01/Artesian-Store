"use client"

import { useState, useEffect } from "react"
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Package,
  Eye,
  Tag,
  DollarSign,
  Filter,
  X,
  Upload,
  Image as ImageIcon
} from "lucide-react"
import { useToast } from "@/contexts/ToastContext"
import { useUpdates } from "@/contexts/UpdateContext"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

/* const products = [
  {
    id: 1,
    name: "Jarrón de Cerámica",
    category: "Cerámica",
    price: 45.99,
    stock: 15,
    status: "Activo",
    description: "Jarrón artesanal de cerámica con diseños tradicionales",
  },
  {
    id: 2,
    name: "Collar de Plata",
    category: "Joyería",
    price: 89.99,
    stock: 8,
    status: "Activo",
    description: "Collar de plata 925 con piedras semipreciosas",
  },
  {
    id: 3,
    name: "Manta Textil",
    category: "Textil",
    price: 120.00,
    stock: 12,
    status: "Activo",
    description: "Manta tejida a mano con lana de alpaca",
  },
  {
    id: 4,
    name: "Caja de Madera",
    category: "Madera",
    price: 75.50,
    stock: 5,
    status: "Inactivo",
    description: "Caja tallada en madera de cedro",
  },
  {
    id: 5,
    name: "Vaso de Vidrio",
    category: "Vidrio",
    price: 35.00,
    stock: 20,
    status: "Activo",
    description: "Vaso soplado a mano con colores vibrantes",
  },
  {
    id: 6,
    name: "Billetera de Cuero",
    category: "Cuero",
    price: 65.00,
    stock: 10,
    status: "Activo",
    description: "Billetera de cuero genuino con costuras a mano",
  },
] */

// const categories = ["Todos", "Cerámica", "Joyería", "Textil", "Madera", "Vidrio", "Cuero"]

export default function ProductsPage() {
  const { showSuccess, showError, showWarning } = useToast()
  const { triggerUpdate } = useUpdates()
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<string[]>(["Todos"])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("Todos")
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [productToDelete, setProductToDelete] = useState<{id: number, name: string} | null>(null)

  // Actualizar selectedProduct cuando cambie la lista de productos
  useEffect(() => {
    if (selectedProduct && products.length > 0) {
      const updatedProduct = products.find(p => p.id === selectedProduct.id)
      if (updatedProduct && updatedProduct.image !== selectedProduct.image) {
        setSelectedProduct(updatedProduct)
      }
    }
  }, [products, selectedProduct])

  // Cargar productos y categorías desde la API
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('🔄 Iniciando carga de datos...')
        setLoading(true)
        
        // Cargar productos
        console.log('📦 Cargando productos...')
        const productsResponse = await fetch('/api/admin/products')
        console.log('📥 Respuesta de productos:', productsResponse.status, productsResponse.statusText)
        
        if (productsResponse.ok) {
          const productsData = await productsResponse.json()
          console.log('✅ Productos cargados:', productsData.products?.length || 0)
          setProducts(productsData.products || [])
        } else {
          console.error('❌ Error cargando productos:', productsResponse.status)
        }

        // Cargar categorías
        console.log('🏷️ Cargando categorías...')
        const categoriesResponse = await fetch('/api/categories')
        console.log('📥 Respuesta de categorías:', categoriesResponse.status, categoriesResponse.statusText)
        
        if (categoriesResponse.ok) {
          const categoriesData = await categoriesResponse.json()
          console.log('📋 Datos de categorías:', categoriesData)
          const categoryNames = categoriesData.categories?.map((cat: any) => cat.name) || []
          console.log('✅ Nombres de categorías:', categoryNames)
          setCategories(["Todos", ...categoryNames])
        } else {
          console.error('❌ Error cargando categorías:', categoriesResponse.status)
        }
        
      } catch (error) {
        console.error('❌ Error cargando datos:', error)
        showError("Error", "Error al cargar productos y categorías")
      } finally {
        setLoading(false)
        console.log('✅ Carga de datos completada')
      }
    }

    loadData()
  }, [])
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    description: "",
    images: [null, null, null, null] as (File | null)[],
  })
  const [imagePreviews, setImagePreviews] = useState<(string | null)[]>([null, null, null, null])
  const [editImagePreviews, setEditImagePreviews] = useState<(string | null)[]>([null, null, null, null])
  const [editImageFiles, setEditImageFiles] = useState<(File | null)[]>([null, null, null, null])

  const handleAddProduct = async () => {
    console.log('🔍 Iniciando agregar producto...')
    console.log('📝 Datos del formulario:', formData)
    
    if (!formData.name.trim() || !formData.category || !formData.price || !formData.stock || !formData.description.trim()) {
      console.log('❌ Validación fallida:', {
        name: formData.name.trim(),
        category: formData.category,
        price: formData.price,
        stock: formData.stock,
        description: formData.description.trim()
      })
      showError("Error", "Por favor completa todos los campos")
      return
    }

    try {
      console.log('🔍 Obteniendo ID de categoría para:', formData.category)
      // Obtener el ID de la categoría
      const categoryId = await getCategoryIdByName(formData.category)
      console.log('✅ ID de categoría obtenido:', categoryId)
      
      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        category_id: categoryId,
        is_featured: false,
        is_best_seller: false,
        is_new: true,
        status: 'active'
      }
      
      console.log('📤 Enviando datos del producto:', productData)
      
      // Crear el producto en la base de datos
      const createProductResponse = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData)
      })

      console.log('📥 Respuesta de la API:', createProductResponse.status, createProductResponse.statusText)

      if (!createProductResponse.ok) {
        const errorData = await createProductResponse.json()
        console.error('❌ Error de la API:', errorData)
        showError("Error", errorData.error || "Error al crear el producto")
        return
      }

      const productResponseData = await createProductResponse.json()
      console.log('✅ Producto creado exitosamente:', productResponseData)
      const productId = productResponseData.product.id

      // Subir imágenes si existen
      const imageUrls: string[] = []
      if (formData.images.some(img => img !== null)) {
        console.log('🖼️ Subiendo imágenes...')
        for (let i = 0; i < formData.images.length; i++) {
          const image = formData.images[i]
          if (image) {
            console.log(`📤 Subiendo imagen ${i + 1}:`, image.name)
            const uploadFormData = new FormData()
            uploadFormData.append('file', image)
            
            const uploadResponse = await fetch('/api/upload', {
              method: 'POST',
              body: uploadFormData
            })
            
            if (uploadResponse.ok) {
              const uploadData = await uploadResponse.json()
              imageUrls.push(uploadData.url)
              console.log(`✅ Imagen ${i + 1} subida:`, uploadData.url)
            } else {
              console.error(`❌ Error subiendo imagen ${i + 1}:`, uploadResponse.status)
              showError("Error", `Error al subir la imagen ${i + 1}`)
              return
            }
          }
        }

        // Guardar las imágenes en la base de datos
        if (imageUrls.length > 0) {
          console.log('💾 Guardando imágenes en la base de datos...')
          for (let i = 0; i < imageUrls.length; i++) {
            const isPrimary = i === 0 // La primera imagen es la principal
            const imageResponse = await fetch('/api/admin/product-images', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                product_id: productId,
                image_url: imageUrls[i],
                is_primary: isPrimary
              })
            })
            
            if (imageResponse.ok) {
              console.log(`✅ Imagen ${i + 1} guardada en BD`)
            } else {
              console.error(`❌ Error guardando imagen ${i + 1} en BD:`, imageResponse.status)
            }
          }
        }
      }

      showSuccess("Producto agregado", `El producto "${formData.name}" se ha agregado correctamente${imageUrls.length > 0 ? ` con ${imageUrls.length} imágenes` : ''}`)
      
      // Disparar actualización para la tienda
      triggerUpdate()
      
      // Recargar la lista de productos
      console.log('🔄 Recargando lista de productos...')
      const response = await fetch('/api/admin/products')
      if (response.ok) {
        const data = await response.json()
        setProducts(data.products || [])
        console.log('✅ Lista de productos actualizada:', data.products?.length || 0, 'productos')
      }
      
      setShowAddDialog(false)
      setFormData({
        name: "",
        category: "",
        price: "",
        stock: "",
        description: "",
        images: [null, null, null, null],
      })
      setImagePreviews([null, null, null, null])
      
      console.log('🎉 Producto agregado exitosamente')
      
    } catch (error) {
      console.error('❌ Error agregando producto:', error)
      showError("Error", "Error al agregar el producto")
    }
  }

  const handleEditProduct = async () => {
    if (!selectedProduct?.name.trim() || !selectedProduct?.category || !selectedProduct?.price || !selectedProduct?.stock || !selectedProduct?.description.trim()) {
      showError("Error", "Por favor completa todos los campos")
      return
    }

    console.log('Editando producto:', selectedProduct)

    try {
      let imageUrl = selectedProduct.image

      // Si hay nuevas imágenes, subirlas primero
      const hasNewImages = editImageFiles.some(file => file !== null)
      if (hasNewImages) {
        // Por ahora, solo subimos la primera imagen nueva que encontremos
        // En una implementación completa, manejarías múltiples imágenes
        const firstNewImage = editImageFiles.find(file => file !== null)
        if (firstNewImage) {
          const uploadFormData = new FormData()
          uploadFormData.append('file', firstNewImage)

          const uploadResponse = await fetch('/api/upload', {
            method: 'POST',
            body: uploadFormData
          })

          if (uploadResponse.ok) {
            const uploadData = await uploadResponse.json()
            imageUrl = uploadData.url
          } else {
            showError("Error", "Error al subir la nueva imagen")
            return
          }
        }
      }

      // Actualizar el producto en la base de datos
      const updateResponse = await fetch(`/api/admin/products/${selectedProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: selectedProduct.name,
          category_id: selectedProduct.category_id || await getCategoryIdByName(selectedProduct.category),
          price: parseFloat(selectedProduct.price),
          stock_quantity: parseInt(selectedProduct.stock),
          description: selectedProduct.description,
          image_url: imageUrl
        })
      })

      if (!updateResponse.ok) {
        showError("Error", "Error al actualizar el producto en la base de datos")
        return
      }

      showSuccess("Producto editado", `El producto "${selectedProduct.name}" se ha actualizado correctamente`)
      
      // Disparar actualización para la tienda
      triggerUpdate()
      
      // Resetear estados
      setShowEditDialog(false)
      setSelectedProduct(null)
      setEditImageFiles([null, null, null, null])
      setEditImagePreviews([null, null, null, null])
      
      // Recargar la lista de productos
      const response = await fetch('/api/admin/products')
      if (response.ok) {
        const data = await response.json()
        setProducts(data.products || [])
      }
    } catch (error) {
      console.error('Error editando producto:', error)
      showError("Error", "Error al editar el producto")
    }
  }

  const handleDeleteProduct = (productId: number, productName: string) => {
    setProductToDelete({ id: productId, name: productName })
    setShowDeleteDialog(true)
  }

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return

    try {
      const response = await fetch(`/api/admin/products`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: productToDelete.id })
      })

      if (response.ok) {
        showSuccess("Producto eliminado", `El producto "${productToDelete.name}" se ha eliminado correctamente`)
        
        // Disparar actualización para la tienda
        triggerUpdate()
        
        // Recargar la lista de productos
        const productsResponse = await fetch('/api/admin/products')
        if (productsResponse.ok) {
          const data = await productsResponse.json()
          setProducts(data.products || [])
        }

        // Recargar las categorías para actualizar conteos
        const categoriesResponse = await fetch('/api/categories')
        if (categoriesResponse.ok) {
          const categoriesData = await categoriesResponse.json()
          setCategories(['Todos', ...categoriesData.categories.map((cat: any) => cat.name)])
        }
        
        setShowDeleteDialog(false)
        setProductToDelete(null)
      } else {
        showError("Error", "Error al eliminar el producto")
      }
    } catch (error) {
      console.error('Error eliminando producto:', error)
      showError("Error", "Error de conexión al eliminar producto")
    }
  }

  const handleFormChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        showError("Error", "Por favor selecciona un archivo de imagen válido")
        return
      }
      
      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showError("Error", "La imagen debe ser menor a 5MB")
        return
      }

      // Actualizar el array de imágenes
      const newImages = [...formData.images]
      newImages[index] = file
      setFormData(prev => ({ ...prev, images: newImages }))
      
      // Crear preview
      const reader = new FileReader()
      reader.onload = (e) => {
        const newPreviews = [...imagePreviews]
        newPreviews[index] = e.target?.result as string
        setImagePreviews(newPreviews)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = (index: number) => {
    const newImages = [...formData.images]
    newImages[index] = null
    setFormData(prev => ({ ...prev, images: newImages }))
    
    const newPreviews = [...imagePreviews]
    newPreviews[index] = null
    setImagePreviews(newPreviews)
  }

  const handleEditImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        showError("Error", "Por favor selecciona un archivo de imagen válido")
        return
      }
      
      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showError("Error", "La imagen debe ser menor a 5MB")
        return
      }

      // Actualizar el array de archivos de edición
      const newFiles = [...editImageFiles]
      newFiles[index] = file
      setEditImageFiles(newFiles)
      
      // Crear preview
      const reader = new FileReader()
      reader.onload = (e) => {
        const newPreviews = [...editImagePreviews]
        newPreviews[index] = e.target?.result as string
        setEditImagePreviews(newPreviews)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeEditImage = (index: number) => {
    const newFiles = [...editImageFiles]
    newFiles[index] = null
    setEditImageFiles(newFiles)
    
    const newPreviews = [...editImagePreviews]
    newPreviews[index] = null
    setEditImagePreviews(newPreviews)
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "Todos" || product.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  const getStatusColor = (status: string) => {
    return status === "Activo" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
  }

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedCategory("Todos")
  }

  // Función auxiliar para obtener el ID de categoría por nombre
  const getCategoryIdByName = async (categoryName: string) => {
    console.log('🔍 Buscando categoría:', categoryName)
    try {
      console.log('📡 Llamando a /api/categories...')
      const response = await fetch('/api/categories')
      console.log('📥 Respuesta de categorías:', response.status, response.statusText)
      
      if (response.ok) {
        const data = await response.json()
        console.log('📋 Datos de categorías recibidos:', data)
        const category = data.categories?.find((cat: any) => cat.name === categoryName)
        console.log('🎯 Categoría encontrada:', category)
        return category?.id || 1
      } else {
        console.error('❌ Error en respuesta de categorías:', response.status)
      }
    } catch (error) {
      console.error('❌ Error obteniendo categorías:', error)
    }
    
    console.log('🔄 Usando fallback estático para categoría:', categoryName)
    // Fallback a mapeo estático
    const categoryMap: { [key: string]: number } = {
      'Cerámica': 1,
      'Joyería': 2,
      'Textil': 3,
      'Madera': 4,
      'Vidrio': 5,
      'Cuero': 6
    }
    const fallbackId = categoryMap[categoryName] || 1
    console.log('✅ ID de categoría (fallback):', fallbackId)
    return fallbackId
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Productos</h1>
          <p className="text-gray-600">Gestiona el catálogo de productos</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="bg-purple-600 hover:bg-purple-700 transition-colors">
              <Plus className="h-4 w-4 mr-2" />
              Agregar Producto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Producto</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del Producto</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleFormChange("name", e.target.value)}
                  placeholder="Ej: Jarrón de Cerámica"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Categoría</Label>
                <Select value={formData.category} onValueChange={(value) => handleFormChange("category", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.slice(1).map((category, index) => (
                      <SelectItem key={`add-category-${index}`} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Precio</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleFormChange("price", e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stock}
                    onChange={(e) => handleFormChange("stock", e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleFormChange("description", e.target.value)}
                  placeholder="Descripción del producto"
                />
              </div>
              <div className="space-y-2">
                <Label>Imágenes del Producto (máximo 4)</Label>
                <div className="grid grid-cols-2 gap-4">
                  {[0, 1, 2, 3].map((index) => (
                    <div key={index} className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                      {imagePreviews[index] ? (
                        <div className="space-y-2">
                          <img 
                            src={imagePreviews[index]!} 
                            alt={`Preview ${index + 1}`} 
                            className="w-full h-24 object-cover rounded-lg"
                          />
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => removeImage(index)}
                          >
                            <X className="h-3 w-3 mr-1" />
                            Quitar
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <ImageIcon className="mx-auto h-8 w-8 text-gray-400" />
                          <div>
                            <label htmlFor={`image-upload-${index}`} className="cursor-pointer">
                              <span className="text-xs font-medium text-purple-600 hover:text-purple-500">
                                Imagen {index + 1}
                              </span>
                              <input
                                id={`image-upload-${index}`}
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageChange(index, e)}
                                className="hidden"
                              />
                            </label>
                            <p className="text-xs text-gray-500 mt-1">PNG, JPG hasta 5MB</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleAddProduct} className="bg-purple-600 hover:bg-purple-700">
                  Agregar Producto
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar productos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category, index) => (
                  <SelectItem key={`filter-category-${index}`} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(searchTerm || selectedCategory !== "Todos") && (
              <Button variant="outline" onClick={clearFilters} size="sm">
                <X className="h-4 w-4 mr-2" />
                Limpiar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Lista de Productos */}
      {loading ? (
        <Card>
          <CardContent className="p-12">
            <div className="flex justify-center items-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Cargando productos...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product, index) => (
          <Card key={`product-${product.id}-${index}`} className="hover:shadow-lg transition-all duration-200 transform hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={product.image || '/placeholder.jpg'}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      key={`${product.id}-${product.image}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{product.name}</h3>
                    <p className="text-sm text-gray-600">{product.category}</p>
                  </div>
                </div>
                <Badge className={getStatusColor(product.status)}>{product.status}</Badge>
              </div>
              
              <p className="text-sm text-gray-600 mb-4">{product.description}</p>

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center space-x-4">
                  <span className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-1" />
                    ${product.price}
                  </span>
                  <span className="flex items-center">
                    <Tag className="h-4 w-4 mr-1" />
                    {product.stock} unidades
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="hover:bg-blue-50 hover:text-blue-600"
                    onClick={() => {
                      // Buscar el producto más actualizado en la lista
                      const updatedProduct = products.find(p => p.id === product.id) || product
                      setSelectedProduct(updatedProduct)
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
                      setSelectedProduct(product)
                      setEditImageFiles([null, null, null, null])
                      setEditImagePreviews([null, null, null, null])
                      setShowEditDialog(true)
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="hover:bg-red-50 hover:text-red-600"
                    onClick={() => handleDeleteProduct(product.id, product.name)}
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
      {!loading && filteredProducts.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron productos</h3>
            <p className="text-gray-600">Intenta ajustar los filtros de búsqueda</p>
          </CardContent>
        </Card>
      )}

      {/* Dialog de Edición */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Producto</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nombre del Producto</Label>
                <Input
                  id="edit-name"
                  value={selectedProduct.name}
                  onChange={(e) => setSelectedProduct({...selectedProduct, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-category">Categoría</Label>
                <Select value={selectedProduct.category} onValueChange={(value) => setSelectedProduct({...selectedProduct, category: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.slice(1).map((category, index) => (
                      <SelectItem key={`edit-category-${index}`} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-price">Precio</Label>
                  <Input
                    id="edit-price"
                    type="number"
                    value={selectedProduct.price}
                    onChange={(e) => setSelectedProduct({...selectedProduct, price: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-stock">Stock</Label>
                  <Input
                    id="edit-stock"
                    type="number"
                    value={selectedProduct.stock}
                    onChange={(e) => setSelectedProduct({...selectedProduct, stock: e.target.value})}
                  />
                </div>
              </div>
              
              {/* Campo de Imágenes */}
              <div className="space-y-2">
                <Label>Imágenes del Producto (máximo 4)</Label>
                <div className="grid grid-cols-2 gap-4">
                  {[0, 1, 2, 3].map((index) => (
                    <div key={index} className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                      {editImagePreviews[index] ? (
                        <div className="space-y-2">
                          <img 
                            src={editImagePreviews[index]!} 
                            alt={`Preview ${index + 1}`} 
                            className="w-full h-24 object-cover rounded-lg"
                          />
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => removeEditImage(index)}
                          >
                            <X className="h-3 w-3 mr-1" />
                            Quitar
                          </Button>
                        </div>
                      ) : selectedProduct.image && selectedProduct.image !== '/placeholder.jpg' && index === 0 ? (
                        <div className="space-y-2">
                          <img
                            src={selectedProduct.image}
                            alt="Imagen actual"
                            className="w-full h-24 object-cover rounded-lg"
                          />
                          <label htmlFor={`edit-image-upload-${index}`} className="cursor-pointer">
                            <Button 
                              type="button" 
                              variant="outline" 
                              size="sm"
                              asChild
                            >
                              <span>Cambiar</span>
                            </Button>
                            <input
                              id={`edit-image-upload-${index}`}
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleEditImageChange(index, e)}
                              className="hidden"
                            />
                          </label>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <ImageIcon className="mx-auto h-8 w-8 text-gray-400" />
                          <div>
                            <label htmlFor={`edit-image-upload-${index}`} className="cursor-pointer">
                              <span className="text-xs font-medium text-purple-600 hover:text-purple-500">
                                Imagen {index + 1}
                              </span>
                              <input
                                id={`edit-image-upload-${index}`}
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleEditImageChange(index, e)}
                                className="hidden"
                              />
                            </label>
                            <p className="text-xs text-gray-500 mt-1">PNG, JPG hasta 5MB</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-description">Descripción</Label>
                <Input
                  id="edit-description"
                  value={selectedProduct.description}
                  onChange={(e) => setSelectedProduct({...selectedProduct, description: e.target.value})}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowEditDialog(false)
                  setSelectedProduct(null)
                  setEditImageFiles([null, null, null, null])
                  setEditImagePreviews([null, null, null, null])
                }}>
                  Cancelar
                </Button>
                <Button onClick={handleEditProduct} className="bg-purple-600 hover:bg-purple-700">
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
            <DialogTitle>Detalles del Producto</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-6">
              {/* Imagen del producto */}
              <div className="flex justify-center">
                <div className="w-64 h-64 bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={selectedProduct.image || '/placeholder.jpg'}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                    key={`view-${selectedProduct.id}-${selectedProduct.image}`}
                  />
                </div>
              </div>
              
              {/* Información básica */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Información General</h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm font-medium text-gray-500">Nombre:</span>
                      <p className="text-gray-900">{selectedProduct.name}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Categoría:</span>
                      <p className="text-gray-900">{selectedProduct.category}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Estado:</span>
                      <Badge className={selectedProduct.status === "Activo" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                        {selectedProduct.status}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Precio y Stock</h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm font-medium text-gray-500">Precio:</span>
                      <p className="text-2xl font-bold text-purple-600">${selectedProduct.price}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Stock disponible:</span>
                      <p className="text-gray-900">{selectedProduct.stock} unidades</p>
                    </div>
                    {selectedProduct.originalPrice && (
                      <div>
                        <span className="text-sm font-medium text-gray-500">Precio original:</span>
                        <p className="text-gray-500 line-through">${selectedProduct.originalPrice}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Descripción */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Descripción</h3>
                <p className="text-gray-600">{selectedProduct.description}</p>
              </div>
              
              {/* Información del artesano */}
              {(selectedProduct.artisan_name || selectedProduct.artisan_location) && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Información del Artesano</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    {selectedProduct.artisan_name && (
                      <p><span className="font-medium">Artesano:</span> {selectedProduct.artisan_name}</p>
                    )}
                    {selectedProduct.artisan_location && (
                      <p><span className="font-medium">Ubicación:</span> {selectedProduct.artisan_location}</p>
                    )}
                  </div>
                </div>
              )}
              
              {/* Características especiales */}
              <div className="flex flex-wrap gap-2">
                {selectedProduct.is_featured && (
                  <Badge variant="outline" className="bg-yellow-50 text-yellow-800 border-yellow-200">
                    ⭐ Destacado
                  </Badge>
                )}
                {selectedProduct.is_best_seller && (
                  <Badge variant="outline" className="bg-green-50 text-green-800 border-green-200">
                    🔥 Más vendido
                  </Badge>
                )}
                {selectedProduct.is_new && (
                  <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                    🆕 Nuevo
                  </Badge>
                )}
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

      {/* Modal de Confirmación de Eliminación */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Confirmar eliminación
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-700">
              ¿Estás seguro de que quieres eliminar permanentemente el producto{' '}
              <span className="font-semibold">"{productToDelete?.name}"</span>?
            </p>
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-800">
                ⚠️ <strong>Esta acción no se puede deshacer.</strong> El producto y todos sus datos asociados serán eliminados permanentemente.
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowDeleteDialog(false)
                  setProductToDelete(null)
                }}
              >
                Cancelar
              </Button>
              <Button 
                variant="destructive" 
                onClick={confirmDeleteProduct}
                className="bg-red-600 hover:bg-red-700"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar permanentemente
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
} 