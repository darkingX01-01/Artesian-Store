"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useAuth } from './AuthContext'

interface CartItem {
	id: number
	name: string
	price: number
	quantity: number
	image: string
	category: string
	inStock: boolean
}

interface LocalCartItem {
	id: number
	name: string
	price: number
	quantity: number
	image: string
	category: string
	inStock: boolean
}

interface CartContextType {
	cartItems: CartItem[]
	cartCount: number
	addToCart: (productId: number, quantity?: number) => Promise<{ success: boolean, error?: string }>
	removeFromCart: (productId: number) => Promise<boolean>
	updateQuantity: (productId: number, quantity: number) => Promise<{ success: boolean, error?: string }>
	clearCart: () => Promise<boolean>
	loadCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
	const [cartItems, setCartItems] = useState<CartItem[]>([])
	const [localCartItems, setLocalCartItems] = useState<LocalCartItem[]>([])
	const { user, isAuthenticated, setShouldRedirectToCart } = useAuth()

	// Cargar carrito local del localStorage al inicializar
	useEffect(() => {
		const savedLocalCart = localStorage.getItem('localCart')
		if (savedLocalCart) {
			try {
				const parsedCart = JSON.parse(savedLocalCart)
				setLocalCartItems(parsedCart)
				// Si hay items en el carrito local y no está autenticado, marcar para redirección
				if (parsedCart.length > 0 && !isAuthenticated) {
					setShouldRedirectToCart(true)
				}
			} catch (error) {
				console.error('Error cargando carrito local:', error)
				localStorage.removeItem('localCart')
			}
		}
	}, [isAuthenticated, setShouldRedirectToCart])

	// Guardar carrito local en localStorage cuando cambie
	useEffect(() => {
		if (localCartItems.length > 0) {
			localStorage.setItem('localCart', JSON.stringify(localCartItems))
		} else {
			localStorage.removeItem('localCart')
		}
	}, [localCartItems])

	// Usar carrito local si no está autenticado, carrito del servidor si está autenticado
	const currentCartItems = isAuthenticated ? cartItems : localCartItems
	const cartCount = currentCartItems.reduce((total, item) => total + item.quantity, 0)

	// Cargar carrito del usuario autenticado
	const loadCart = async () => {
		if (!isAuthenticated || !user) {
			setCartItems([])
			return
		}

		try {
			const response = await fetch(`/api/cart?userId=${user.id}`)
			if (response.ok) {
				const data = await response.json()
				setCartItems(data.items || [])
			}
		} catch (error) {
			console.error('Error cargando carrito:', error)
		}
	}

	// Agregar producto al carrito
	const addToCart = async (productId: number, quantity: number = 1, productData?: any): Promise<{ success: boolean, error?: string }> => {
		if (isAuthenticated && user) {
			// Usuario autenticado: usar carrito del servidor
			try {
				const response = await fetch('/api/cart', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						userId: user.id,
						productId,
						quantity,
					}),
				})

