"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Heart, ShoppingCart, Star, Minus, Plus, Share2, Truck, Shield, RotateCcw } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useToast } from "@/contexts/ToastContext"
import { useAuth } from "@/contexts/AuthContext"
import { useCart } from "@/contexts/CartContext"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Base de datos de productos
const products = {
  1: {
    id: 1,
    name: "Jarrón de Cerámica Artesanal",
    price: 45.99,
    originalPrice: 59.99,
    category: "Cerámica",
    rating: 4.8,
    reviews: 24,
    images: [
      "/handmade-ceramic-vase.png",
      "/placeholder.svg?height=400&width=400&text=Vista+2",
      "/placeholder.svg?height=400&width=400&text=Vista+3",
      "/placeholder.svg?height=400&width=400&text=Vista+4",
    ],
    description:
      "Hermoso jarrón de cerámica hecho completamente a mano por artesanos expertos. Cada pieza es única y refleja la tradición ancestral de la alfarería. Perfecto para decorar cualquier espacio con elegancia y estilo.",
    features: [
      "100% hecho a mano",
      "Cerámica de alta calidad",
      "Diseño único e irrepetible",
      "Resistente y duradero",
      "Apto para flores frescas",
    ],
    artisan: {
      name: "María González",
      location: "Puebla, México",
      experience: "15 años de experiencia",
    },
    inStock: true,
    stockQuantity: 8,
  },
  2: {
    id: 2,
    name: "Collar de Plata con Turquesa",
    price: 89.99,
    originalPrice: null,
    category: "Joyería",
    rating: 4.9,
    reviews: 18,
    images: [
      "/silver-turquoise-necklace.png",
      "/placeholder.svg?height=400&width=400&text=Vista+2",
      "/placeholder.svg?height=400&width=400&text=Vista+3",
      "/placeholder.svg?height=400&width=400&text=Vista+4",
    ],
    description:
      "Elegante collar de plata 925 con piedra turquesa natural. Cada pieza es cuidadosamente seleccionada y trabajada por joyeros expertos. Un accesorio perfecto para cualquier ocasión.",
    features: [
      "Plata 925 de alta pureza",
      "Turquesa natural",
      "Trabajo artesanal",
      "Ajustable",
      "Incluye caja de regalo",
    ],
    artisan: {
      name: "Carlos Mendoza",
      location: "Taxco, México",
      experience: "20 años de experiencia",
    },
    inStock: true,
    stockQuantity: 5,
  },
  3: {
    id: 3,
    name: "Tapete Tejido a Mano",
    price: 125.0,
    originalPrice: null,
    category: "Textiles",
    rating: 4.7,
    reviews: 31,
    images: [
      "/handwoven-rug-textile.png",
      "/placeholder.svg?height=400&width=400&text=Vista+2",
      "/placeholder.svg?height=400&width=400&text=Vista+3",
      "/placeholder.svg?height=400&width=400&text=Vista+4",
    ],
    description:
      "Hermoso tapete tejido completamente a mano con lana natural. Cada pieza es única y lleva consigo la tradición de generaciones de tejedores. Perfecto para dar calidez a cualquier espacio.",
    features: [
      "Lana 100% natural",
      "Tejido completamente a mano",
      "Diseño tradicional",
      "Resistente al desgaste",
      "Fácil de limpiar",
    ],
    artisan: {
      name: "Ana López",
      location: "Oaxaca, México",
      experience: "25 años de experiencia",
    },
    inStock: true,
    stockQuantity: 3,
  },
  4: {
    id: 4,
    name: "Caja de Madera Tallada",
    price: 32.5,
    originalPrice: 42.5,
    category: "Madera",
    rating: 4.6,
    reviews: 15,
    images: [
      "/carved-wooden-box.png",
      "/placeholder.svg?height=400&width=400&text=Vista+2",
      "/placeholder.svg?height=400&width=400&text=Vista+3",
      "/placeholder.svg?height=400&width=400&text=Vista+4",
    ],
    description:
      "Caja de madera tallada a mano con diseños tradicionales. Perfecta para guardar joyas, documentos importantes o como pieza decorativa. Cada tallado es único y refleja la destreza del artesano.",
    features: [
      "Madera de pino natural",
      "Tallado a mano",
      "Diseño tradicional",
      "Bisagras de latón",
      "Acabado natural",
    ],
    artisan: {
      name: "José Ramírez",
      location: "Michoacán, México",
      experience: "18 años de experiencia",
    },
    inStock: true,
    stockQuantity: 12,
  },
}

