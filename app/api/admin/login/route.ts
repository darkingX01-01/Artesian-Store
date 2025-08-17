import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    // Validar que el contenido sea JSON válido
    let body;
    try {
      body = await request.json()
    } catch (jsonError) {
      console.error('Error parsing JSON:', jsonError)
      return NextResponse.json(
        { error: 'Formato de datos inválido' },
        { status: 400 }
      )
    }
    
    const { email, password } = body

    // Validaciones básicas
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email y contraseña son requeridos' },
        { status: 400 }
      )
    }

    // Buscar admin por email
    const adminsResult = await query(
      'SELECT * FROM admins WHERE email = ? AND status = "active"',
      [email]
    )
    
    // Convertir a array si es necesario
    const admins = Array.isArray(adminsResult) ? adminsResult : [adminsResult]

    if (!admins || admins.length === 0 || !admins[0]) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    const admin = admins[0]

    // Verificar contraseña (convertir $2y$ a $2b$ para compatibilidad)
    const passwordHash = admin.password.replace(/^\$2y\$/, '$2b$')
    const isValidPassword = await bcrypt.compare(password, passwordHash)
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    // Generar JWT
    const token = jwt.sign(
      { 
        id: admin.id, 
        email: admin.email, 
        role: 'admin',
        name: `${admin.first_name} ${admin.last_name}`
      },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )

    // Actualizar último login (comentado hasta agregar la columna last_login)
    // await query(
    //   'UPDATE admins SET last_login = NOW() WHERE id = ?',
    //   [admin.id]
    // )

    // Retornar datos del admin (sin contraseña) y token
    const { password: _, ...adminData } = admin

    return NextResponse.json({
      success: true,
      admin: adminData,
      token
    })

  } catch (error) {
    console.error('Error en login de admin:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 