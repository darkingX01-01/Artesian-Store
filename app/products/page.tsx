'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search, ShoppingCart, User, Menu, Star, Filter, ChevronDown, Heart } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/contexts/ToastContext'
import { useCart } from '@/contexts/CartContext'
import { useAuth } from '@/contexts/AuthContext'
import { useUpdates } from '@/contexts/UpdateContext'
import Header from '@/components/Header'

// Función para normalizar texto (quitar acentos y convertir a minúsculas)
const normalizeText = (text: string | undefined | null) => {
  if (!text) return ""
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos')
  const [searchTerm, setSearchTerm] = useState('')
  const [priceRange, setPriceRange] = useState([0, 1000])
  const [wishlist, setWishlist] = useState<number[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [initialSearchApplied, setInitialSearchApplied] = useState(false)
  const { showSuccess, showError } = useToast()
  const { addToCart } = useCart()
  const { isAuthenticated, user } = useAuth()
  const { subscribeToUpdates } = useUpdates()

  // Cargar wishlist del usuario
  const loadWishlist = async () => {
    if (!isAuthenticated || !user) {
      setWishlist([])
      return
    }

    try {
      const response = await fetch(`/api/wishlist?userId=${user.id}`)
      if (response.ok) {
        const data = await response.json()
        const wishlistIds = (data.wishlist || []).map((item: any) => item.product_id)
        setWishlist(wishlistIds)
      }
    } catch (error) {
      console.error('Error cargando wishlist:', error)
    }
  }

  // Función para cargar datos
  const fetchData = async () => {
    try {
      setLoading(true)
      
      // Cargar productos
      const productsResponse = await fetch('/api/products')
      const productsData = await productsResponse.json()
      
      // Cargar categorías
      const categoriesResponse = await fetch('/api/categories')
      const categoriesData = await categoriesResponse.json()
      
      if (productsResponse.ok) {
        setProducts(productsData.products || [])
      } else {
        showError('Error al cargar productos')
      }
      
      if (categoriesResponse.ok) {
        setCategories(categoriesData.categories || [])
      } else {
        showError('Error al cargar categorías')
      }
    } catch (error) {
      console.error('Error cargando datos:', error)
      showError('Error al cargar datos')
    } finally {
      setLoading(false)
    }
  }

  // Cargar datos inicialmente
  useEffect(() => {
    fetchData()
  }, [])

  // Aplicar búsqueda inicial desde parámetros de URL
  useEffect(() => {
    const searchFromUrl = searchParams.get('search')
    if (searchFromUrl && !initialSearchApplied) {
      setSearchTerm(searchFromUrl)
      setInitialSearchApplied(true)
    }
  }, [searchParams, initialSearchApplied])

  // Suscribirse a actualizaciones automáticas
  useEffect(() => {
    console.log('Suscribiéndose a actualizaciones en página de productos...')
    const unsubscribe = subscribeToUpdates(() => {
      console.log('¡Recibida notificación de actualización! Actualizando productos...')
      fetchData()
    })

    return () => {
      console.log('Desuscribiéndose de actualizaciones en página de productos...')
      unsubscribe()
    }
  }, [subscribeToUpdates])

  // Cargar wishlist cuando el usuario esté autenticado
  useEffect(() => {
    loadWishlist()
  }, [isAuthenticated, user])

  // Filtrar productos
  const filteredProducts = products.filter((product) => {
    const normalizedSearch = normalizeText(searchTerm)
    const normalizedName = normalizeText(product.name)
    const normalizedCategory = normalizeText(product.category_name)
    
    const matchesSearch = normalizedName.includes(normalizedSearch) || 
                         normalizedCategory.includes(normalizedSearch) ||
                         searchTerm === ''
    
    const matchesCategory = selectedCategory === 'Todos' || product.category_name === selectedCategory
    
    const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1]
    
    return matchesSearch && matchesCategory && matchesPrice
  })

  const toggleWishlist = async (productId: number) => {
    if (!isAuthenticated || !user) {
      showError('Debes iniciar sesión para agregar productos a favoritos')
      return
    }

    const isInWishlist = wishlist.includes(productId)

    try {
      if (isInWishlist) {
        // Remover de wishlist
        const response = await fetch('/api/wishlist', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user.id,
            productId,
          }),
        })

        if (response.ok) {
          setWishlist(prev => prev.filter(id => id !== productId))
          showSuccess('Producto removido de favoritos')
        } else {
          const data = await response.json()
          showError(data.error || 'Error al remover producto de favoritos')
        }
      } else {
        // Agregar a wishlist
        const response = await fetch('/api/wishlist', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user.id,
            productId,
          }),
        })

        if (response.ok) {
          setWishlist(prev => [...prev, productId])
          showSuccess('Producto agregado a favoritos')
        } else {
          const data = await response.json()
          showError(data.error || 'Error al agregar producto a favoritos')
        }
      }
    } catch (error) {
      console.error('Error en toggleWishlist:', error)
      showError('Error al actualizar favoritos')
    }
  }

  const handleAddToCart = async (product: any) => {
    const result = await addToCart(product.id, 1, product)
    if (result.success) {
      showSuccess('Producto agregado al carrito')
    } else {
      showError(result.error || 'Error al agregar producto al carrito')
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // La búsqueda ya funciona en tiempo real
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      {/* Header */}
      <Header 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSearchSubmit={handleSearch}
      />







      {/* Hero Section */}
      <section className="py-12 bg-gradient-to-r from-orange-600 to-amber-600 text-white">
        <div className="container mx-auto px-4 text-center">
                  <h1 className="text-4xl md:text-6xl font-bold mb-6">
          {searchTerm ? `Resultados para "${searchTerm}"` : 'Nuestros Productos'}
        </h1>
                      <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              {searchTerm 
                ? `Se encontraron ${filteredProducts.length} productos que coinciden con tu búsqueda`
                : 'Descubre una amplia colección de artesanías únicas y auténticas'
              }
            </p>
        </div>
      </section>

      {/* Filtros y Productos */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filtros */}
            <div className="lg:w-1/4">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Filter className="h-5 w-5 mr-2" />
                  Filtros
                </h3>

                {/* Categorías */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Categorías</h4>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Todos">Todas las categorías</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.name}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Rango de Precio */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Rango de Precio</h4>
                  <div className="space-y-2">
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      max={1000}
                      min={0}
                      step={10}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>${priceRange[0]}</span>
                      <span>${priceRange[1]}</span>
                    </div>
                  </div>
                </div>

                {/* Búsqueda */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Buscar</h4>
                  <Input
                    placeholder="Buscar productos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Lista de Productos */}
            <div className="lg:w-3/4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {searchTerm ? `Resultados para "${searchTerm}"` : 'Productos'} ({filteredProducts.length})
                </h2>
                {searchTerm && (
                  <Button 
                    variant="outline" 
                    onClick={() => setSearchTerm('')}
                    className="text-orange-600 border-orange-600 hover:bg-orange-50"
                  >
                    Limpiar búsqueda
                  </Button>
                )}
              </div>

              {loading ? (
                // Estado de carga
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Card key={index} className="animate-pulse">
                      <div className="h-64 bg-gray-200 rounded-t-lg"></div>
                      <CardContent className="p-4">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded mb-2 w-3/4"></div>
                        <div className="h-6 bg-gray-200 rounded mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                // Estado vacío
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">
                    {searchTerm 
                      ? `No se encontraron productos para "${searchTerm}"`
                      : 'No se encontraron productos'
                    }
                  </p>
                  {searchTerm && (
                    <div className="mt-4">
                      <Button 
                        onClick={() => setSearchTerm('')}
                        className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
                      >
                        Ver todos los productos
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
                      <div className="relative">
                        <Link href={`/product/${product.id}`}>
                          <Image
                            src={product.image || "/placeholder.svg"}
                            alt={product.name}
                            width={300}
                            height={300}
                            className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                            key={`${product.id}-${product.image}`} // Force re-render when image changes
                            unoptimized={product.image?.includes('/uploads/products/')} // Don't cache uploaded images
                          />
                        </Link>
                        <div className="absolute top-4 left-4 flex flex-col gap-2">
                          {product.isNew && <Badge className="bg-green-500 hover:bg-green-600">Nuevo</Badge>}
                          {product.isSale && <Badge className="bg-red-500 hover:bg-red-600">Oferta</Badge>}
                          {product.isBestSeller && <Badge className="bg-orange-500 hover:bg-orange-600">Más Vendido</Badge>}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-4 right-4 bg-white/80 hover:bg-white"
                          onClick={() => toggleWishlist(product.id)}
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              wishlist.includes(product.id) ? "fill-red-500 text-red-500" : "text-gray-600"
                            }`}
                          />
                        </Button>
                      </div>

                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < Math.floor(product.rating || 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">({product.reviews || 0})</span>
                        </div>

                        <Link href={`/product/${product.id}`}>
                          <h4 className="font-semibold text-lg mb-2 group-hover:text-orange-600 transition-colors cursor-pointer">
                            {product.name}
                          </h4>
                        </Link>

                        <Badge variant="secondary" className="mb-3">
                          {product.category}
                        </Badge>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-orange-600">${product.price}</span>
                            {product.originalPrice && (
                              <span className="text-sm text-gray-500 line-through">${product.originalPrice}</span>
                            )}
                          </div>
                        </div>
                      </CardContent>

                      <CardFooter className="p-4 pt-0">
                        <Button
                          className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={() => handleAddToCart(product)}
                          disabled={!product.stock || product.stock <= 0}
                        >
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          {!product.stock || product.stock <= 0 ? 'Sin Stock' : 'Agregar al Carrito'}
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
} 