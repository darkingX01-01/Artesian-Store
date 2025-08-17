"use client"

import { useState } from "react"
import { Heart, Search, ShoppingCart, User, Menu, LogOut, Settings } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/contexts/ToastContext"
import { useCart } from "@/contexts/CartContext"

interface HeaderProps {
	searchTerm?: string
	onSearchChange?: (term: string) => void
	onSearchSubmit?: (e: React.FormEvent) => void
	hideSearch?: boolean
}

export default function Header({ 
	searchTerm = "", 
	onSearchChange = () => {}, 
	onSearchSubmit = () => {}, 
	hideSearch = false
}: HeaderProps) {
	const { user, logout, isAuthenticated } = useAuth()
	const { showSuccess } = useToast()
	const { cartCount } = useCart()
	const router = useRouter()

	const handleLogout = () => {
		logout()
		showSuccess("Sesión cerrada correctamente")
		router.push("/")
	}

	return (
		<header className="border-b bg-white/95 backdrop-blur-sm sticky top-0 z-50">
			<div className="container mx-auto px-4">
				<div className="flex items-center justify-between h-16">
					{/* Logo */}
					<div className="flex items-center space-x-4">
						<Link href="/" className="flex items-center space-x-2">
							<div className="w-8 h-8 bg-gradient-to-br from-orange-600 to-amber-600 rounded-lg flex items-center justify-center">
								<span className="text-white font-bold text-sm">A</span>
							</div>
							<span className="font-bold text-xl bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
								Artesanía Store
							</span>
						</Link>
					</div>

					{/* Navegación Principal */}
					<nav className="hidden md:flex items-center space-x-6">
						<Link href="/" className="text-gray-700 hover:text-orange-600 transition-colors font-medium">
							Inicio
						</Link>
						<Link href="/products" className="text-gray-700 hover:text-orange-600 transition-colors font-medium">
							Productos
						</Link>
						<Link href="/contact" className="text-gray-700 hover:text-orange-600 transition-colors font-medium">
							Contacto
						</Link>
					</nav>

					{/* Buscador y Acciones */}
					<div className="flex items-center space-x-4">
						{!hideSearch && (
							<form onSubmit={onSearchSubmit} className="relative hidden md:block">
								<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
								<Input
									placeholder="Buscar productos..."
									className="pl-10 w-64"
									value={searchTerm}
									onChange={(e) => onSearchChange(e.target.value)}
								/>
							</form>
						)}

						{/* Botones de autenticación / Usuario */}
						{!isAuthenticated ? (
							<>
								<Link href="/auth/login">
									<Button variant="outline" size="sm" className="hidden md:flex">
										Iniciar Sesión
									</Button>
								</Link>

								<Link href="/auth/register">
									<Button size="sm" className="hidden md:flex bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
										Registrarse
									</Button>
								</Link>
							</>
						) : (
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button variant="ghost" size="sm" className="hidden md:flex items-center space-x-2">
										<User className="h-4 w-4" />
										<span>{user?.firstName} {user?.lastName}</span>
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end" className="w-48">
									<DropdownMenuItem asChild>
										<Link href="/profile" className="flex items-center space-x-2">
											<User className="h-4 w-4" />
											<span>Mi Perfil</span>
										</Link>
									</DropdownMenuItem>
									<DropdownMenuItem asChild>
										<Link href="/orders" className="flex items-center space-x-2">
											<ShoppingCart className="h-4 w-4" />
											<span>Mis Pedidos</span>
										</Link>
									</DropdownMenuItem>
									<DropdownMenuItem asChild>
										<Link href="/wishlist" className="flex items-center space-x-2">
											<Heart className="h-4 w-4" />
											<span>Lista de Deseos</span>
										</Link>
									</DropdownMenuItem>
									<DropdownMenuSeparator />
									<DropdownMenuItem onClick={handleLogout} className="text-red-600">
										<LogOut className="h-4 w-4 mr-2" />
										<span>Cerrar Sesión</span>
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						)}

						{/* Icono de perfil para móvil */}
						<Link href="/profile">
							<Button variant="ghost" size="icon" className="md:hidden">
								<User className="h-5 w-5" />
							</Button>
						</Link>

						{/* Carrito */}
						<Link href="/cart">
							<Button variant="ghost" size="icon" className="relative">
								<ShoppingCart className="h-5 w-5" />
								{cartCount > 0 && (
									<Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
										{cartCount}
									</Badge>
								)}
							</Button>
						</Link>

						{/* Menú móvil */}
						<Sheet>
							<SheetTrigger asChild>
								<Button variant="ghost" size="icon" className="md:hidden">
									<Menu className="h-5 w-5" />
								</Button>
							</SheetTrigger>
							<SheetContent side="right" className="w-80">
								<SheetHeader>
									<SheetTitle>Menú</SheetTitle>
								</SheetHeader>
								<div className="py-6 space-y-4">
									{/* Buscador móvil */}
									<form onSubmit={onSearchSubmit} className="relative">
										<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
										<Input
											placeholder="Buscar productos..."
											className="pl-10"
											value={searchTerm}
											onChange={(e) => onSearchChange(e.target.value)}
										/>
									</form>

									{/* Enlaces de navegación */}
									<div className="space-y-2">
										<Link href="/" className="block py-2 text-lg font-medium">
											Inicio
										</Link>
										<Link href="/products" className="block py-2 text-lg font-medium">
											Productos
										</Link>
										<Link href="/contact" className="block py-2 text-lg font-medium">
											Contacto
										</Link>
									</div>

									{/* Autenticación móvil */}
									{!isAuthenticated ? (
										<div className="space-y-3 pt-4 border-t">
											<Link href="/auth/login" className="block">
												<Button variant="outline" className="w-full">
													Iniciar Sesión
												</Button>
											</Link>
											<Link href="/auth/register" className="block">
												<Button className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
													Registrarse
												</Button>
											</Link>
										</div>
									) : (
										<div className="space-y-2 pt-4 border-t">
											<p className="text-sm font-medium text-gray-600">
												Hola, {user?.firstName}
											</p>
											<Link href="/profile" className="block py-2">
												Mi Perfil
											</Link>
											<Link href="/orders" className="block py-2">
												Mis Pedidos
											</Link>
											<Link href="/wishlist" className="block py-2">
												Lista de Deseos
											</Link>
											<Button 
												variant="ghost" 
												onClick={handleLogout}
												className="w-full justify-start text-red-600 p-0"
											>
												Cerrar Sesión
											</Button>
										</div>
									)}
								</div>
							</SheetContent>
						</Sheet>
					</div>
				</div>
			</div>
		</header>
	)
}
