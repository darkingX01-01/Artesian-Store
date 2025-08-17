import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { query } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const { to } = await request.json()

    if (!to) {
      return NextResponse.json(
        { error: 'Email de destino es requerido' },
        { status: 400 }
      )
    }

    // Obtener configuraciones SMTP de la base de datos
    const systemSettings = await query(`
      SELECT setting_key, setting_value FROM system_settings 
      WHERE setting_key IN ('smtp_host', 'smtp_port', 'smtp_username', 'smtp_password', 'smtp_encryption')
    `)

    const smtpConfig = systemSettings.reduce((acc: any, setting: any) => {
      acc[setting.setting_key] = setting.setting_value
      return acc
    }, {})

    // Usar configuraciones de la base de datos o variables de entorno como fallback
    const smtpHost = smtpConfig.smtp_host || process.env.SMTP_HOST
    const smtpPort = smtpConfig.smtp_port || process.env.SMTP_PORT || '587'
    const smtpUsername = smtpConfig.smtp_username || process.env.SMTP_USERNAME
    const smtpPassword = smtpConfig.smtp_password || process.env.SMTP_PASSWORD
    const smtpEncryption = smtpConfig.smtp_encryption || process.env.SMTP_ENCRYPTION || 'tls'

    if (!smtpHost || !smtpUsername || !smtpPassword) {
      return NextResponse.json(
        { error: 'Configuración SMTP incompleta' },
        { status: 400 }
      )
    }

    // Configurar transporter
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(smtpPort),
      secure: smtpEncryption === 'ssl', // true para 465, false para otros puertos
      auth: {
        user: smtpUsername,
        pass: smtpPassword,
      },
    })

    // Verificar configuración
    await transporter.verify()

    // Enviar email de prueba
    const info = await transporter.sendMail({
      from: `"Artesanía Store" <${smtpUsername}>`,
      to: to,
      subject: 'Prueba de configuración SMTP - Artesanía Store',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #7c3aed;">¡Configuración SMTP exitosa!</h2>
          <p>Este es un email de prueba para verificar que la configuración SMTP está funcionando correctamente.</p>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #374151;">Detalles de la configuración:</h3>
            <ul style="margin: 0; color: #6b7280;">
              <li><strong>Servidor:</strong> ${smtpHost}</li>
              <li><strong>Puerto:</strong> ${smtpPort}</li>
              <li><strong>Cifrado:</strong> ${smtpEncryption?.toUpperCase()}</li>
              <li><strong>Usuario:</strong> ${smtpUsername}</li>
            </ul>
          </div>
          <p style="color: #10b981;">✅ Si recibes este email, la configuración está funcionando perfectamente.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
          <p style="color: #9ca3af; font-size: 14px;">
            Este email fue enviado desde el panel de administración de Artesanía Store.<br>
            Fecha: ${new Date().toLocaleString('es-ES')}
          </p>
        </div>
      `
    })

    return NextResponse.json({
      success: true,
      message: 'Email de prueba enviado exitosamente',
      messageId: info.messageId
    })

  } catch (error: any) {
    console.error('Error enviando email de prueba:', error)
    
    let errorMessage = 'Error desconocido al enviar email'
    
    if (error.code === 'EAUTH') {
      errorMessage = 'Error de autenticación: verifica el usuario y contraseña SMTP'
    } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
      errorMessage = 'Error de conexión: verifica el servidor y puerto SMTP'
    } else if (error.message) {
      errorMessage = error.message
    }

    return NextResponse.json(
      { 
        error: 'Error al enviar email de prueba',
        details: errorMessage
      },
      { status: 500 }
    )
  }
}