				if (response.ok) {
					await loadCart()
					return { success: true }
				} else {
					const data = await response.json()
					return { success: false, error: data.error || 'Error al agregar al carrito' }
				}
			} catch (error) {
				console.error('Error agregando al carrito:', error)
				return { success: false, error: 'Error de conexión' }
			}
		} else {
			// Usuario no autenticado: usar carrito local
			if (!productData) {
				return { success: false, error: 'Datos del producto requeridos para carrito local' }
			}

			setLocalCartItems(prev => {
				const existingItem = prev.find(item => item.id === productId)
				if (existingItem) {
					return prev.map(item =>
						item.id === productId
							? { ...item, quantity: item.quantity + quantity }
							: item
					)
				} else {
					return [...prev, {
						id: productId,
						name: productData.name,
						price: productData.price,
						quantity,
						image: productData.image || productData.images?.[0] || '/placeholder.jpg',
						category: productData.category_name || 'Sin categoría',
						inStock: productData.stock > 0
					}]
				}
			})
			
			// Marcar para redirección al carrito después del login
			setShouldRedirectToCart(true)
			return { success: true }
		}
	}

	// Remover producto del carrito
	const removeFromCart = async (productId: number): Promise<boolean> => {
		if (isAuthenticated && user) {
			// Usuario autenticado: usar carrito del servidor
			try {
				const response = await fetch('/api/cart', {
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
					await loadCart()
					return true
				}
				return false
			} catch (error) {
				console.error('Error removiendo del carrito:', error)
				return false
			}
		} else {
			// Usuario no autenticado: usar carrito local
			setLocalCartItems(prev => prev.filter(item => item.id !== productId))
			return true
		}
	}

	// Actualizar cantidad localmente (para UI inmediata) y sincronizar con servidor
	const updateQuantity = async (productId: number, quantity: number): Promise<{ success: boolean, error?: string }> => {
		if (quantity <= 0) {
			const removed = await removeFromCart(productId)
			return { success: removed }
		}

		if (isAuthenticated && user) {
			// Usuario autenticado: sincronizar con servidor
			try {
				const response = await fetch('/api/cart', {
					method: 'PUT',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						userId: user.id,
						productId,
						quantity,
					}),
				})

				if (response.ok) {
					setCartItems(prev =>
						prev.map(item =>
							item.id === productId
								? { ...item, quantity }
								: item
						)
					)
					return { success: true }
				} else {
					const data = await response.json()
					await loadCart()
					return { success: false, error: data.error || 'Error al actualizar cantidad' }
				}
			} catch (error) {
				console.error('Error actualizando cantidad:', error)
				await loadCart()
				return { success: false, error: 'Error de conexión' }
			}
		} else {
			// Usuario no autenticado: actualizar carrito local
			setLocalCartItems(prev =>
				prev.map(item =>
					item.id === productId
						? { ...item, quantity }
						: item
				)
			)
			return { success: true }
		}
	}

	// Limpiar carrito
	const clearCart = async () => {
		if (isAuthenticated && user) {
			// Usuario autenticado: limpiar carrito del servidor
			try {
				const response = await fetch('/api/cart', {
					method: 'DELETE',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						userId: user.id,
						clearAll: true,
					}),
				})

				if (response.ok) {
					setCartItems([])
					return true
				}
				return false
			} catch (error) {
				console.error('Error limpiando carrito:', error)
				return false
			}
		} else {
			// Usuario no autenticado: limpiar carrito local
			setLocalCartItems([])
			return true
		}
	}

	// Migrar carrito local al servidor cuando el usuario se loguee
	const migrateLocalCart = async () => {
		if (localCartItems.length === 0) return

		try {
			// Agregar cada item del carrito local al servidor
			for (const item of localCartItems) {
				await fetch('/api/cart', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						userId: user!.id,
						productId: item.id,
						quantity: item.quantity,
					}),
				})
			}
			
			// Limpiar carrito local después de migrar
			setLocalCartItems([])
			// Recargar carrito del servidor
			await loadCart()
		} catch (error) {
			console.error('Error migrando carrito local:', error)
		}
	}

	// Cargar carrito cuando el usuario cambie
	useEffect(() => {
		if (isAuthenticated && user) {
			// Si hay items en el carrito local, migrarlos al servidor
			if (localCartItems.length > 0) {
				migrateLocalCart()
			} else {
				loadCart()
			}
		} else {
			setCartItems([])
		}
	}, [user?.id, isAuthenticated]) // Solo depender del ID del usuario, no del objeto completo

	return (
		<CartContext.Provider value={{
			cartItems: currentCartItems,
			cartCount,
			addToCart,
			removeFromCart,
			updateQuantity,
			clearCart,
			loadCart,
		}}>
			{children}
		</CartContext.Provider>
	)
}

export function useCart() {
	const context = useContext(CartContext)
	if (context === undefined) {
		throw new Error('useCart must be used within a CartProvider')
	}
	return context
}

