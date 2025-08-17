"use client"

import { useState, useEffect } from "react"
import { Heart, ShoppingCart, Trash2, Star, Filter } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/AuthContext"
import { useCart } from "@/contexts/CartContext"
import { useToast } from "@/contexts/ToastContext"
import Header from "@/components/Header"

interface WishlistItem {
	id: number
	productId: number
	productName: string
	productPrice: number
	productImage: string
	productCategory: string
	productRating: number
	reviewCount: number
	inStock: boolean
	addedAt: string
}

export default function WishlistPage() {
	const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([])
	const [loading, setLoading] = useState(true)
	const [sortBy, setSortBy] = useState<string>('newest')
	const { user, isAuthenticated } = useAuth()
	const { addToCart } = useCart()
	const { showSuccess, showError } = useToast()
	const router = useRouter()

	// Cargar lista de deseos del usuario
	const loadWishlist = async () => {
		if (!isAuthenticated || !user) {
			setWishlistItems([])
			setLoading(false)
			return
		}

		try {
			const response = await fetch(`/api/wishlist?userId=${user.id}`)
			if (response.ok) {
				const data = await response.json()
				// Transformar datos de la API al formato esperado por el componente
				const transformedItems = (data.wishlist || []).map((item: any) => {
					return {
						id: item.id,
						productId: item.product_id,
						productName: item.name,
						productPrice: parseFloat(item.price) || 0,
						productImage: item.image_url,
						productCategory: item.category_name,
						productRating: parseFloat(item.average_rating) || 0,
						reviewCount: parseInt(item.review_count) || 0,
						inStock: (item.stock || 0) > 0,
						addedAt: item.created_at
					}
				})
				setWishlistItems(transformedItems)
			} else {
				showError('Error al cargar lista de deseos')
			}
		} catch (error) {
			console.error('Error cargando lista de deseos:', error)
			showError('Error al cargar lista de deseos')
		} finally {
			setLoading(false)
		}
	}

	// Remover producto de la lista de deseos
	const removeFromWishlist = async (productId: number) => {
		if (!isAuthenticated || !user) return

		try {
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
				await loadWishlist() // Recargar lista
				showSuccess('Producto eliminado de favoritos')
			} else {
				showError('Error al eliminar producto de favoritos')
			}
		} catch (error) {
			console.error('Error eliminando de wishlist:', error)
			showError('Error al eliminar producto de favoritos')
		}
	}

	// Agregar producto al carrito
	const handleAddToCart = async (productId: number) => {
		const result = await addToCart(productId, 1)
		if (result.success) {
			showSuccess('Producto agregado al carrito')
		} else {
			showError(result.error || 'Error al agregar producto al carrito')
		}
	}

	// Mover todos los productos al carrito
	const addAllToCart = async () => {
		let successCount = 0
		let failCount = 0

		for (const item of wishlistItems) {
			if (item.inStock) {
				const result = await addToCart(item.productId, 1)
				if (result.success) {
					successCount++
				} else {
					failCount++
				}
			}
		}

		if (successCount > 0) {
			showSuccess(`${successCount} productos agregados al carrito`)
		}
		if (failCount > 0) {
			showError(`${failCount} productos no pudieron ser agregados`)
		}
	}

	// Redirigir si no está autenticado
	useEffect(() => {
		if (!isAuthenticated) {
			router.push('/auth/login')
			return
		}
		loadWishlist()
	}, [user, isAuthenticated, router])

	// Ordenar productos
	const sortedItems = [...wishlistItems].sort((a, b) => {
		switch (sortBy) {
			case 'newest':
				return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
			case 'oldest':
				return new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime()
			case 'price-low':
				return a.productPrice - b.productPrice
			case 'price-high':
				return b.productPrice - a.productPrice
			case 'name':
				return a.productName.localeCompare(b.productName)
			default:
				return 0
		}
	})

	if (!isAuthenticated) {
		return <div>Redirigiendo...</div>
	}

	if (loading) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
				<Header />
				<div className="container mx-auto px-4 py-12">
					<div className="flex items-center justify-center">
						<div className="text-center">
							<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
							<p className="mt-4 text-gray-600">Cargando lista de deseos...</p>
						</div>
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
			<Header />

			<div className="container mx-auto px-4 py-12">
				{/* Título y controles */}
				<div className="mb-8">
					<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
						<div>
							<h1 className="text-3xl font-bold text-gray-900 mb-2">Mi Lista de Deseos</h1>
							<p className="text-gray-600">
								{wishlistItems.length} {wishlistItems.length === 1 ? 'producto guardado' : 'productos guardados'}
							</p>
						</div>

						{wishlistItems.length > 0 && (
							<div className="flex gap-3">
								<Select value={sortBy} onValueChange={setSortBy}>
									<SelectTrigger className="w-48">
										<Filter className="h-4 w-4 mr-2" />
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="newest">Más recientes</SelectItem>
										<SelectItem value="oldest">Más antiguos</SelectItem>
										<SelectItem value="price-low">Precio menor</SelectItem>
										<SelectItem value="price-high">Precio mayor</SelectItem>
										<SelectItem value="name">Nombre A-Z</SelectItem>
									</SelectContent>
								</Select>

								<Button 
									onClick={addAllToCart}
									className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
								>
									<ShoppingCart className="h-4 w-4 mr-2" />
									Agregar Todo al Carrito
								</Button>
							</div>
						)}
					</div>
				</div>

				{wishlistItems.length === 0 ? (
					/* Estado vacío */
					<Card className="p-12 text-center">
						<div className="flex flex-col items-center">
							<Heart className="h-16 w-16 text-gray-400 mb-4" />
							<h3 className="text-xl font-semibold text-gray-900 mb-2">
								Tu lista de deseos está vacía
							</h3>
							<p className="text-gray-600 mb-6">
								¡Explora nuestros productos y guarda tus favoritos!
							</p>
							<Link href="/products">
								<Button className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
									Explorar Productos
								</Button>
							</Link>
						</div>
					</Card>
				) : (
					/* Grid de productos */
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
						{sortedItems.map((item) => (
							<Card key={item.id} className="group overflow-hidden hover:shadow-lg transition-shadow">
								<CardHeader className="p-0 relative">
									<div className="aspect-square bg-gray-100 relative overflow-hidden">
										<Image
											src={item.productImage || '/placeholder.svg'}
											alt={item.productName}
											fill
											className="object-cover"
											unoptimized={item.productImage?.includes('/uploads/products/')}
										/>
										
										{/* Badge de disponibilidad */}
										<div className="absolute top-3 left-3">
											<Badge variant={item.inStock ? "default" : "destructive"}>
												{item.inStock ? "Disponible" : "Agotado"}
											</Badge>
										</div>

										{/* Botón eliminar */}
										<Button
											variant="ghost"
											size="icon"
											className="absolute top-3 right-3 bg-white/80 hover:bg-white text-red-600 hover:text-red-700"
											onClick={() => removeFromWishlist(item.productId)}
										>
											<Trash2 className="h-4 w-4" />
										</Button>
									</div>
								</CardHeader>

								<CardContent className="p-4">
									<div className="mb-2">
										<Badge variant="outline" className="text-xs">
											{item.productCategory}
										</Badge>
									</div>

									<Link href={`/product/${item.productId}`}>
										<h3 className="font-semibold text-gray-900 mb-2 hover:text-orange-600 transition-colors line-clamp-2">
											{item.productName}
										</h3>
									</Link>

									{/* Rating */}
									<div className="flex items-center gap-1 mb-3">
										{[...Array(5)].map((_, i) => (
											<Star
												key={i}
												className={`h-4 w-4 ${
													i < Math.floor(item.productRating)
														? 'fill-yellow-400 text-yellow-400'
														: 'text-gray-300'
												}`}
											/>
										))}
										<span className="text-sm text-gray-600 ml-1">
											({item.reviewCount > 0 ? `${item.productRating.toFixed(1)} - ${item.reviewCount} reseñas` : 'Sin reseñas'})
										</span>
									</div>

									<div className="flex items-center justify-between">
										<div className="text-xl font-bold text-orange-600">
											${item.productPrice.toFixed(2)}
										</div>
									</div>
								</CardContent>

								<CardFooter className="p-4 pt-0 space-y-2">
									<Button
										className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
										onClick={() => handleAddToCart(item.productId)}
										disabled={!item.inStock}
									>
										<ShoppingCart className="h-4 w-4 mr-2" />
										{item.inStock ? 'Agregar al Carrito' : 'No disponible'}
									</Button>

									<Button
										variant="outline"
										className="w-full"
										onClick={() => removeFromWishlist(item.productId)}
									>
										<Heart className="h-4 w-4 mr-2" />
										Quitar de Favoritos
									</Button>
								</CardFooter>
							</Card>
						))}
					</div>
				)}

				{/* Botón para volver */}
				<div className="mt-8 text-center">
					<Link href="/profile">
						<Button variant="outline">
							Volver al Perfil
						</Button>
					</Link>
				</div>
			</div>
		</div>
	)
}
