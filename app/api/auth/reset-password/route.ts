import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { query } from '@/lib/database'
import { getUserByEmail } from '@/lib/db-utils'

export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url)
		const token = searchParams.get('token')

		if (!token) {
			return NextResponse.json(
				{ error: 'Token es requerido' },
				{ status: 400 }
			)
		}

		// Verificar token en base de datos
		const tokenData = await query(
			'SELECT * FROM password_reset_tokens WHERE token = ? AND used = FALSE AND expires_at > NOW()',
			[token]
		)

		if (!tokenData || tokenData.length === 0) {
			return NextResponse.json(
				{ error: 'Token inválido o expirado' },
				{ status: 400 }
			)
		}

		return NextResponse.json({
			success: true,
			email: tokenData[0].email
		})

	} catch (error: any) {
		console.error('Error verificando token:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}

export async function POST(request: NextRequest) {
	try {
		const { token, password } = await request.json()

		// Validaciones básicas
		if (!token || !password) {
			return NextResponse.json(
				{ error: 'Token y contraseña son requeridos' },
				{ status: 400 }
			)
		}

		if (password.length < 6) {
			return NextResponse.json(
				{ error: 'La contraseña debe tener al menos 6 caracteres' },
				{ status: 400 }
			)
		}

		// Verificar token en base de datos
		const tokenData = await query(
			'SELECT * FROM password_reset_tokens WHERE token = ? AND used = FALSE AND expires_at > NOW()',
			[token]
		)

		if (!tokenData || tokenData.length === 0) {
			return NextResponse.json(
				{ error: 'Token inválido o expirado' },
				{ status: 400 }
			)
		}

		const resetToken = tokenData[0]

		// Verificar que el usuario existe
		const user = await getUserByEmail(resetToken.email)
		if (!user) {
			return NextResponse.json(
				{ error: 'Usuario no encontrado' },
				{ status: 404 }
			)
		}

		// Encriptar nueva contraseña
		const hashedPassword = await bcrypt.hash(password, 12)

		// Actualizar contraseña del usuario
		await query(
			'UPDATE users SET password = ?, updated_at = NOW() WHERE email = ?',
			[hashedPassword, resetToken.email]
		)

		// Marcar token como usado
		await query(
			'UPDATE password_reset_tokens SET used = TRUE WHERE token = ?',
			[token]
		)

		return NextResponse.json({
			success: true,
			message: 'Contraseña actualizada exitosamente'
		})

	} catch (error: any) {
		console.error('Error en reset-password:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}

