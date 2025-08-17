# Configuración de Base de Datos - Artisan Store

## Requisitos Previos

1. **MySQL/MariaDB** instalado y ejecutándose
2. **Node.js** y **npm** instalados
3. **Variables de entorno** configuradas

## Paso 1: Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto con la siguiente configuración:

```env
# Configuración de la Base de Datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña_mysql
DB_NAME=artisan_store
DB_PORT=3306

# Configuración de JWT
JWT_SECRET=tu_secreto_jwt_super_seguro_aqui
JWT_EXPIRES_IN=7d

# Configuración del servidor
NEXTAUTH_SECRET=tu_secreto_nextauth_super_seguro_aqui
NEXTAUTH_URL=http://localhost:3000
```

## Paso 2: Crear la Base de Datos

1. Abre tu cliente MySQL (phpMyAdmin, MySQL Workbench, o línea de comandos)
2. Ejecuta el siguiente comando:

```sql
CREATE DATABASE artisan_store;
```

## Paso 3: Ejecutar el Script de Configuración

Desde la terminal, en la raíz del proyecto:

```bash
npm run setup-db
```

Este comando:
- ✅ Probará la conexión a la base de datos
- ✅ Creará todas las tablas necesarias
- ✅ Insertará datos de ejemplo (productos, categorías, usuarios)
- ✅ Configurará índices y procedimientos almacenados

## Paso 4: Verificar la Configuración

Después de ejecutar el script, deberías ver algo como:

```
🔧 Configurando base de datos...
✅ Conexión exitosa
📋 Ejecutando esquema de base de datos...
✅ Esquema de base de datos ejecutado
📊 Insertando datos de ejemplo...
✅ Datos de ejemplo insertados

📊 Resumen de la configuración:
   - Productos: 18
   - Categorías: 6
   - Usuarios: 4

🎉 ¡Base de datos configurada exitosamente!
   Puedes iniciar el servidor con: npm run dev
```

## Paso 5: Iniciar el Servidor

```bash
npm run dev
```

## Estructura de la Base de Datos

### Tablas Principales

- **users**: Usuarios del sistema
- **products**: Productos artesanales
- **categories**: Categorías de productos
- **product_images**: Imágenes de productos
- **product_features**: Características de productos
- **product_reviews**: Reseñas de productos
- **cart_items**: Items del carrito de compras
- **wishlist**: Lista de favoritos
- **orders**: Pedidos
- **order_items**: Items de pedidos

### Datos de Ejemplo Incluidos

- **6 categorías**: Cerámica, Joyería, Textil, Madera, Vidrio, Cuero
- **18 productos**: Con imágenes, características y reseñas
- **4 usuarios**: Para pruebas
- **Reseñas y calificaciones**: Para mostrar funcionalidad
- **Items en carrito y favoritos**: Para demostrar funcionalidad

## Solución de Problemas

### Error de Conexión
```
❌ No se pudo conectar a la base de datos
```

**Solución:**
1. Verifica que MySQL esté ejecutándose
2. Revisa las credenciales en `.env.local`
3. Asegúrate de que el usuario tenga permisos para crear bases de datos

### Error de Permisos
```
Access denied for user 'root'@'localhost'
```

**Solución:**
1. Verifica la contraseña de MySQL
2. Asegúrate de que el usuario tenga permisos adecuados
3. Considera crear un usuario específico para la aplicación

### Error de Base de Datos No Existente
```
Unknown database 'artisan_store'
```

**Solución:**
1. Crea la base de datos manualmente:
   ```sql
   CREATE DATABASE artisan_store;
   ```
2. O modifica el script para crear la base de datos automáticamente

## Comandos Útiles

```bash
# Probar conexión a la base de datos
npm run test-db

# Configurar base de datos completa
npm run setup-db

# Iniciar servidor de desarrollo
npm run dev
```

## Notas Importantes

- Los datos de ejemplo incluyen productos artesanales ecuatorianos
- Las imágenes referenciadas deben estar en la carpeta `public/`
- El script maneja errores de duplicados automáticamente
- Se pueden ejecutar múltiples veces sin problemas

## Próximos Pasos

Después de configurar la base de datos:

1. **Revisar productos**: Navega a `/products` para ver los productos
2. **Probar funcionalidades**: Prueba el carrito, favoritos, etc.
3. **Personalizar datos**: Modifica `sample_data.sql` para agregar tus propios productos
4. **Configurar autenticación**: Implementa el sistema de login/registro

¡La aplicación está lista para usar con datos reales! 