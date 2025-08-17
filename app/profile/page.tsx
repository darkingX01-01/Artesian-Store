"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, User, Heart, Edit, Camera, Calendar, ShoppingBag, LogOut, Eye, Package, Clock, CheckCircle, EyeOff, Lock } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/contexts/ToastContext"

const userProfile = {
  name: "Ana María González",
  email: "ana.gonzalez@email.com",
  phone: "+1 (555) 123-4567",
  address: "123 Main Street, Ciudad, País",
  joinDate: "Marzo 2023",
  avatar: "/placeholder.svg?height=100&width=100&text=AG",
}

export default function ProfilePage() {
	const router = useRouter()
	const { user, logout, isAuthenticated } = useAuth()
	const { showSuccess, showError } = useToast()
	const [isEditing, setIsEditing] = useState(false)
	const [showChangePassword, setShowChangePassword] = useState(false)
	const [showCurrentPassword, setShowCurrentPassword] = useState(false)
	const [showNewPassword, setShowNewPassword] = useState(false)
	const [showConfirmPassword, setShowConfirmPassword] = useState(false)
	const [isChangingPassword, setIsChangingPassword] = useState(false)
	
	// Estados para estadísticas reales
	const [orderHistory, setOrderHistory] = useState<any[]>([])
	const [wishlistItems, setWishlistItems] = useState<any[]>([])
	const [statsLoading, setStatsLoading] = useState(true)
  
  // Inicializar profileData con datos del usuario autenticado
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    cedula: "",
    joinDate: "2024"
  })

  // Actualizar profileData cuando el usuario cambie
  useEffect(() => {
    if (user) {
      // Formatear la fecha de registro
      const joinDate = user.created_at 
        ? new Date(user.created_at).toLocaleDateString('es-ES', { 
            year: 'numeric', 
            month: 'long' 
          })
        : "2024"

      setProfileData({
        name: `${user.firstName} ${user.lastName}`,
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "No especificada",
        cedula: user.cedula || "",
        joinDate: joinDate
      })
      
      // Cargar estadísticas del usuario
      loadUserStats()
    }
  }, [user])

  // Función para cargar estadísticas reales del usuario
  const loadUserStats = async () => {
    if (!user?.id) return
    
    setStatsLoading(true)
    try {
      // Cargar órdenes del usuario
      const ordersResponse = await fetch(`/api/orders?userId=${user.id}`)
      if (ordersResponse.ok) {
        const ordersData = await ordersResponse.json()
        setOrderHistory(ordersData.orders || [])
      }

      // Cargar lista de deseos del usuario
      try {
        const wishlistResponse = await fetch(`/api/wishlist?userId=${user.id}`)
        if (wishlistResponse.ok) {
          const wishlistData = await wishlistResponse.json()
          setWishlistItems(wishlistData.items || [])
        } else {
          console.log('Wishlist API error:', wishlistResponse.status)
          setWishlistItems([]) // Fallback a array vacío
        }
      } catch (wishlistError) {
        console.log('Wishlist API not available:', wishlistError)
        setWishlistItems([]) // Fallback a array vacío
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error)
    } finally {
      setStatsLoading(false)
    }
  }

  // Redirigir si no está autenticado (usando useEffect para evitar problemas de renderizado)
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login')
    }
  }, [isAuthenticated, router])

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  // Si no está autenticado, mostrar loading o null
  if (!isAuthenticated) {
    return <div>Redirigiendo...</div>
  }

  const handleSave = () => {
    setIsEditing(false)
    // Aquí iría la lógica para guardar los cambios
    alert("Perfil actualizado correctamente")
  }

  const handleInputChange = (field: string, value: string) => {
    setProfileData((prev) => ({ ...prev, [field]: value }))
  }

  const handleLogout = () => {
    logout()
    showSuccess("Sesión cerrada correctamente")
    router.push("/")
  }

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordData((prev) => ({ ...prev, [field]: value }))
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Las contraseñas nuevas no coinciden")
      return
    }
    
    if (passwordData.newPassword.length < 6) {
      alert("La nueva contraseña debe tener al menos 6 caracteres")
      return
    }
    
    setIsChangingPassword(true)
    
    // Simular proceso de cambio de contraseña
    setTimeout(() => {
      setIsChangingPassword(false)
      setShowChangePassword(false)
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      })
      alert("Contraseña cambiada correctamente")
    }, 2000)
  }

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Entregado":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "En tránsito":
        return <Package className="h-4 w-4 text-blue-600" />
      case "Procesando":
        return <Clock className="h-4 w-4 text-yellow-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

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
              <User className="h-5 w-5 text-orange-600" />
              <span className="font-medium">Mi Perfil</span>
              <Link href="/cart">
                <Button variant="ghost" size="icon">
                  <ShoppingBag className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar del Perfil */}
          <div className="lg:col-span-1">
            <Card className="p-6">
              <div className="text-center space-y-4">
                <div className="relative">
                  <Avatar className="w-24 h-24 mx-auto">
                    <AvatarImage src={profileData.avatar || "/placeholder.svg"} alt={profileData.name} />
                    <AvatarFallback className="text-2xl bg-orange-100 text-orange-600">
                      {profileData.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size="icon"
                    variant="outline"
                    className="absolute bottom-0 right-1/2 translate-x-1/2 translate-y-1/2 rounded-full w-8 h-8 bg-transparent"
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{profileData.name}</h2>
                  <p className="text-gray-600">{profileData.email}</p>
                  <div className="flex items-center justify-center space-x-1 text-sm text-gray-500 mt-2">
                    <Calendar className="h-4 w-4" />
                    <span>Miembro desde {profileData.joinDate}</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Estadísticas Rápidas */}
            <Card className="p-6 mt-6">
              <h3 className="font-semibold mb-4">Estadísticas</h3>
              {statsLoading ? (
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pedidos totales:</span>
                    <span className="font-medium">{orderHistory.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Lista de deseos:</span>
                    <span className="font-medium">{wishlistItems.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total gastado:</span>
                    <span className="font-medium text-orange-600">
                      ${orderHistory.length > 0 ? orderHistory.reduce((sum, order) => {
                        const amount = Number(order.total_amount || order.total || 0)
                        return sum + amount
                      }, 0).toFixed(2) : "0.00"}
                    </span>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Contenido Principal */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="profile">Perfil</TabsTrigger>
                <TabsTrigger value="orders">Pedidos</TabsTrigger>
                <TabsTrigger value="wishlist">Favoritos</TabsTrigger>
                <TabsTrigger value="settings">Configuración</TabsTrigger>
              </TabsList>

              {/* Tab de Perfil */}
              <TabsContent value="profile" className="mt-6">
                <Card className="p-6">
                  <CardHeader className="p-0 mb-6">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-2xl font-semibold">Información Personal</CardTitle>
                      <Button variant="outline" onClick={() => (isEditing ? handleSave() : setIsEditing(true))}>
                        <Edit className="h-4 w-4 mr-2" />
                        {isEditing ? "Guardar" : "Editar"}
                      </Button>
                    </div>
                  </CardHeader>

                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nombre Completo</Label>
                        <Input
                          id="name"
                          value={profileData.name}
                          onChange={(e) => handleInputChange("name", e.target.value)}
                          disabled={!isEditing}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={profileData.email}
                          onChange={(e) => handleInputChange("email", e.target.value)}
                          disabled={!isEditing}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Teléfono</Label>
                        <Input
                          id="phone"
                          value={profileData.phone}
                          onChange={(e) => handleInputChange("phone", e.target.value)}
                          disabled={!isEditing}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="address">Dirección</Label>
                        <Input
                          id="address"
                          value={profileData.address}
                          onChange={(e) => handleInputChange("address", e.target.value)}
                          disabled={!isEditing}
                        />
                      </div>
                    </div>

                    {isEditing && (
                      <div className="flex justify-end space-x-2 mt-6">
                        <Button variant="outline" onClick={() => setIsEditing(false)}>
                          Cancelar
                        </Button>
                        <Button onClick={handleSave} className="bg-orange-600 hover:bg-orange-700">
                          Guardar Cambios
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tab de Pedidos */}
              <TabsContent value="orders" className="mt-6">
                <Card className="p-6">
                  <CardHeader className="p-0 mb-6">
                    <CardTitle className="text-2xl font-semibold">Historial de Pedidos</CardTitle>
                  </CardHeader>

                  <CardContent className="p-0">
                    <div className="space-y-4">
                      {orderHistory.length === 0 ? (
                        <div className="text-center py-12">
                          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes pedidos aún</h3>
                          <p className="text-gray-600 mb-6">¡Explora nuestros productos artesanales y haz tu primera compra!</p>
                          <Link href="/products">
                            <Button className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
                              Explorar Productos
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        orderHistory.map((order) => (
                        <div key={order.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-semibold">Pedido #{order.id}</span>
                                <Badge className={getStatusColor(order.status)}>
                                  <div className="flex items-center space-x-1">
                                    {getStatusIcon(order.status)}
                                    <span>{order.status}</span>
                                  </div>
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600">
                                {new Date(order.date).toLocaleDateString("es-ES", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </p>
                              <p className="text-sm text-gray-600">{order.items.length} artículo(s)</p>
                            </div>

                            <div className="flex items-center justify-between md:justify-end space-x-4">
                              <span className="text-lg font-semibold text-orange-600">${Number(order.total_amount || order.total || 0).toFixed(2)}</span>
                              <Dialog>
                                <DialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                    <Eye className="h-4 w-4 mr-2" />
                                Ver Detalles
                              </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle>Detalles del Pedido #{order.id}</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-6">
                                    {/* Información del pedido */}
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <h4 className="font-semibold text-gray-900">Fecha del Pedido</h4>
                                        <p className="text-sm text-gray-600">
                                          {new Date(order.date).toLocaleDateString("es-ES", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                          })}
                                        </p>
                                      </div>
                                      <div>
                                        <h4 className="font-semibold text-gray-900">Estado</h4>
                                        <Badge className={getStatusColor(order.status)}>
                                          <div className="flex items-center space-x-1">
                                            {getStatusIcon(order.status)}
                                            <span>{order.status}</span>
                                          </div>
                                        </Badge>
                                      </div>
                                      <div>
                                        <h4 className="font-semibold text-gray-900">Total</h4>
                                        <p className="text-lg font-bold text-orange-600">${Number(order.total_amount || order.total || 0).toFixed(2)}</p>
                                      </div>
                                      <div>
                                        <h4 className="font-semibold text-gray-900">Número de Seguimiento</h4>
                                        <p className="text-sm text-gray-600">{order.trackingNumber}</p>
                                      </div>
                                    </div>

                                    {/* Dirección de envío */}
                                    <div>
                                      <h4 className="font-semibold text-gray-900 mb-2">Dirección de Envío</h4>
                                      <p className="text-sm text-gray-600">{order.shippingAddress}</p>
                                    </div>

                                    {/* Fechas de entrega */}
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <h4 className="font-semibold text-gray-900">Entrega Estimada</h4>
                                        <p className="text-sm text-gray-600">
                                          {new Date(order.estimatedDelivery).toLocaleDateString("es-ES", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                          })}
                                        </p>
                                      </div>
                                      {order.actualDelivery && (
                                        <div>
                                          <h4 className="font-semibold text-gray-900">Entrega Real</h4>
                                          <p className="text-sm text-gray-600">
                                            {new Date(order.actualDelivery).toLocaleDateString("es-ES", {
                                              year: "numeric",
                                              month: "long",
                                              day: "numeric",
                                            })}
                                          </p>
                                        </div>
                                      )}
                                    </div>

                                    {/* Productos */}
                                    <div>
                                      <h4 className="font-semibold text-gray-900 mb-3">Productos</h4>
                                      <div className="space-y-3">
                                        {order.items.map((item) => (
                                          <div key={item.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                                            <Image
                                              src={item.image || "/placeholder.svg"}
                                              alt={item.name}
                                              width={60}
                                              height={60}
                                              className="rounded-lg object-cover"
                                            />
                                            <div className="flex-1">
                                              <h5 className="font-medium text-gray-900">{item.name}</h5>
                                              <p className="text-sm text-gray-600">Cantidad: {item.quantity}</p>
                                            </div>
                                            <div className="text-right">
                                              <p className="font-semibold text-gray-900">${item.price.toFixed(2)}</p>
                                              <p className="text-sm text-gray-600">
                                                Total: ${(item.price * item.quantity).toFixed(2)}
                                              </p>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </div>
                        </div>
                      )))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tab de Lista de Deseos */}
              <TabsContent value="wishlist" className="mt-6">
                <Card className="p-6">
                  <CardHeader className="p-0 mb-6">
                    <CardTitle className="text-2xl font-semibold">Lista de Favoritos</CardTitle>
                  </CardHeader>

                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {wishlistItems.length === 0 ? (
                        <div className="col-span-full text-center py-12">
                          <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">Tu lista de favoritos está vacía</h3>
                          <p className="text-gray-600 mb-6">Guarda productos que te gusten para encontrarlos fácilmente más tarde</p>
                          <Link href="/products">
                            <Button className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
                              Explorar Productos
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        wishlistItems.map((item) => (
                        <div key={item.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex space-x-4">
                            <Link href={`/product/${item.id}`} className="flex-shrink-0">
                            <Image
                              src={item.image || "/placeholder.svg"}
                              alt={item.name}
                              width={80}
                              height={80}
                                className="rounded-lg object-cover cursor-pointer hover:opacity-80 transition-opacity"
                            />
                            </Link>
                            <div className="flex-1 space-y-2">
                              <Link href={`/product/${item.id}`}>
                                <h4 className="font-semibold text-gray-900 hover:text-orange-600 transition-colors cursor-pointer">
                                  {item.name}
                                </h4>
                              </Link>
                              <Badge variant="secondary">{item.category}</Badge>
                              <div className="flex items-center justify-between">
                                <span className="text-lg font-bold text-orange-600">${item.price.toFixed(2)}</span>
                                <div className="flex space-x-2">
                                  <Button size="sm" variant="outline">
                                    <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                                  </Button>
                                  <Link href={`/product/${item.id}`}>
                                  <Button size="sm" className="bg-orange-600 hover:bg-orange-700">
                                      Ver Producto
                                  </Button>
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tab de Configuración */}
              <TabsContent value="settings" className="mt-6">
                <div className="space-y-6">
                  <Card className="p-6">
                    <CardHeader className="p-0 mb-4">
                      <CardTitle className="text-xl font-semibold">Preferencias de Notificación</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Ofertas y promociones</h4>
                          <p className="text-sm text-gray-600">Recibe notificaciones sobre descuentos especiales</p>
                        </div>
                        <Button variant="outline" size="sm">
                          Activado
                        </Button>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Actualizaciones de pedidos</h4>
                          <p className="text-sm text-gray-600">Notificaciones sobre el estado de tus pedidos</p>
                        </div>
                        <Button variant="outline" size="sm">
                          Activado
                        </Button>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Nuevos productos</h4>
                          <p className="text-sm text-gray-600">Entérate de nuevas artesanías disponibles</p>
                        </div>
                        <Button variant="outline" size="sm">
                          Desactivado
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="p-6">
                    <CardHeader className="p-0 mb-4">
                      <CardTitle className="text-xl font-semibold">Seguridad</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 space-y-4">
                      <Dialog open={showChangePassword} onOpenChange={setShowChangePassword}>
                        <DialogTrigger asChild>
                      <Button variant="outline" className="w-full justify-start bg-transparent">
                            <Lock className="h-4 w-4 mr-2" />
                        Cambiar Contraseña
                      </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>Cambiar Contraseña</DialogTitle>
                          </DialogHeader>
                          <form onSubmit={handleChangePassword} className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="currentPassword">Contraseña Actual</Label>
                              <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                  id="currentPassword"
                                  type={showCurrentPassword ? "text" : "password"}
                                  placeholder="Tu contraseña actual"
                                  value={passwordData.currentPassword}
                                  onChange={(e) => handlePasswordChange("currentPassword", e.target.value)}
                                  className="pl-10 pr-10 h-12 border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-300"
                                  required
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 hover:bg-gray-100"
                                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                >
                                  {showCurrentPassword ? (
                                    <EyeOff className="h-4 w-4 text-gray-400" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-gray-400" />
                                  )}
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="newPassword">Nueva Contraseña</Label>
                              <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                  id="newPassword"
                                  type={showNewPassword ? "text" : "password"}
                                  placeholder="Tu nueva contraseña"
                                  value={passwordData.newPassword}
                                  onChange={(e) => handlePasswordChange("newPassword", e.target.value)}
                                  className="pl-10 pr-10 h-12 border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-300"
                                  required
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 hover:bg-gray-100"
                                  onClick={() => setShowNewPassword(!showNewPassword)}
                                >
                                  {showNewPassword ? (
                                    <EyeOff className="h-4 w-4 text-gray-400" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-gray-400" />
                                  )}
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="confirmPassword">Confirmar Nueva Contraseña</Label>
                              <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                  id="confirmPassword"
                                  type={showConfirmPassword ? "text" : "password"}
                                  placeholder="Confirma tu nueva contraseña"
                                  value={passwordData.confirmPassword}
                                  onChange={(e) => handlePasswordChange("confirmPassword", e.target.value)}
                                  className="pl-10 pr-10 h-12 border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-300"
                                  required
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 hover:bg-gray-100"
                                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                  {showConfirmPassword ? (
                                    <EyeOff className="h-4 w-4 text-gray-400" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-gray-400" />
                                  )}
                                </Button>
                              </div>
                            </div>

                            <div className="flex justify-end space-x-2 pt-4">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => setShowChangePassword(false)}
                                disabled={isChangingPassword}
                              >
                                Cancelar
                              </Button>
                              <Button
                                type="submit"
                                className="bg-orange-600 hover:bg-orange-700"
                                disabled={isChangingPassword}
                              >
                                {isChangingPassword ? (
                                  <div className="flex items-center space-x-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Cambiando...</span>
                                  </div>
                                ) : (
                                  "Cambiar Contraseña"
                                )}
                      </Button>
                            </div>
                          </form>
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50 bg-transparent"
                        onClick={handleLogout}
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Cerrar Sesión
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
