"use client"

import { useState } from "react"
import { 
  LayoutDashboard, 
  Package, 
  Tag, 
  Users, 
  Settings, 
  User, 
  LogOut, 
  Menu, 
  X,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  BarChart3,
  Truck,
  History
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRouter } from "next/navigation"
import { useToast } from "@/contexts/ToastContext"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Productos", href: "/admin/products", icon: Package },
  { name: "Categorías", href: "/admin/categories", icon: Tag },
  { name: "Clientes", href: "/admin/customers", icon: Users },
  { name: "Órdenes", href: "/admin/orders", icon: ShoppingCart },
  { name: "Envíos", href: "/admin/shipping", icon: Truck },
  { name: "Historial", href: "/admin/history", icon: History },
  { name: "Configuración", href: "/admin/settings", icon: Settings },
]

const stats = [
  { name: "Ventas Totales", value: "$12,345", change: "+12%", changeType: "positive" },
  { name: "Productos Vendidos", value: "234", change: "+8%", changeType: "positive" },
  { name: "Clientes Activos", value: "1,234", change: "+5%", changeType: "positive" },
  { name: "Pedidos Pendientes", value: "23", change: "-3%", changeType: "negative" },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { showSuccess, showWarning } = useToast()

  // Si estamos en la página de login, renderizar solo el children sin el layout del admin
  if (pathname === "/admin/login") {
    return <>{children}</>
  }

  const handleLogout = () => {
    // Mostrar alerta de confirmación antes de cerrar sesión
    showWarning("Confirmar cierre de sesión", "¿Estás seguro de que quieres cerrar sesión?")
    
    // Simular confirmación
    setTimeout(() => {
      // Aquí iría la lógica de cerrar sesión
      showSuccess("Sesión cerrada", "Has cerrado sesión correctamente")
      setTimeout(() => {
        router.push("/admin/login")
      }, 1000)
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar para móvil */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? "block" : "hidden"}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white shadow-xl">
          <div className="flex h-16 items-center justify-between px-4">
            <span className="text-xl font-bold text-gray-900">Panel Admin</span>
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </div>
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                    isActive
                      ? "bg-purple-100 text-purple-900 shadow-sm"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className={`mr-3 h-5 w-5 transition-colors ${
                    isActive ? "text-purple-600" : "text-gray-400 group-hover:text-gray-600"
                  }`} />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Sidebar para desktop */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-white shadow-xl">
          <div className="flex h-16 items-center px-4">
            <span className="text-xl font-bold text-gray-900">Panel Admin</span>
          </div>
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                    isActive
                      ? "bg-purple-100 text-purple-900 shadow-sm"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <item.icon className={`mr-3 h-5 w-5 transition-colors ${
                    isActive ? "text-purple-600" : "text-gray-400 group-hover:text-gray-600"
                  }`} />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="lg:pl-64">
        {/* Header */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <Button
            type="button"
            variant="ghost"
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden hover:bg-gray-100 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </Button>

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="flex flex-1"></div>
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">Admin</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleLogout}
                  className="hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Cerrar Sesión
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Contenido de la página */}
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
} 