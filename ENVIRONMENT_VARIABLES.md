# 🚀 Guía Completa de Configuración - CRM SaaS MoOn

## 🔧 VARIABLES DE ENTORNO - SUPABASE

### Settings → API
```bash
# URL del Proyecto
NEXT_PUBLIC_SUPABASE_URL=https://pilctekukrluxbtndnwf.supabase.co

# Clave Pública Anónima
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpbGN0ZWt1a3JsdXhidG5kbndmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyODQzMzQsImV4cCI6MjA3Nzg2MDMzNH0.Grn3L9cfZuwPFfsSl_eODAXt9_7jBpD3zq5ZSezEXV8
```

### Settings → Edge Functions
```bash
# Token de Acceso (Service Role Key)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpbGN0ZWt1a3JsdXhidG5kbndmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MjI4NDMzNCwiZXhwIjoyMDc3ODYwMzM0fQ.Xxxx... [Obtener desde Settings → API]
```

### Settings → Database
```bash
# Conexión directa (si es necesaria)
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.pilctekukrluxbtndnwf.supabase.co:5432/postgres
```

## ⚡ VARIABLES DE ENTORNO - COOLIFY

### Project Settings → Environment Variables
```bash
# Variables Frontend
VITE_SUPABASE_URL=https://pilctekukrluxbtndnwf.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpbGN0ZWt1a3JsdXhidG5kbndmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyODQzMzQsImV4cCI6MjA3Nzg2MDMzNH0.Grn3L9cfZuwPFfsSl_eODAXt9_7jBpD3zq5ZSezEXV8

# Variables Backend (Edge Functions)
SUPABASE_URL=https://pilctekukrluxbtndnwf.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpbGN0ZWt1a3JsdXhidG5kbndmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyODQzMzQsImV4cCI6MjA3Nzg2MDMzNH0.Grn3L9cfZuwPFfsSl_eODAXt9_7jBpD3zq5ZSezEXV8
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpbGN0ZWt1a3JsdXhidG5kbndmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MjI4NDMzNCwiZXhwIjoyMDc3ODYwMzM0fQ.Xxxx...

# Variables de Aplicación
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://tu-dominio.com
NEXT_PUBLIC_SUPABASE_PROJECT_ID=pilctekukrluxbtndnwf
```

## 🌐 CONFIGURACIÓN DOMINIO PERSONALIZADO

### En Coolify:
1. Ve a tu proyecto → Settings → Domains
2. Agrega tu dominio personalizado: `crm.moon-coliving.com`
3. Configura SSL automático (Let's Encrypt)

### En tu proveedor DNS:
```bash
# Registro A
crm.moon-coliving.com → IP_DE_COOLIFY

# Registro CNAME (opcional)
www.crm.moon-coliving.com → crm.moon-coliving.com
```

## 📋 CHECKLIST DE DESPLIEGUE

### ✅ Pre-requisitos
- [ ] Repositorio GitHub creado y código subido
- [ ] Cuenta Coolify configurada
- [ ] Dominio propio (opcional)

### ✅ Supabase Setup
- [ ] Proyecto creado y configurado
- [ ] Migraciones ejecutadas
- [ ] Variables de entorno configuradas
- [ ] Edge Functions desplegadas (cuando implementes Stripe)

### ✅ Coolify Setup
- [ ] Proyecto importado desde GitHub
- [ ] Variables de entorno configuradas
- [ ] Build exitoso
- [ ] Deployment exitoso
- [ ] Dominio personalizado configurado

### ✅ Testing
- [ ] Aplicación carga correctamente
- [ ] Autenticación funciona
- [ ] Todos los módulos operativos
- [ ] Base de datos conectada

## 🔍 TROUBLESHOOTING

### Error: "Invalid API Key"
- Verificar que las variables de entorno estén correctamente configuradas
- Asegurar que no hay espacios extra en las claves

### Error: "Connection refused"
- Verificar URL de Supabase
- Confirmar que el proyecto está activo

### Error: "Build failed"
- Verificar que todas las dependencias están en package.json
- Confirmar configuración de Node.js en Coolify

### Error: "Database connection failed"
- Verificar DATABASE_URL
- Confirmar que las migraciones se ejecutaron correctamente

## 📞 SOPORTE

Si encuentras algún problema:
1. Revisa los logs en Coolify
2. Verifica las variables de entorno
3. Consulta la documentación técnica incluida