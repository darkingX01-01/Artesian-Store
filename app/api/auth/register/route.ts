import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { createUser, getUserByEmail } from '@/lib/db-utils'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { firstName, lastName, email, password, cedula, phone, address, city } = body

    // Validaciones básicas
    if (!firstName || !lastName || !email || !password || !cedula || !phone) {
      return NextResponse.json(
        { error: 'Todos los campos son requeridos' },
        { status: 400 }
      )
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Formato de email inválido' },
        { status: 400 }
      )
    }

    // Validar longitud de cédula y teléfono
    if (cedula.length !== 10 || phone.length !== 10) {
      return NextResponse.json(
        { error: 'La cédula y teléfono deben tener 10 dígitos' },
        { status: 400 }
      )
    }

    // Verificar si el usuario ya existe
    const existingUser = await getUserByEmail(email)
    if (existingUser) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 409 }
      )
    }

    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 12)

    // Crear usuario
    const userData = {
      first_name: firstName,
      last_name: lastName,
      email,
      password: hashedPassword,
      cedula,
      phone,
      address: address || null,
      city: city || null,
      status: 'active' as const
    }

    const newUser = await createUser(userData)

    return NextResponse.json(
      { 
        message: 'Usuario registrado exitosamente',
        user: {
          id: newUser.id,
          firstName: newUser.first_name,
          lastName: newUser.last_name,
          email: newUser.email,
          cedula: newUser.cedula,
          phone: newUser.phone
        }
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Error en registro:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 