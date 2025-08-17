import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// GET - Obtener todos los clientes para administración
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''

    let sql = `
      SELECT 
        u.*,
        COALESCE(order_stats.total_orders, 0) as total_orders,
        COALESCE(order_stats.total_spent, 0) as total_spent
      FROM users u
      LEFT JOIN (
        SELECT 
          user_id,
          COUNT(*) as total_orders,
          SUM(total_amount) as total_spent
        FROM orders
        GROUP BY user_id
      ) order_stats ON u.id = order_stats.user_id
      WHERE 1=1
    `
    const params: any[] = []

    if (search) {
      sql += ` AND (CONCAT(u.first_name, ' ', u.last_name) LIKE ? OR u.email LIKE ? OR u.cedula LIKE ?)`
      params.push(`%${search}%`, `%${search}%`, `%${search}%`)
    }

    if (status && status !== 'Todos') {
      const dbStatus = status === 'Activo' ? 'active' : 'inactive'
      sql += ` AND u.status = ?`
      params.push(dbStatus)
    }

    sql += ` ORDER BY u.created_at DESC`

    const customers = await query(sql, params)

    // Formatear datos para el frontend
    const formattedCustomers = customers.map((customer: any) => ({
      id: customer.id,
      firstName: customer.first_name,
      lastName: customer.last_name,
      email: customer.email,
      phone: customer.phone || 'N/A',
      address: customer.address || 'N/A',
      city: customer.city || 'N/A',
      cedula: customer.cedula,
      status: customer.status === 'active' ? 'Activo' : 'Inactivo',
      orders: customer.total_orders,
      totalSpent: parseFloat(customer.total_spent),
      joinDate: new Date(customer.created_at).toISOString().split('T')[0],
      lastLogin: new Date(customer.updated_at).toISOString().split('T')[0]
    }))

    return NextResponse.json({
      success: true,
      customers: formattedCustomers || []
    })

  } catch (error) {
    console.error('Error obteniendo clientes:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar cliente
export async function PUT(request: NextRequest) {
  try {
    const {
      id,
      firstName,
      lastName,
      email,
      cedula,
      phone,
      address,
      city,
      status
    } = await request.json()

    // Validaciones
    if (!id || !firstName || !lastName || !email) {
      return NextResponse.json(
        { error: 'ID, nombre, apellido y email son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si el email ya existe en otro usuario
    const [existing] = await query(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [email, id]
    )

    if (existing && existing.length > 0) {
      return NextResponse.json(
        { error: 'Ya existe un usuario con ese email' },
        { status: 400 }
      )
    }

    // Verificar si la cédula ya existe en otro usuario
    if (cedula) {
      const [existingCedula] = await query(
        'SELECT id FROM users WHERE cedula = ? AND id != ?',
        [cedula, id]
      )

      if (existingCedula && existingCedula.length > 0) {
        return NextResponse.json(
          { error: 'Ya existe un usuario con esa cédula' },
          { status: 400 }
        )
      }
    }

    // Actualizar cliente
    await query(`
      UPDATE users SET 
        first_name = ?, last_name = ?, email = ?, cedula = ?, phone = ?, 
        address = ?, city = ?, status = ?, updated_at = NOW()
      WHERE id = ?
    `, [firstName, lastName, email, cedula || null, phone || null, address || null, city || null, status || 'active', id])

    return NextResponse.json({
      success: true,
      message: 'Cliente actualizado exitosamente'
    })

  } catch (error) {
    console.error('Error actualizando cliente:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo cliente
export async function POST(request: NextRequest) {
  try {
    const {
      name,
      email,
      cedula,
      phone,
      address,
      password,
      status
    } = await request.json()

    // Validaciones
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Nombre, email y contraseña son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si el email ya existe
    const [existingEmail] = await query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    )

    if (existingEmail && existingEmail.length > 0) {
      return NextResponse.json(
        { error: 'Ya existe un usuario con ese email' },
        { status: 400 }
      )
    }

    // Verificar si la cédula ya existe
    if (cedula) {
      const [existingCedula] = await query(
        'SELECT id FROM users WHERE cedula = ?',
        [cedula]
      )

      if (existingCedula && existingCedula.length > 0) {
        return NextResponse.json(
          { error: 'Ya existe un usuario con esa cédula' },
          { status: 400 }
        )
      }
    }

    // Hash de la contraseña
    const bcrypt = require('bcryptjs')
    const hashedPassword = await bcrypt.hash(password, 10)

    // Insertar cliente
    const [result] = await query(`
      INSERT INTO users (
        name, email, cedula, phone, address, password, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    `, [name, email, cedula || null, phone || null, address || null, hashedPassword, status || 'active'])

    const userId = result.insertId

    return NextResponse.json({
      success: true,
      message: 'Cliente creado exitosamente',
      user: { id: userId, name, email, status }
    })

  } catch (error) {
    console.error('Error creando cliente:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar cliente
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'ID del cliente es requerido' },
        { status: 400 }
      )
    }

    // Verificar si el cliente tiene pedidos asociados
    const [orders] = await query(
      'SELECT COUNT(*) as count FROM orders WHERE user_id = ?',
      [id]
    )

    if (orders[0].count > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar el cliente porque tiene pedidos asociados' },
        { status: 400 }
      )
    }

    // Eliminar datos del cliente
    await query('DELETE FROM wishlist WHERE user_id = ?', [id])
    await query('DELETE FROM cart_items WHERE user_id = ?', [id])
    await query('DELETE FROM user_sessions WHERE user_id = ?', [id])
    await query('DELETE FROM users WHERE id = ?', [id])

    return NextResponse.json({
      success: true,
      message: 'Cliente eliminado exitosamente'
    })

  } catch (error) {
    console.error('Error eliminando cliente:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 