export default function ProductPage() {
  const { showSuccess, showError } = useToast()
  const { isAuthenticated, user } = useAuth()
  const { addToCart } = useCart()
  const params = useParams()
  const productId = Number(params.id)
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const [selectedImage, setSelectedImage] = useState(0)
  
  // Función para obtener imágenes válidas (reutilizable)
  const getValidImages = (product: any) => {
    let validImages = []
    
    // Si hay array de imágenes, filtrarlo
    if (product?.images && Array.isArray(product.images) && product.images.length > 0) {
      validImages = product.images.filter(img => 
        img && 
        img.trim() !== '' && 
        img !== '/placeholder.svg' &&
        img !== 'null' &&
        img !== null
      )
    }
    
    // Si no hay imágenes válidas, usar imagen principal
    if (validImages.length === 0 && product?.image && product.image !== '/placeholder.svg') {
      validImages = [product.image]
    }
    
    // Fallback a placeholder
    if (validImages.length === 0) {
      validImages = ['/placeholder.svg']
    }
    
    return validImages
  }
  
  // Asegurarse de que selectedImage esté dentro del rango válido
  useEffect(() => {
    if (product) {
      const validImages = getValidImages(product)
      if (selectedImage >= validImages.length) {
        setSelectedImage(0)
      }
    }
  }, [product, selectedImage])
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [relatedProducts, setRelatedProducts] = useState<any[]>([])

  // Cargar estado de wishlist del usuario
  const loadWishlistStatus = async () => {
    if (!isAuthenticated || !user) {
      setIsWishlisted(false)
      return
    }

    try {
      const response = await fetch(`/api/wishlist?userId=${user.id}`)
      if (response.ok) {
        const data = await response.json()
        const wishlistIds = (data.wishlist || []).map((item: any) => item.product_id)
        setIsWishlisted(wishlistIds.includes(productId))
      }
    } catch (error) {
      console.error('Error cargando estado de wishlist:', error)
    }
  }

  // Cargar producto desde la API con fallback a datos locales
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/products/${productId}`)
        
        if (response.ok) {
          const data = await response.json()

          setProduct(data.product)
        } else {
          // Fallback a datos locales si la API falla
          const localProduct = products[productId as keyof typeof products]
          if (localProduct) {
            setProduct(localProduct)
          } else {
            showError('Producto no encontrado')
          }
        }
      } catch (error) {
        console.error('Error cargando producto:', error)
        // Fallback a datos locales en caso de error
        const localProduct = products[productId as keyof typeof products]
        if (localProduct) {
          setProduct(localProduct)
        } else {
          showError('Error al cargar el producto')
        }
      } finally {
        setLoading(false)
      }
    }

    if (productId) {
      fetchProduct()
    }
  }, [productId, showError])

  // Cargar productos relacionados
  useEffect(() => {
    const fetchRelatedProducts = async () => {
      try {
        const response = await fetch('/api/products?featured=true')
        if (response.ok) {
          const data = await response.json()
          const filteredProducts = (data.products || [])
            .filter((p: any) => p.id !== productId)
            .slice(0, 3)
          setRelatedProducts(filteredProducts)
        } else {
          // Fallback a productos locales
          const localRelated = Object.values(products)
            .filter((p) => p.id !== productId)
            .slice(0, 3)
          setRelatedProducts(localRelated)
        }
      } catch (error) {
        console.error('Error cargando productos relacionados:', error)
        // Fallback a productos locales
        const localRelated = Object.values(products)
          .filter((p) => p.id !== productId)
          .slice(0, 3)
        setRelatedProducts(localRelated)
      }
    }

    if (productId) {
      fetchRelatedProducts()
    }
  }, [productId])

  // Cargar estado de wishlist cuando el usuario esté autenticado
  useEffect(() => {
    loadWishlistStatus()
  }, [isAuthenticated, user, productId])

  // Estado de carga
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando producto...</p>
        </div>
      </div>
    )
  }

  // Si el producto no existe, mostrar error
  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Producto no encontrado</h1>
          <p className="text-gray-600 mb-6">El producto que buscas no existe.</p>
          <Link href="/">
            <Button className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
              Volver al Inicio
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change
    const maxStock = product?.stock || product?.stockQuantity || product?.stock_quantity || 10
    if (newQuantity >= 1 && newQuantity <= maxStock) {
      setQuantity(newQuantity)
    }
  }

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      showError('Debes iniciar sesión para agregar productos al carrito')
      return
    }

    if (!product.inStock) {
      showError("Producto no disponible", "Este producto no está disponible en este momento")
      return
    }
    
    const result = await addToCart(productId, quantity)
    if (result.success) {
      showSuccess("Producto agregado", `Se agregaron ${quantity} ${product.name} al carrito`)
    } else {
      showError(result.error || "Error al agregar producto al carrito")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      {/* Header simplificado */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <ArrowLeft className="h-5 w-5" />
              <span className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                ArtesanÍa
              </span>
            </Link>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon">
                <Share2 className="h-5 w-5" />
              </Button>
              <Link href="/cart">
                <Button variant="ghost" size="icon">
                  <ShoppingCart className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="ghost" size="icon">
                  <Heart className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Galería de Imágenes */}
          <div className="space-y-4">
            <div className="aspect-square rounded-lg overflow-hidden bg-white shadow-lg">
              <Image
                src={(() => {
                  const validImages = getValidImages(product)
                  return validImages[selectedImage] || validImages[0]
                })()}
                alt={product.name}
                width={600}
                height={600}
                className="w-full h-full object-cover"
                key={`${product.id}-${selectedImage}`}
                unoptimized={(() => {
                  const validImages = getValidImages(product)
                  const currentImage = validImages[selectedImage] || validImages[0]
                  return currentImage.includes('/uploads/products/')
                })()}
              />
            </div>
            <div className="grid grid-cols-4 gap-4">
              {(() => {
                const validImages = getValidImages(product)

                
                return validImages.map((image, index) => (
                  <button
                    key={`thumbnail-${index}`}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index ? "border-orange-500" : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`Vista ${index + 1}`}
                      width={150}
                      height={150}
                      className="w-full h-full object-cover"
                      unoptimized={image.includes('/uploads/products/')}
                    />
                  </button>
                ))
              })()}
            </div>
          </div>

          {/* Información del Producto */}
          <div className="space-y-6">
            <div>
              <Badge variant="secondary" className="mb-2">
                {product.category}
              </Badge>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>

              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-gray-600">({product.reviews} reseñas)</span>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <span className="text-3xl font-bold text-orange-600">${product.price}</span>
                {product.originalPrice && (
                  <span className="text-xl text-gray-500 line-through">${product.originalPrice}</span>
                )}
                {product.originalPrice && (
                  <Badge className="bg-red-500 hover:bg-red-600">
                    {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                  </Badge>
                )}
              </div>
            </div>

            <p className="text-gray-700 leading-relaxed">{product.description}</p>

            {/* Artesano */}
            <Card className="p-4 bg-gradient-to-r from-orange-50 to-amber-50">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-orange-200 rounded-full flex items-center justify-center">
                  <span className="text-orange-700 font-semibold">
                    {product.artisan?.name
                      ?.split(" ")
                      ?.map((n) => n[0])
                      ?.join("") || "A"}
                  </span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Artesano: {product.artisan?.name || "Anónimo"}</h4>
                  <p className="text-sm text-gray-600">
                    {product.artisan?.location || "Ubicación no disponible"} • {product.artisan?.experience || "Experiencia no disponible"}
                  </p>
                </div>
              </div>
            </Card>

            {/* Cantidad y Agregar al Carrito */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="font-medium">Cantidad:</span>
                <div className="flex items-center border rounded-lg">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleQuantityChange(-1)} 
                    disabled={quantity <= 1 || (product?.stock || product?.stockQuantity || product?.stock_quantity || 0) <= 0}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="px-4 py-2 font-medium">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= (product?.stock || product?.stockQuantity || product?.stock_quantity || 10) || (product?.stock || product?.stockQuantity || product?.stock_quantity || 0) <= 0}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <span className={`text-sm ${(product?.stock || product?.stockQuantity || product?.stock_quantity || 0) <= 0 ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                  {(product?.stock || product?.stockQuantity || product?.stock_quantity || 0) <= 0 
                    ? 'Sin stock disponible' 
                    : `${product?.stock || product?.stockQuantity || product?.stock_quantity || 0} disponibles`}
                </span>
              </div>

              <div className="flex space-x-4">
                <Button
                  size="lg"
                  className="flex-1 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleAddToCart}
                  disabled={(product?.stock || product?.stockQuantity || product?.stock_quantity || 0) <= 0}
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  {(product?.stock || product?.stockQuantity || product?.stock_quantity || 0) <= 0 ? 'Sin Stock' : 'Agregar al Carrito'}
                </Button>
                <Button 
                  variant="outline" 
                  size="lg" 
                  onClick={async () => {
                    if (!isAuthenticated || !user) {
                      showError('Debes iniciar sesión para agregar productos a favoritos')
                      return
                    }

                    try {
                      if (isWishlisted) {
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
                          setIsWishlisted(false)
                          showSuccess("Removido de favoritos", `${product.name} se ha removido de tus favoritos`)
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
                          setIsWishlisted(true)
                          showSuccess("Agregado a favoritos", `${product.name} se ha agregado a tus favoritos`)
                        } else {
                          const data = await response.json()
                          showError(data.error || 'Error al agregar producto a favoritos')
                        }
                      }
                    } catch (error) {
                      console.error('Error en wishlist:', error)
                      showError('Error al actualizar favoritos')
                    }
                  }}
                >
                  <Heart className={`h-5 w-5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
                </Button>
              </div>
            </div>

            {/* Garantías */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Truck className="h-4 w-4 text-orange-600" />
                <span>Envío gratis</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Shield className="h-4 w-4 text-orange-600" />
                <span>Garantía de calidad</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <RotateCcw className="h-4 w-4 text-orange-600" />
                <span>30 días devolución</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs con información adicional */}
        <div className="mt-16">
          <Tabs defaultValue="features" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="features">Características</TabsTrigger>
              <TabsTrigger value="reviews">Reseñas</TabsTrigger>
              <TabsTrigger value="shipping">Envío</TabsTrigger>
            </TabsList>

            <TabsContent value="features" className="mt-6">
              <Card className="p-6">
                <h3 className="text-xl font-semibold mb-4">Características del Producto</h3>
                <ul className="space-y-2">
                  {(product.features || []).map((feature, index) => (
                    <li key={index} className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <Card className="p-6">
                <h3 className="text-xl font-semibold mb-4">Reseñas de Clientes</h3>
                <div className="space-y-4">
                  <div className="border-b pb-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <span className="font-medium">Ana María</span>
                      <span className="text-sm text-gray-500">hace 2 días</span>
                    </div>
                    <p className="text-gray-700">Hermoso producto, la calidad es excelente y llegó muy bien empacado.</p>
                  </div>
                  <div className="border-b pb-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="flex">
                        {[...Array(4)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        ))}
                        <Star className="h-4 w-4 text-gray-300" />
                      </div>
                      <span className="font-medium">Carlos Ruiz</span>
                      <span className="text-sm text-gray-500">hace 1 semana</span>
                    </div>
                    <p className="text-gray-700">Muy bonito, aunque esperaba que fuera un poco más grande.</p>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="shipping" className="mt-6">
              <Card className="p-6">
                <h3 className="text-xl font-semibold mb-4">Información de Envío</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Envío Nacional</h4>
                    <p className="text-gray-600">
                      Envío gratis en compras mayores a $50. Tiempo de entrega: 3-5 días hábiles.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Empaque Especial</h4>
                    <p className="text-gray-600">
                      Todos nuestros productos se empaquetan cuidadosamente para garantizar que lleguen en perfecto
                      estado.
                    </p>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Productos Relacionados */}
        <div className="mt-16">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Productos Relacionados</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((relatedProduct) => (
              <Link key={relatedProduct.id} href={`/product/${relatedProduct.id}`}>
                <Card className="group hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer">
                  <div className="relative">
                    <Image
                      src={relatedProduct.images?.[0] || relatedProduct.image || "/placeholder.svg"}
                      alt={relatedProduct.name}
                      width={300}
                      height={300}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-lg mb-2 group-hover:text-orange-600 transition-colors">
                      {relatedProduct.name}
                    </h4>
                    <Badge variant="secondary" className="mb-2">
                      {relatedProduct.category || relatedProduct.category_name}
                    </Badge>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-orange-600">${relatedProduct.price}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
