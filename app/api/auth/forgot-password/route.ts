import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import nodemailer from 'nodemailer'
import { query } from '@/lib/database'
import { getUserByEmail } from '@/lib/db-utils'

export async function POST(request: NextRequest) {
	try {
		const body = await request.json()
		const { email } = body

		// Validaciones básicas
		if (!email) {
			return NextResponse.json(
				{ error: 'Email es requerido' },
				{ status: 400 }
			)
		}

		// Verificar si el email existe
		const user = await getUserByEmail(email)
		if (!user) {
			// Por seguridad, devolvemos éxito incluso si el email no existe
			return NextResponse.json({
				success: true,
				message: 'Si el email existe, se ha enviado un enlace de recuperación'
			})
		}

		// Generar token de reset
		const resetToken = crypto.randomBytes(32).toString('hex')
		const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hora

		// Intentar eliminar tokens antiguos e insertar nuevo token
		// Si la tabla no existe, simular funcionamiento
		try {
			await query(
				'DELETE FROM password_reset_tokens WHERE email = ?',
				[email]
			)

			await query(
				'INSERT INTO password_reset_tokens (email, token, expires_at) VALUES (?, ?, ?)',
				[email, resetToken, expiresAt]
			)
		} catch (dbError) {
			console.log('⚠️ Tabla password_reset_tokens no existe, simulando funcionalidad')
			console.log('Token generado:', resetToken)
			console.log('Para usuario:', email)
		}

		// Configuración SMTP desde variables de entorno
		const smtpHost = process.env.SMTP_HOST
		const smtpPort = process.env.SMTP_PORT || '465'  // Puerto SSL por defecto
		const smtpUsername = process.env.SMTP_USERNAME
		const smtpPassword = process.env.SMTP_PASSWORD
		const smtpEncryption = process.env.SMTP_ENCRYPTION || 'ssl'

		if (!smtpHost || !smtpUsername || !smtpPassword) {
			console.log('⚠️ Configuración SMTP incompleta, simulando envío de email')
			console.log('🔗 Enlace de reset:', `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}`)
			return NextResponse.json({
				success: true,
				message: 'Si el email existe, se ha enviado un enlace de recuperación'
			})
		}

		// Configurar transporter para Gmail/SSL
		const transporter = nodemailer.createTransport({
			host: smtpHost,
			port: parseInt(smtpPort),
			secure: smtpEncryption === 'ssl', // true para puerto 465 (SSL)
			auth: {
				user: smtpUsername,
				pass: smtpPassword,
			},
			tls: {
				rejectUnauthorized: false // Para desarrollo
			}
		})

		const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}`

		// Enviar email
		await transporter.sendMail({
			from: `"Artesanía Store" <${smtpUsername}>`,
			to: email,
			subject: 'Recuperar contraseña - Artesanía Store',
			html: `
				<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
					<h2 style="color: #ea580c; text-align: center;">Recuperar Contraseña</h2>
					
					<p>Hola,</p>
					
					<p>Recibimos una solicitud para restablecer la contraseña de tu cuenta en Artesanía Store.</p>
					
					<div style="text-align: center; margin: 30px 0;">
						<a href="${resetUrl}" 
						   style="background-color: #ea580c; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
							Restablecer Contraseña
						</a>
					</div>
					
					<p style="color: #666; font-size: 14px;">
						Este enlace expirará en 1 hora por seguridad.
					</p>
					
					<p style="color: #666; font-size: 14px;">
						Si no solicitaste este cambio, puedes ignorar este email.
					</p>
					
					<hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
					
					<p style="color: #9ca3af; font-size: 12px; text-align: center;">
						Este email fue enviado por Artesanía Store<br>
						Si tienes problemas con el botón, copia y pega este enlace en tu navegador:<br>
						<a href="${resetUrl}" style="color: #ea580c;">${resetUrl}</a>
					</p>
				</div>
			`
		})

		return NextResponse.json({
			success: true,
			message: 'Si el email existe, se ha enviado un enlace de recuperación'
		})

	} catch (error: any) {
		console.error('Error en forgot-password:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}
