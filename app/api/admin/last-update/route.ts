import { NextResponse } from 'next/server'
import { query } from '@/lib/database'

export async function GET() {
  try {
    // Obtener la fecha de la última actualización de productos
    const lastUpdate = await query(`
      SELECT MAX(GREATEST(
        COALESCE(updated_at, created_at),
        COALESCE(created_at, '1970-01-01')
      )) as last_update
      FROM products
      WHERE status = 'active'
    `) as any[]

    let timestamp = Date.now()
    
    if (lastUpdate && lastUpdate.length > 0 && lastUpdate[0]?.last_update) {
      const dbTimestamp = new Date(lastUpdate[0].last_update).getTime()
      if (!isNaN(dbTimestamp)) {
        timestamp = dbTimestamp
      }
    }

    return NextResponse.json({
      success: true,
      lastUpdate: timestamp,
      message: 'OK'
    })

  } catch (error) {
    console.error('Error obteniendo última actualización:', error)
    
    // Retornar timestamp actual en caso de error para no romper el sistema
    return NextResponse.json({
      success: false,
      lastUpdate: Date.now(),
      error: 'Error interno del servidor'
    }, { status: 200 }) // Status 200 para evitar errores en el cliente
  }
}
