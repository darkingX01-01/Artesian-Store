# 🗄️ Configuración de Base de Datos - Artesanía Store

## 📋 Pasos para Configurar la Base de Datos

### 1. ✅ Base de Datos Creada
Ya tienes la base de datos creada en MySQL Workbench con:
- ✅ Estructura completa de tablas
- ✅ Datos de ejemplo insertados
- ✅ Procedimientos almacenados
- ✅ Vistas optimizadas
- ✅ Triggers automáticos

### 2. 🔧 Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto con el siguiente contenido:

```env
# Configuración de la Base de Datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña_de_mysql
DB_NAME=artisan_store
DB_PORT=3306

# Configuración de JWT
JWT_SECRET=tu_secreto_jwt_super_seguro_aqui_cambialo
JWT_EXPIRES_IN=7d

# Configuración del servidor
NEXTAUTH_SECRET=tu_secreto_nextauth_super_seguro_aqui_cambialo
NEXTAUTH_URL=http://localhost:3000
```

**⚠️ IMPORTANTE:**
- Cambia `DB_PASSWORD` por tu contraseña real de MySQL
- Cambia `JWT_SECRET` y `NEXTAUTH_SECRET` por secretos únicos y seguros
- Si tu MySQL está en un puerto diferente, ajusta `DB_PORT`

### 3. 🧪 Probar la Conexión

Ejecuta el siguiente comando para probar la conexión:

```bash
npm run test-db
```

Deberías ver algo como:
```
🔍 Probando conexión a la base de datos...
✅ Conexión exitosa!

📊 Probando consultas...
📦 Productos en la base de datos: 18
👥 Usuarios en la base de datos: 5
🏷️ Categorías en la base de datos: 6
⭐ Productos destacados: 9
📂 Categorías disponibles: 6

✅ Todas las pruebas pasaron correctamente!
🎉 La base de datos está lista para usar!
```

### 4. 🔑 Credenciales de Prueba

#### Administrador:
- **Email:** `admin@artesania.com`
- **Password:** `password`

#### Usuario de Prueba:
- **Email:** `juan.perez@email.com`
- **Password:** `password`
- **Cédula:** `1234567890`

### 5. 📁 Archivos Creados

Se han creado los siguientes archivos para la integración:

- ✅ `lib/database.ts` - Configuración de conexión MySQL
- ✅ `lib/db-utils.ts` - Funciones de utilidad para la base de datos
- ✅ `lib/config.ts` - Configuración de variables de entorno
- ✅ `scripts/test-db.ts` - Script para probar la conexión

### 6. 🚀 Próximos Pasos

Una vez que la conexión esté funcionando, puedes:

1. **Integrar la autenticación** con la base de datos
2. **Conectar los productos** desde la base de datos
3. **Implementar el carrito** con persistencia
4. **Agregar funcionalidad de pedidos**
5. **Conectar el panel de administración**

### 7. 🔧 Solución de Problemas

#### Error de Conexión:
```bash
# Verificar que MySQL esté corriendo
# En Windows:
net start mysql

# Verificar credenciales
mysql -u root -p
```

#### Error de Variables de Entorno:
- Asegúrate de que el archivo `.env.local` esté en la raíz del proyecto
- Reinicia el servidor de desarrollo después de crear el archivo

#### Error de Permisos:
```sql
-- En MySQL Workbench, ejecuta:
GRANT ALL PRIVILEGES ON artisan_store.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
```

### 8. 📊 Verificar Datos

Puedes verificar que los datos estén correctos ejecutando estas consultas en MySQL Workbench:

```sql
-- Ver productos destacados
SELECT * FROM products WHERE is_featured = TRUE;

-- Ver usuarios
SELECT * FROM users;

-- Ver categorías
SELECT * FROM categories;

-- Ver configuración del sistema
SELECT * FROM system_settings;
```

### 9. 🎯 Estado Actual

- ✅ Base de datos creada y poblada
- ✅ Configuración de conexión lista
- ✅ Funciones de utilidad creadas
- ✅ Script de prueba disponible
- ⏳ Pendiente: Integración con el frontend

---

**¡Una vez que completes estos pasos, tu aplicación estará lista para usar la base de datos real!** 🎉 