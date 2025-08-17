import { query } from './database'

// Tipos de datos
export interface User {
  id: number
  first_name: string
  last_name: string
  email: string
  password: string
  cedula: string
  phone: string
  address?: string
  city?: string
  status: 'active' | 'inactive'
  created_at: Date
  updated_at: Date
}

export interface Product {
  id: number
  name: string
  description: string
  price: number
  original_price?: number
  category_id: number
  category_name?: string
  artisan_name?: string
  artisan_location?: string
  artisan_experience?: string
  stock_quantity: number
  is_featured: boolean
  is_best_seller: boolean
  is_new: boolean
  status: 'active' | 'inactive'
  created_at: Date
  updated_at: Date
}

export interface Category {
  id: number
  name: string
  description?: string
  status: 'active' | 'inactive'
  created_at: Date
  updated_at: Date
}

export interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
  image: string
  category: string
  inStock: boolean
  cartItemId?: number
}

export interface Order {
  id: number
  user_id: number
  order_number: string
  total_amount: number
  subtotal: number
  tax_amount: number
  shipping_amount: number
  discount_amount: number
  coupon_code?: string
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  shipping_address: string
  tracking_number?: string
  estimated_delivery?: Date
  actual_delivery?: Date
  notes?: string
  created_at: Date
  updated_at: Date
}

// Funciones para usuarios
export async function getUserById(id: number): Promise<User | null> {
  try {
    const users = await query('SELECT * FROM users WHERE id = ?', [id]) as User[]
    return users.length > 0 ? users[0] : null
  } catch (error) {
    console.error('Error obteniendo usuario:', error)
    return null
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const users = await query('SELECT * FROM users WHERE email = ?', [email]) as User[]
    return users.length > 0 ? users[0] : null
  } catch (error) {
    console.error('Error obteniendo usuario por email:', error)
    return null
  }
}

export async function createUser(userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User | null> {
  try {
    const result = await query(
      'INSERT INTO users (first_name, last_name, email, password, cedula, phone, address, city, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [userData.first_name, userData.last_name, userData.email, userData.password, userData.cedula, userData.phone, userData.address, userData.city, userData.status]
    ) as any
    
    // Obtener el usuario recién creado
    const newUser = await query(
      'SELECT * FROM users WHERE id = ?',
      [result.insertId]
    ) as any
    
    return newUser[0] || null
  } catch (error) {
    console.error('Error creando usuario:', error)
    return null
  }
}

// Funciones para productos
export async function getFeaturedProducts(): Promise<any[]> {
  try {
    const products = await query(`
      SELECT p.*, c.name as category_name, p.stock_quantity as stock
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.is_featured = TRUE AND p.status = 'active'
      ORDER BY p.created_at DESC
    `) as Product[]
    
    // Agregar imágenes a cada producto
    const productsWithImages = await Promise.all(
      products.map(async (product) => {
        const images = await query(`
          SELECT image_url 
          FROM product_images 
          WHERE product_id = ? 
          ORDER BY is_primary DESC, id ASC
          LIMIT 1
        `, [product.id]) as any[]
        
        return {
          ...product,
          image: images.length > 0 ? images[0].image_url : null,
          stock: product.stock || 0
        }
      })
    )
    
    return productsWithImages
  } catch (error) {
    console.error('Error obteniendo productos destacados:', error)
    return []
  }
}

export async function getAllProducts(): Promise<any[]> {
  try {
    const products = await query(`
      SELECT p.*, c.name as category_name, p.stock_quantity as stock
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.status = 'active'
      ORDER BY p.created_at DESC
    `) as Product[]
    
    // Agregar imágenes a cada producto
    const productsWithImages = await Promise.all(
      products.map(async (product) => {
        const images = await query(`
          SELECT image_url 
          FROM product_images 
          WHERE product_id = ? 
          ORDER BY is_primary DESC, id ASC
          LIMIT 1
        `, [product.id]) as any[]
        
        return {
          ...product,
          image: images.length > 0 ? images[0].image_url : null,
          stock: product.stock || 0
        }
      })
    )
    
    return productsWithImages
  } catch (error) {
    console.error('Error obteniendo todos los productos:', error)
    return []
  }
}

export async function getProductById(id: number): Promise<any | null> {
  try {
    // Obtener información básica del producto
    const products = await query(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.id = ? AND p.status = 'active'
    `, [id]) as Product[]
    
    if (products.length === 0) return null
    
    const product = products[0]
    
    // Obtener imágenes del producto
    const images = await query(`
      SELECT image_url 
      FROM product_images 
      WHERE product_id = ? 
      ORDER BY is_primary DESC, id ASC
    `, [id]) as any[]
    

    
    // Obtener características del producto
    const features = await query(`
      SELECT feature_text 
      FROM product_features 
      WHERE product_id = ?
    `, [id]) as any[]
    
    // Obtener reseñas del producto
    const reviews = await query(`
      SELECT rating, review_text, created_at 
      FROM product_reviews 
      WHERE product_id = ? AND status = 'approved'
      ORDER BY created_at DESC
    `, [id]) as any[]
    
    // Calcular rating promedio
    const avgRating = reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
      : 0
    
    // Filtrar imágenes válidas y únicas
    const validImages = [...new Set(images
      .map(img => img.image_url)
      .filter(img => img && img.trim() !== '' && img !== '/placeholder.svg' && !img.includes('placeholder'))
    )]
    


    return {
      ...product,
      images: validImages.length > 0 ? validImages : null,
      features: features.map(feat => feat.feature_text),
      reviews: reviews.length,
      rating: Math.round(avgRating * 10) / 10,
      artisan: {
        name: product.artisan_name,
        location: product.artisan_location,
        experience: product.artisan_experience
      }
    }
  } catch (error) {
    console.error('Error obteniendo producto:', error)
    return null
  }
}

export async function getProductsByCategory(categoryId: number): Promise<Product[]> {
  try {
    const products = await query(`
      SELECT p.*, c.name as category_name, p.stock_quantity as stock
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.category_id = ? AND p.status = 'active'
      ORDER BY p.created_at DESC
    `, [categoryId]) as Product[]
    
    // Agregar imágenes a cada producto
    const productsWithImages = await Promise.all(
      products.map(async (product) => {
        const images = await query(`
          SELECT image_url 
          FROM product_images 
          WHERE product_id = ? 
          ORDER BY is_primary DESC, id ASC
          LIMIT 1
        `, [product.id]) as any[]
        
        return {
          ...product,
          image: images.length > 0 ? images[0].image_url : null,
          stock: product.stock || 0
        }
      })
    )
    
    return productsWithImages
  } catch (error) {
    console.error('Error obteniendo productos por categoría:', error)
    return []
  }
}

export async function searchProducts(searchTerm: string): Promise<Product[]> {
  try {
    const products = await query(`
      SELECT p.*, c.name as category_name, p.stock_quantity as stock
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE (p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?) 
      AND p.status = 'active'
      ORDER BY p.created_at DESC
    `, [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`]) as Product[]
    
    // Agregar imágenes a cada producto
    const productsWithImages = await Promise.all(
      products.map(async (product) => {
        const images = await query(`
          SELECT image_url 
          FROM product_images 
          WHERE product_id = ? 
          ORDER BY is_primary DESC, id ASC
          LIMIT 1
        `, [product.id]) as any[]
        
        return {
          ...product,
          image: images.length > 0 ? images[0].image_url : null,
          stock: product.stock || 0
        }
      })
    )
    
    return productsWithImages
  } catch (error) {
    console.error('Error buscando productos:', error)
    return []
  }
}

