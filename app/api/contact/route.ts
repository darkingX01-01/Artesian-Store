import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
	try {
		let body
		try {
			body = await request.json()
		} catch (jsonError) {
			console.error('Error parsing JSON:', jsonError)
			return NextResponse.json(
				{ error: 'Formato de datos inválido' },
				{ status: 400 }
			)
		}
		
		const { name, email, subject, message } = body

		// Validaciones
		if (!name || !email || !subject || !message) {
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

		// Log del mensaje recibido
		console.log('📧 Mensaje de contacto recibido:')
		console.log('🔍 Detalles:')
		console.log('  • Nombre:', name)
		console.log('  • Email:', email)
		console.log('  • Asunto:', subject)
		console.log('  • Mensaje:', message)
		console.log('  • Fecha:', new Date().toLocaleString())
		console.log('─'.repeat(50))

		// Por ahora, solo registramos el mensaje y confirmamos que se recibió
		// El envío de emails se puede configurar más adelante
		
		return NextResponse.json({
			success: true,
			message: 'Mensaje enviado correctamente. Te responderemos pronto.'
		})

	} catch (error: any) {
		console.error('Error en contact API:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor al procesar tu mensaje.' },
			{ status: 500 }
		)
	}
}
