// Configuración de la aplicación
export const config = {
  // Base de datos
  database: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'artisan_store',
    port: parseInt(process.env.DB_PORT || '3306'),
  },
  
  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'tu_secreto_jwt_super_seguro_aqui',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  
  // NextAuth
  nextAuth: {
    secret: process.env.NEXTAUTH_SECRET || 'tu_secreto_nextauth_super_seguro_aqui',
    url: process.env.NEXTAUTH_URL || 'http://localhost:3000',
  },
  
  // Aplicación
  app: {
    name: 'Artesanía Store',
    description: 'Tienda de artesanías ecuatorianas',
    url: process.env.NEXTAUTH_URL || 'http://localhost:3000',
  }
} 