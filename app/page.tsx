"use client"

import { useState, useEffect } from "react"
import { Heart, Search, ShoppingCart, User, Menu, Star, Filter, ChevronDown } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/contexts/ToastContext"
import { useCart } from "@/contexts/CartContext"
import { useAuth } from "@/contexts/AuthContext"
import { useUpdates } from "@/contexts/UpdateContext"
import Header from "@/components/Header"

const categories = ["Cerámica", "Textiles", "Joyería", "Madera", "Cuero", "Vidrio", "Metal"]

// Productos destacados (los más vendidos y nuevos)
const featuredProducts = [
  {
    id: 1,
    name: "Jarrón de Cerámica Artesanal",
    price: 45.99,
    originalPrice: 59.99,
    category: "Cerámica",
    rating: 4.8,
    reviews: 24,
    image: "/handmade-ceramic-vase.png",
    isNew: true,
    isSale: true,
    isFeatured: true,
    isBestSeller: true,
  },
  {
    id: 2,
    name: "Collar de Plata con Turquesa",
    price: 89.99,
    category: "Joyería",
    rating: 4.9,
    reviews: 18,
    image: "/silver-turquoise-necklace.png",
    isNew: false,
    isSale: false,
    isFeatured: true,
    isBestSeller: true,
  },
  {
    id: 3,
    name: "Tapete Tejido a Mano",
    price: 125.0,
    category: "Textiles",
    rating: 4.7,
    reviews: 31,
    image: "/handwoven-rug-textile.png",
    isNew: true,
    isSale: false,
    isFeatured: true,
    isBestSeller: false,
  },
  {
    id: 4,
    name: "Caja de Madera Tallada",
    price: 32.5,
    originalPrice: 42.5,
    category: "Madera",
    rating: 4.6,
    reviews: 15,
    image: "/carved-wooden-box.png",
    isNew: false,
    isSale: true,
    isFeatured: true,
    isBestSeller: false,
  },
]

// Función para normalizar texto (quitar acentos y convertir a minúsculas)
const normalizeText = (text: string | undefined | null) => {
  if (!text) return ""
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
}

export default function ArtisanStore() {
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos")
  const [searchTerm, setSearchTerm] = useState("")
  const [wishlist, setWishlist] = useState<number[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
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

  // Función para cargar productos
  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/products?featured=true')
      const data = await response.json()
      
      if (response.ok) {
        setProducts(data.products || [])
      } else {
        console.error('Error en la respuesta de la API:', data)
        // Usar productos por defecto si hay error
        setProducts(featuredProducts)
      }
    } catch (error) {
      console.error('Error cargando productos:', error)
      // Usar productos por defecto si hay error
      setProducts(featuredProducts)
    } finally {
      setLoading(false)
    }
  }

  // Cargar productos inicialmente
  useEffect(() => {
    fetchProducts()
  }, [])

  // Suscribirse a actualizaciones automáticas
  useEffect(() => {
    const unsubscribe = subscribeToUpdates(() => {
      console.log('Actualizando productos por cambios en admin...')
      fetchProducts()
    })

    return unsubscribe
  }, [subscribeToUpdates])

  // Cargar wishlist cuando el usuario esté autenticado
  useEffect(() => {
    loadWishlist()
  }, [isAuthenticated, user])

  // Los productos destacados siempre se muestran completos (sin filtrado)
  const filteredFeaturedProducts = products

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
    if (searchTerm.trim()) {
      // Siempre redirigir a productos con la búsqueda aplicada
      router.push(`/products?search=${encodeURIComponent(searchTerm)}`)
    }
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
      <section className="relative py-20 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Artesanías Únicas
              <span className="block text-orange-600">Hechas con Amor</span>
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Descubre piezas únicas creadas por artesanos talentosos. Cada producto cuenta una historia y lleva consigo
              la tradición de generaciones.
            </p>
            <Link href="/products">
              <Button
                size="lg"
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white px-8 py-3 text-lg"
              >
                Explorar Colección
              </Button>
            </Link>
          </div>
        </div>
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-10 w-20 h-20 bg-orange-200 rounded-full opacity-50 animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-32 h-32 bg-amber-200 rounded-full opacity-30 animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 w-16 h-16 bg-orange-300 rounded-full opacity-40 animate-pulse delay-500"></div>
        </div>
      </section>

      {/* Productos Destacados */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
                    <h3 className="text-3xl font-bold text-gray-900 mb-4">
          Productos Destacados
        </h3>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Descubre nuestras piezas más populares y las novedades más recientes de nuestros artesanos
        </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {loading ? (
              // Estado de carga
              Array.from({ length: 4 }).map((_, index) => (
                <Card key={index} className="animate-pulse">
                  <div className="h-64 bg-gray-200 rounded-t-lg"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2 w-3/4"></div>
                    <div className="h-6 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded"></div>
                  </CardContent>
                </Card>
              ))
            ) : filteredFeaturedProducts.length === 0 ? (
              // Estado vacío
                          <div className="col-span-full text-center py-12">
              <p className="text-gray-500 text-lg">
                No se encontraron productos destacados
              </p>
            </div>
            ) : (
              filteredFeaturedProducts.map((product) => (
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
                            i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600">({product.reviews})</span>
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
            ))
          )}
          </div>

          <div className="text-center mt-8">
            <Link href="/products">
              <Button variant="outline" size="lg" className="bg-white hover:bg-gray-50">
                Ver Todos los Productos
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">
                ArtesanÍa
              </h3>
              <p className="text-gray-400 mb-4">
                Conectando artesanos talentosos con personas que valoran la calidad y la tradición.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Enlaces Rápidos</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/" className="hover:text-orange-400 transition-colors">
                    Inicio
                  </Link>
                </li>
                <li>
                  <Link href="/products" className="hover:text-orange-400 transition-colors">
                    Productos
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-orange-400 transition-colors">
                    Contacto
                  </Link>
                </li>
                <li>
                  <Link href="/profile" className="hover:text-orange-400 transition-colors">
                    Mi Perfil
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Atención al Cliente</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/contact" className="hover:text-orange-400 transition-colors">
                    Contacto
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-orange-400 transition-colors">
                    Carrito
                  </Link>
                </li>
                <li>
                  <Link href="/profile" className="hover:text-orange-400 transition-colors">
                    Mis Pedidos
                  </Link>
                </li>
                <li>
                  <a href="#" className="hover:text-orange-400 transition-colors">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Contacto</h4>
              <div className="space-y-2 text-gray-400">
                <p>📧 darkc619@gmail.com</p>
                <p>📞 0967810302</p>
                <p>📍 Aguapungo</p>
              </div>
            </div>
          </div>

          <Separator className="my-8 bg-gray-700" />

          <div className="text-center text-gray-400">
            <p>&copy; 2025 ArtesanÍa. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
