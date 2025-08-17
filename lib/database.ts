import mysql from 'mysql2/promise'

let pool: mysql.Pool | null = null

// Función para obtener la configuración de la base de datos
function getDbConfig() {
  return {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'artisan_store',
    port: parseInt(process.env.DB_PORT || '3306'),
    waitForConnections: true,
    connectionLimit: 50, // Aumentar límite de conexiones
    queueLimit: 0,
    acquireTimeout: 60000, // Tiempo de espera para obtener conexión
    timeout: 60000, // Tiempo de espera para queries
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    idleTimeout: 30000, // Cerrar conexiones inactivas después de 30 segundos
    maxIdle: 10 // Máximo de conexiones inactivas
  }
}

// Función para obtener o crear el pool de conexiones
function getPool() {
  if (!pool) {
    const dbConfig = getDbConfig()
    pool = mysql.createPool(dbConfig)
  }
  return pool
}

// Función para probar la conexión
export async function testConnection() {
  try {
    const currentPool = getPool()
    const connection = await currentPool.getConnection()
    console.log('✅ Conexión a MySQL exitosa')
    connection.release()
    return true
  } catch (error) {
    console.error('❌ Error conectando a MySQL:', error)
    return false
  }
}

// Función para ejecutar consultas
export async function query(sql: string, params?: any[]) {
  try {
    const currentPool = getPool()
    const [rows] = await currentPool.execute(sql, params)
    return rows
  } catch (error) {
    console.error('Error ejecutando query:', error)
    throw error
  }
}

// Función para obtener una conexión
export async function getConnection() {
  const currentPool = getPool()
  return await currentPool.getConnection()
}

// Función para cerrar el pool
export async function closePool() {
  if (pool) {
    await pool.end()
    pool = null
  }
}

export default getPool