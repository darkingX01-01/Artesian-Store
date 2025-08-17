import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// GET - Obtener configuraciones
export async function GET(request: NextRequest) {
  try {
    // Obtener configuraciones del sistema desde system_settings
    const systemSettings = await query(`
      SELECT setting_key, setting_value FROM system_settings
    `)

    // Convertir a objeto
    const systemConfig = systemSettings.reduce((acc: any, setting: any) => {
      acc[setting.setting_key] = setting.setting_value
      return acc
    }, {})

    // Configuraciones SMTP - preferir base de datos, luego variables de entorno
    const smtpConfig = {
      host: systemConfig.smtp_host || process.env.SMTP_HOST || '',
      port: systemConfig.smtp_port || process.env.SMTP_PORT || '587',
      username: systemConfig.smtp_username || process.env.SMTP_USERNAME || '',
      password: systemConfig.smtp_password || process.env.SMTP_PASSWORD || '',
      encryption: systemConfig.smtp_encryption || process.env.SMTP_ENCRYPTION || 'tls'
    }

    return NextResponse.json({
      success: true,
      general: {
        siteName: systemConfig.site_name || 'Artesanía Store',
        siteUrl: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        currency: systemConfig.currency || 'USD',
        timezone: 'America/Guayaquil',
        language: 'es'
      },
      smtp: smtpConfig
    })

  } catch (error) {
    console.error('Error obteniendo configuraciones:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// PUT - Actualizar configuraciones
export async function PUT(request: NextRequest) {
  try {
    const { type, settings } = await request.json()

    if (type === 'general') {
      // Actualizar configuraciones generales del sistema
      const updates = [
        { key: 'site_name', value: settings.siteName },
        { key: 'site_url', value: settings.siteUrl },
        { key: 'site_description', value: settings.description },
        { key: 'currency', value: settings.currency }
      ]

      for (const update of updates) {
        await query(`
          INSERT INTO system_settings (setting_key, setting_value, description) 
          VALUES (?, ?, ?) 
          ON DUPLICATE KEY UPDATE 
            setting_value = VALUES(setting_value),
            updated_at = NOW()
        `, [update.key, update.value, `Configuración de ${update.key}`])
      }
    } else if (type === 'smtp') {
      // Actualizar configuraciones SMTP en system_settings
      const smtpUpdates = [
        { key: 'smtp_host', value: settings.host },
        { key: 'smtp_port', value: settings.port },
        { key: 'smtp_username', value: settings.username },
        { key: 'smtp_password', value: settings.password },
        { key: 'smtp_encryption', value: settings.encryption }
      ]

      for (const update of smtpUpdates) {
        await query(`
          INSERT INTO system_settings (setting_key, setting_value, description) 
          VALUES (?, ?, ?) 
          ON DUPLICATE KEY UPDATE 
            setting_value = VALUES(setting_value),
            updated_at = NOW()
        `, [update.key, update.value, `Configuración SMTP ${update.key}`])
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Configuraciones actualizadas exitosamente'
    })

  } catch (error) {
    console.error('Error actualizando configuraciones:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 