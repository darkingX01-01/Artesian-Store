import * as dotenv from 'dotenv'
import { query, testConnection } from '@/lib/database'
import * as fs from 'fs'
import * as path from 'path'

// Cargar variables de entorno desde .env.local
dotenv.config({ path: '.env.local' })

async function setupDatabase() {
  try {
    console.log('🔧 Configurando base de datos...')
    
    // Debug: Verificar variables de entorno
    console.log('📋 Variables de entorno:')
    console.log('DB_HOST:', process.env.DB_HOST)
    console.log('DB_USER:', process.env.DB_USER)
    console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***configurada***' : 'NO configurada')
    console.log('DB_NAME:', process.env.DB_NAME)
    console.log('DB_PORT:', process.env.DB_PORT)
    console.log('')
    
    // Probar conexión
    const isConnected = await testConnection()
    if (!isConnected) {
      console.error('❌ No se pudo conectar a la base de datos')
      return
    }
    
    console.log('✅ Conexión exitosa')
    
    // Leer y ejecutar el esquema de la base de datos
    const schemaPath = path.join(process.cwd(), 'database_schema.sql')
    const schema = fs.readFileSync(schemaPath, 'utf8')
    
    console.log('📋 Ejecutando esquema de base de datos...')
    
    // Dividir el esquema en comandos individuales
    const commands = schema
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'))
    
    for (const command of commands) {
      if (command.trim()) {
        try {
          await query(command)
        } catch (error) {
          // Ignorar errores de comandos que ya existen
          if (!error.message.includes('already exists')) {
            console.error('Error ejecutando comando:', error.message)
          }
        }
      }
    }
    
    console.log('✅ Esquema de base de datos ejecutado')
    
    // Leer y ejecutar datos de ejemplo
    const sampleDataPath = path.join(process.cwd(), 'sample_data.sql')
    const sampleData = fs.readFileSync(sampleDataPath, 'utf8')
    
    console.log('📊 Insertando datos de ejemplo...')
    
    // Dividir los datos en comandos individuales
    const dataCommands = sampleData
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'))
    
    for (const command of dataCommands) {
      if (command.trim()) {
        try {
          await query(command)
        } catch (error) {
          // Ignorar errores de datos duplicados
          if (!error.message.includes('Duplicate entry')) {
            console.error('Error ejecutando comando de datos:', error.message)
          }
        }
      }
    }
    
    console.log('✅ Datos de ejemplo insertados')
    
    // Verificar que todo se insertó correctamente
    const productCount = await query('SELECT COUNT(*) as count FROM products') as any[]
    const categoryCount = await query('SELECT COUNT(*) as count FROM categories') as any[]
    const userCount = await query('SELECT COUNT(*) as count FROM users') as any[]
    
    console.log('\n📊 Resumen de la configuración:')
    console.log(`   - Productos: ${productCount[0].count}`)
    console.log(`   - Categorías: ${categoryCount[0].count}`)
    console.log(`   - Usuarios: ${userCount[0].count}`)
    
    console.log('\n🎉 ¡Base de datos configurada exitosamente!')
    console.log('   Puedes iniciar el servidor con: npm run dev')
    
  } catch (error) {
    console.error('❌ Error configurando la base de datos:', error)
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  setupDatabase()
}

export default setupDatabase



