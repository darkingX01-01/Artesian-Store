import * as dotenv from 'dotenv'
import { testConnection, query } from '../lib/database'
import { getFeaturedProducts, getAllCategories } from '../lib/db-utils'

// Cargar variables de entorno desde .env.local
dotenv.config({ path: '.env.local' })

async function testDatabase() {
  console.log('🔍 Probando conexión a la base de datos...')
  
  // Verificar variables de entorno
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
    process.exit(1)
  }
  
  console.log('✅ Conexión exitosa!')
  
  // Probar consultas básicas
  try {
    console.log('\n📊 Probando consultas...')
    
    // Contar productos
    const productsCount = await query('SELECT COUNT(*) as count FROM products') as any[]
    console.log(`📦 Productos en la base de datos: ${productsCount[0].count}`)
    
    // Contar usuarios
    const usersCount = await query('SELECT COUNT(*) as count FROM users') as any[]
    console.log(`👥 Usuarios en la base de datos: ${usersCount[0].count}`)
    
    // Contar categorías
    const categoriesCount = await query('SELECT COUNT(*) as count FROM categories') as any[]
    console.log(`🏷️ Categorías en la base de datos: ${categoriesCount[0].count}`)
    
    // Obtener productos destacados
    const featuredProducts = await getFeaturedProducts()
    console.log(`⭐ Productos destacados: ${featuredProducts.length}`)
    
    // Obtener categorías
    const categories = await getAllCategories()
    console.log(`📂 Categorías disponibles: ${categories.length}`)
    
    console.log('\n✅ Todas las pruebas pasaron correctamente!')
    console.log('\n🎉 La base de datos está lista para usar!')
    
  } catch (error) {
    console.error('❌ Error durante las pruebas:', error)
    process.exit(1)
  }
}

// Ejecutar el test
testDatabase().catch(console.error) 