import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// PUT - Cambiar estado activo/inactivo del cliente
export async function PUT(request: NextRequest) {
	try {
		const { id, status } = await request.json()

		if (!id || !status) {
			return NextResponse.json(
				{ error: 'ID y estado son requeridos' },
				{ status: 400 }
			)
		}

		// Validar que el estado sea válido
		if (!['active', 'inactive'].includes(status)) {
			return NextResponse.json(
				{ error: 'Estado inválido. Debe ser "active" o "inactive"' },
				{ status: 400 }
			)
		}

		// Actualizar solo el estado del cliente
		await query(`
			UPDATE users SET 
				status = ?, 
				updated_at = NOW()
			WHERE id = ?
		`, [status, id])

		return NextResponse.json({
			success: true,
			message: `Cliente ${status === 'active' ? 'activado' : 'desactivado'} exitosamente`
		})

	} catch (error) {
		console.error('Error cambiando estado del cliente:', error)
		return NextResponse.json(
			{ error: 'Error interno del servidor' },
			{ status: 500 }
		)
	}
}