// Funciones para categorías
export async function getAllCategories(): Promise<Category[]> {
  try {
    const categories = await query('SELECT * FROM categories WHERE status = "active" ORDER BY name') as Category[]
    return categories
  } catch (error) {
    console.error('Error obteniendo categorías:', error)
    return []
  }
}

export async function getAllCategoriesForAdmin(): Promise<Category[]> {
  try {
    const categories = await query('SELECT * FROM categories ORDER BY name') as Category[]
    return categories
  } catch (error) {
    console.error('Error obteniendo todas las categorías:', error)
    return []
  }
}

// Funciones para carrito
export async function getCartItems(userId: number): Promise<any[]> {
  try {
    const items = await query(`
      SELECT 
        ci.*, 
        p.name, 
        p.price, 
        p.stock_quantity as stock,
        c.name as category,
        (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = TRUE LIMIT 1) as image,
        CASE WHEN p.stock_quantity > 0 THEN TRUE ELSE FALSE END as inStock
      FROM cart_items ci
      LEFT JOIN products p ON ci.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE ci.user_id = ? AND p.status = 'active'
      ORDER BY ci.created_at DESC
    `, [userId]) as any[]
    
    // Transformar los datos al formato esperado por el frontend
    return items.map(item => ({
      id: item.product_id,
      name: item.name || 'Producto sin nombre',
      price: parseFloat(item.price) || 0,
      quantity: parseInt(item.quantity) || 1,
      image: item.image || '/placeholder.svg',
      category: item.category || 'Sin categoría',
      inStock: item.inStock === 1 || item.inStock === true,
      cartItemId: item.id
    }))
  } catch (error) {
    console.error('Error obteniendo items del carrito:', error)
    return []
  }
}

export async function addToCart(userId: number, productId: number, quantity: number): Promise<{ success: boolean, error?: string }> {
  try {
    // Verificar stock disponible
    const product = await query('SELECT stock_quantity FROM products WHERE id = ? AND status = "active"', [productId]) as any[]
    
    if (!product || product.length === 0) {
      return { success: false, error: 'Producto no encontrado' }
    }
    
    const availableStock = product[0].stock_quantity
    
    if (availableStock <= 0) {
      return { success: false, error: 'Producto agotado' }
    }
    
    // Verificar si ya existe en el carrito
    const existingCartItem = await query('SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?', [userId, productId]) as any[]
    
    const currentQuantityInCart = existingCartItem.length > 0 ? existingCartItem[0].quantity : 0
    const newTotalQuantity = currentQuantityInCart + quantity
    
    if (newTotalQuantity > availableStock) {
      return { success: false, error: `Solo hay ${availableStock} unidades disponibles (tienes ${currentQuantityInCart} en el carrito)` }
    }
    
    // Usar INSERT ... ON DUPLICATE KEY UPDATE para manejar duplicados
    await query(`
      INSERT INTO cart_items (user_id, product_id, quantity) 
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE 
      quantity = quantity + VALUES(quantity),
      updated_at = CURRENT_TIMESTAMP
    `, [userId, productId, quantity])
    
    return { success: true }
  } catch (error) {
    console.error('Error agregando al carrito:', error)
    return { success: false, error: 'Error interno del servidor' }
  }
}

