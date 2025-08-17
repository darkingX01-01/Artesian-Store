"use client"

import { useState } from "react"
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, CreditCard, Truck, Shield, Heart } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useToast } from "@/contexts/ToastContext"
import { useCart } from "@/contexts/CartContext"
import { useAuth } from "@/contexts/AuthContext"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import PayPalCheckout from "@/components/PayPalCheckout"

interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
  image: string
  category: string
  inStock: boolean
}

// Función helper para asegurar que el precio sea un número válido
const safePrice = (price: any): number => {
  const numPrice = Number(price)
  return isNaN(numPrice) ? 0 : numPrice
}

export default function CartPage() {
  const router = useRouter()
  const { showSuccess, showError, showWarning } = useToast()
  const { cartItems, updateQuantity, removeFromCart, clearCart } = useCart()
  const { isAuthenticated } = useAuth()

  const [couponCode, setCouponCode] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null)



  const handleUpdateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(id)
      return
    }
    updateQuantity(id, newQuantity)
    
    // Mostrar notificación de actualización
    const item = cartItems.find(item => item.id === id)
    if (item) {
      showSuccess("Cantidad actualizada", `Cantidad de "${item.name}" actualizada a ${newQuantity}`)
    }
  }

  const handleRemoveItem = async (id: number) => {
    const item = cartItems.find(item => item.id === id)
    if (item) {
      const success = await removeFromCart(id)
      if (success) {
        showSuccess("Producto eliminado del carrito")
      } else {
        showError("Error al eliminar producto")
      }
    }
  }

  const handleClearCart = async () => {
    if (cartItems.length === 0) {
      showError("Carrito vacío", "No hay productos para eliminar")
      return
    }
    
    showWarning("Vaciar carrito", "¿Estás seguro de que quieres vaciar todo el carrito?")
    
    // Simular confirmación
    setTimeout(async () => {
      const success = await clearCart()
      if (success) {
        showSuccess("Carrito vaciado", "Todos los productos han sido eliminados del carrito")
      } else {
        showError("Error", "No se pudo vaciar el carrito. Inténtalo de nuevo.")
      }
    }, 1000)
  }

  const applyCoupon = () => {
    if (couponCode.toLowerCase() === "artesania10") {
      setAppliedCoupon("ARTESANIA10")
      setCouponCode("")
      showSuccess("Cupón aplicado", "¡Descuento del 10% aplicado correctamente!")
    } else {
      showError("Cupón inválido", "El código de cupón ingresado no es válido")
    }
  }

  const subtotal = cartItems.reduce((sum, item) => sum + safePrice(item.price) * item.quantity, 0)
  const discount = appliedCoupon ? subtotal * 0.1 : 0
  const shipping = subtotal > 50 ? 0 : 9.99
  const tax = (subtotal - discount) * 0.08
  const total = subtotal - discount + shipping + tax

  const handlePayPalSuccess = (data: any) => {
    showSuccess("¡Pago exitoso!", "Tu pedido ha sido procesado correctamente")
    // Redirigir a la página de órdenes o confirmación
    setTimeout(() => {
      router.push('/orders')
    }, 2000)
  }

  const handlePayPalError = (error: any) => {
    showError("Error en el pago", "Hubo un problema procesando tu pago. Inténtalo de nuevo.")
  }

  // Preparar items para PayPal
  const paypalItems = cartItems.map(item => ({
    id: item.id,
    name: item.name,
    price: safePrice(item.price),
    quantity: item.quantity,
    product_id: item.id,
    total: safePrice(item.price) * item.quantity
  }))

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      {/* Header */}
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
              <ShoppingBag className="h-5 w-5 text-orange-600" />
              <span className="font-medium">Carrito ({cartItems.length})</span>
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
        {cartItems.length === 0 ? (
          /* Carrito Vacío */
          <div className="text-center py-16">
            <ShoppingBag className="h-24 w-24 text-gray-300 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Tu carrito está vacío</h2>
            <p className="text-gray-600 mb-8">¡Descubre nuestros productos artesanales únicos!</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
                >
                  Continuar Comprando
                </Button>
              </Link>
              <Link href="/products">
                <Button variant="outline" size="lg">
                  Ver Productos
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Items del Carrito */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Carrito de Compras</h1>
                <Button
                  variant="outline"
                  onClick={handleClearCart}
                  className="text-red-600 border-red-200 hover:bg-red-50 bg-transparent"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Vaciar Carrito
                </Button>
              </div>

              <div className="space-y-4">
                {cartItems.map((item) => (
                  <Card key={item.id} className="p-6">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="relative">
                        <Link href={`/product/${item.id}`}>
                          <Image
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            width={120}
                            height={120}
                            className="rounded-lg object-cover cursor-pointer hover:opacity-80 transition-opacity"
                          />
                        </Link>
                        {!item.inStock && (
                          <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                            <Badge variant="destructive">Sin Stock</Badge>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <Link href={`/product/${item.id}`}>
                              <h3 className="font-semibold text-lg text-gray-900 hover:text-orange-600 transition-colors cursor-pointer">
                                {item.name}
                              </h3>
                            </Link>
                            <Badge variant="secondary" className="mt-1">
                              {item.category}
                            </Badge>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm text-gray-600">Cantidad:</span>
                            <div className="flex items-center border rounded-lg">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                disabled={!item.inStock}
                                className="h-8 w-8"
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="px-3 py-1 font-medium">{item.quantity}</span>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                disabled={!item.inStock}
                                className="h-8 w-8"
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-2xl font-bold text-orange-600">
                              ${(safePrice(item.price) * item.quantity).toFixed(2)}
                            </div>
                            <div className="text-sm text-gray-500">${safePrice(item.price).toFixed(2)} c/u</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Cupón de Descuento */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Código de Descuento</h3>
                <div className="flex gap-2">
                  <Input
                    placeholder="Ingresa tu código"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={applyCoupon} variant="outline">
                    Aplicar
                  </Button>
                </div>
                {appliedCoupon && (
                  <div className="mt-2 text-green-600 text-sm">✓ Cupón {appliedCoupon} aplicado (10% descuento)</div>
                )}
                <p className="text-sm text-gray-500 mt-2">Prueba con: ARTESANIA10</p>
              </Card>
            </div>

            {/* Resumen del Pedido */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <CardHeader className="p-0 mb-6">
                  <CardTitle className="text-xl font-semibold">Resumen del Pedido</CardTitle>
                </CardHeader>

                <CardContent className="p-0 space-y-4">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  {appliedCoupon && (
                    <div className="flex justify-between text-green-600">
                      <span>Descuento ({appliedCoupon}):</span>
                      <span>-${discount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Envío:</span>
                    <span>{shipping === 0 ? "Gratis" : `$${shipping.toFixed(2)}`}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Impuestos:</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total:</span>
                    <span className="text-orange-600">${total.toFixed(2)}</span>
                  </div>

                  <div className="space-y-4">
                    {/* Verificar autenticación antes de mostrar PayPal */}
                    {!isAuthenticated ? (
                      <div className="text-center space-y-4 p-6 bg-orange-50 rounded-lg border border-orange-200">
                        <div className="text-orange-600">
                          <CreditCard className="h-12 w-12 mx-auto mb-3" />
                          <h3 className="text-lg font-semibold mb-2">Inicia sesión para continuar</h3>
                          <p className="text-sm text-orange-700 mb-4">
                            Para completar tu compra, necesitas iniciar sesión o crear una cuenta
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Link href="/auth/login">
                            <Button className="w-full bg-orange-600 hover:bg-orange-700">
                              Iniciar Sesión
                            </Button>
                          </Link>
                          <Link href="/auth/register">
                            <Button variant="outline" className="w-full border-orange-600 text-orange-600 hover:bg-orange-50">
                              Crear Cuenta
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ) : cartItems.length > 0 && !cartItems.some(item => !item.inStock) ? (
                      <PayPalCheckout
                        totalAmount={total}
                        items={paypalItems}
                        taxAmount={tax}
                        shippingCost={shipping}
                        onSuccess={handlePayPalSuccess}
                        onError={handlePayPalError}
                      />
                    ) : (
                      <Button
                        size="lg"
                        className="w-full bg-gray-400 cursor-not-allowed"
                        disabled
                      >
                        <CreditCard className="h-5 w-5 mr-2" />
                        {cartItems.length === 0 ? "Carrito Vacío" : "Productos No Disponibles"}
                      </Button>
                    )}
                  </div>

                  <div className="text-center space-y-2">
                    <Link href="/">
                      <Button variant="outline" className="w-full bg-transparent">
                        Continuar Comprando
                      </Button>
                    </Link>
                    <Link href="/profile">
                      <Button variant="ghost" className="w-full">
                        Ver Mis Pedidos
                      </Button>
                    </Link>
                  </div>

                  {/* Garantías */}
                  <div className="space-y-3 pt-4 border-t">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Truck className="h-4 w-4 text-orange-600" />
                      <span>Envío gratis en compras +$50</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Shield className="h-4 w-4 text-orange-600" />
                      <span>Compra 100% segura</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
