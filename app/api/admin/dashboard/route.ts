import { NextResponse } from 'next/server'
import { query } from '@/lib/database'

export async function GET() {
  try {
    console.log('🔍 Obteniendo datos del dashboard...')
    // Obtener estadísticas básicas de productos
    const productStats = await query(`
      SELECT 
        COUNT(*) as total_products,
        COUNT(CASE WHEN stock_quantity > 0 THEN 1 END) as in_stock,
        COUNT(CASE WHEN stock_quantity = 0 THEN 1 END) as out_of_stock,
        COUNT(CASE WHEN is_featured = 1 THEN 1 END) as featured_products
      FROM products
    `) as any[]

    // Obtener estadísticas de usuarios
    const userStats = await query(`
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_users,
        COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive_users,
        COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as new_users_month,
        COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as new_users_week
      FROM users
    `) as any[]

    // Obtener estadísticas de categorías
    const categoryStats = await query(`
      SELECT 
        COUNT(*) as total_categories,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_categories,
        COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive_categories
      FROM categories
    `) as any[]

    // Obtener productos destacados
    const featuredProducts = await query(`
      SELECT 
        id, name, price, stock_quantity, is_featured
      FROM products 
      WHERE is_featured = 1 
      ORDER BY created_at DESC 
      LIMIT 5
    `) as any[]

    // Obtener productos con bajo stock
    const lowStockProducts = await query(`
      SELECT 
        id, name, price, stock_quantity
      FROM products 
      WHERE stock_quantity <= 5 AND stock_quantity > 0
      ORDER BY stock_quantity ASC 
      LIMIT 5
    `) as any[]

    // Obtener productos sin stock
    const outOfStockProducts = await query(`
      SELECT 
        id, name, price
      FROM products 
      WHERE stock_quantity = 0
      ORDER BY created_at DESC 
      LIMIT 5
    `) as any[]

    // Obtener estadísticas de órdenes reales
    const orderStats = await query(`
      SELECT 
        COUNT(*) as total_orders,
        SUM(total_amount) as total_revenue,
        COUNT(DISTINCT user_id) as unique_customers,
        AVG(total_amount) as average_order_value,
        COUNT(CASE WHEN status = 'completed' OR status = 'delivered' THEN 1 END) as completed_orders,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
        COUNT(CASE WHEN status = 'processing' THEN 1 END) as processing_orders
      FROM orders
    `) as any[]

    // Obtener ventas por categorías reales
    let salesByCategory = []
    try {
      salesByCategory = await query(`
        SELECT 
          c.name as category,
          COALESCE(COUNT(oi.id), 0) as total_sales,
          COALESCE(SUM(oi.quantity), 0) as total_quantity,
          COALESCE(SUM(oi.product_price * oi.quantity), 0) as total_revenue
        FROM categories c
        LEFT JOIN products p ON c.id = p.category_id
        LEFT JOIN order_items oi ON p.id = oi.product_id
        LEFT JOIN orders o ON oi.order_id = o.id AND o.status != 'cancelled'
        WHERE c.status = 'active'
        GROUP BY c.id, c.name
        ORDER BY total_sales DESC
      `) as any[]
      console.log('✅ Ventas por categorías obtenidas:', salesByCategory?.length || 0)
    } catch (error) {
      console.error('❌ Error obteniendo ventas por categorías:', error)
      salesByCategory = []
    }

    // Obtener actividades recientes reales
    let recentOrders = []
    try {
      recentOrders = await query(`
        SELECT 
          o.order_number,
          CONCAT(u.first_name, ' ', u.last_name) as customer_name,
          o.total_amount,
          o.status,
          o.created_at
        FROM orders o
        JOIN users u ON o.user_id = u.id
        ORDER BY o.created_at DESC
        LIMIT 10
      `) as any[]
      console.log('✅ Pedidos recientes obtenidos:', recentOrders?.length || 0)
    } catch (error) {
      console.error('❌ Error obteniendo pedidos recientes:', error)
      recentOrders = []
    }

    // Obtener productos más vendidos
    let bestSellers = []
    try {
      bestSellers = await query(`
        SELECT 
          p.id,
          p.name,
          COALESCE(c.name, 'Sin categoría') as category_name,
          COALESCE(SUM(oi.quantity), 0) as total_sold,
          COALESCE(SUM(oi.product_price * oi.quantity), 0) as total_revenue
        FROM products p
        LEFT JOIN order_items oi ON p.id = oi.product_id
        LEFT JOIN orders o ON oi.order_id = o.id AND o.status != 'cancelled'
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.status = 'active'
        GROUP BY p.id, p.name, c.name
        HAVING total_sold > 0
        ORDER BY total_sold DESC
        LIMIT 5
      `) as any[]
      console.log('✅ Productos más vendidos obtenidos:', bestSellers?.length || 0)
    } catch (error) {
      console.error('❌ Error obteniendo productos más vendidos:', error)
      bestSellers = []
    }

    return NextResponse.json({
      success: true,
      dashboard: {
        products: productStats?.[0] || {
          total_products: 0,
          in_stock: 0,
          out_of_stock: 0,
          featured_products: 0
        },
        users: userStats?.[0] || {
          total_users: 0,
          active_users: 0,
          inactive_users: 0,
          new_users_month: 0,
          new_users_week: 0
        },
        categories: categoryStats?.[0] || {
          total_categories: 0,
          active_categories: 0,
          inactive_categories: 0
        },
        featuredProducts: featuredProducts || [],
        lowStockProducts: lowStockProducts || [],
        outOfStockProducts: outOfStockProducts || [],
        // Estadísticas reales de órdenes
        sales: {
          total_orders: orderStats?.[0]?.total_orders || 0,
          total_revenue: parseFloat(orderStats?.[0]?.total_revenue || 0),
          unique_customers: orderStats?.[0]?.unique_customers || 0,
          average_order_value: parseFloat(orderStats?.[0]?.average_order_value || 0),
          completed_orders: orderStats?.[0]?.completed_orders || 0,
          pending_orders: orderStats?.[0]?.pending_orders || 0,
          processing_orders: orderStats?.[0]?.processing_orders || 0
        },
        // Ventas por categorías reales
        salesByCategory: salesByCategory || [],
        // Actividades recientes reales
        recentOrders: recentOrders || [],
        // Productos más vendidos
        bestSellers: bestSellers || []
      }
    })

  } catch (error) {
    console.error('Error obteniendo datos del dashboard:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 