export async function removeFromCart(userId: number, productId: number): Promise<boolean> {
  try {
    await query('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [userId, productId])
    return true
  } catch (error) {
    console.error('Error removiendo del carrito:', error)
    return false
  }
}

export async function updateCartItemQuantity(userId: number, productId: number, quantity: number): Promise<{ success: boolean, error?: string }> {
  try {
    // Verificar stock disponible
    const product = await query('SELECT stock_quantity FROM products WHERE id = ? AND status = "active"', [productId]) as any[]
    
    if (!product || product.length === 0) {
      return { success: false, error: 'Producto no encontrado' }
    }
    
    const availableStock = product[0].stock_quantity
    
    if (quantity > availableStock) {
      return { success: false, error: `Solo hay ${availableStock} unidades disponibles` }
    }
    
    if (quantity <= 0) {
      return { success: false, error: 'La cantidad debe ser mayor a 0' }
    }
    
    await query('UPDATE cart_items SET quantity = ?, updated_at = NOW() WHERE user_id = ? AND product_id = ?', [quantity, userId, productId])
    return { success: true }
  } catch (error) {
    console.error('Error actualizando cantidad del carrito:', error)
    return { success: false, error: 'Error interno del servidor' }
  }
}

export async function clearCart(userId: number): Promise<boolean> {
  try {
    await query('DELETE FROM cart_items WHERE user_id = ?', [userId])
    return true
  } catch (error) {
    console.error('Error limpiando carrito:', error)
    return false
  }
}

// Funciones para favoritos
export async function getWishlist(userId: number): Promise<Product[]> {
  try {
    const products = await query(`
      SELECT p.*, c.name as category_name 
      FROM wishlist w
      LEFT JOIN products p ON w.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE w.user_id = ? AND p.status = 'active'
      ORDER BY w.created_at DESC
    `, [userId]) as Product[]
    return products
  } catch (error) {
    console.error('Error obteniendo favoritos:', error)
    return []
  }
}

export async function addToWishlist(userId: number, productId: number): Promise<boolean> {
  try {
    await query('INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)', [userId, productId])
    return true
  } catch (error) {
    console.error('Error agregando a favoritos:', error)
    return false
  }
}

export async function removeFromWishlist(userId: number, productId: number): Promise<boolean> {
  try {
    await query('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?', [userId, productId])
    return true
  } catch (error) {
    console.error('Error removiendo de favoritos:', error)
    return false
  }
}

// Funciones para pedidos
export async function getUserOrders(userId: number): Promise<Order[]> {
  try {
    const orders = await query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]) as Order[]
    return orders
  } catch (error) {
    console.error('Error obteniendo pedidos del usuario:', error)
    return []
  }
}

export async function getOrderById(orderId: number): Promise<Order | null> {
  try {
    const orders = await query('SELECT * FROM orders WHERE id = ?', [orderId]) as Order[]
    return orders.length > 0 ? orders[0] : null
  } catch (error) {
    console.error('Error obteniendo pedido:', error)
    return null
  }
}

export async function processOrder(userId: number, couponCode: string | null, shippingAddress: string): Promise<number | null> {
  try {
    const result = await query('CALL ProcessOrder(?, ?, ?)', [userId, couponCode, shippingAddress]) as any
    return result[0][0].p_order_id
  } catch (error) {
    console.error('Error procesando pedido:', error)
    return null
  }
}

// Funciones para cupones
export async function validateCoupon(code: string): Promise<any> {
  try {
    const coupons = await query(`
      SELECT * FROM coupons 
      WHERE code = ? AND status = 'active' 
      AND (valid_until IS NULL OR valid_until >= CURDATE())
      AND (usage_limit IS NULL OR used_count < usage_limit)
    `, [code]) as any[]
    return coupons.length > 0 ? coupons[0] : null
  } catch (error) {
    console.error('Error validando cupón:', error)
    return null
  }
}

// Funciones para estadísticas
export async function getSalesStats(): Promise<any[]> {
  try {
    const stats = await query('SELECT * FROM v_sales_stats ORDER BY sale_date DESC LIMIT 30') as any[]
    return stats
  } catch (error) {
    console.error('Error obteniendo estadísticas de ventas:', error)
    return []
  }
}

export async function getBestSellers(): Promise<any[]> {
  try {
    const products = await query('SELECT * FROM v_best_sellers LIMIT 10') as any[]
    return products
  } catch (error) {
    console.error('Error obteniendo productos más vendidos:', error)
    return []
  }
} 