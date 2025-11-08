# 🚨 SOLUCIÓN DEPLOY FALLIDO - COOLIFY

## ❌ PROBLEMA IDENTIFICADO

Coolify no puede detectar automáticamente el tipo de aplicación porque:
1. El código está en subdirectorio `moon-crm/`
2. Configuración incorrecta de Nixpacks
3. Proyecto usa pnpm (no npm por defecto)

## ✅ SOLUCIONES PASO A PASO

### **OPCIÓN 1: Configuración Manual en Coolify**

#### **Paso 1: Editar configuración del proyecto en Coolify**
1. Ve a tu proyecto en Coolify
2. **Settings** → **Build**
3. Cambiar **Build Command** por:
```bash
npm install -g pnpm && cd moon-crm && pnpm install --prefer-offline && pnpm run build
```

#### **Paso 2: Editar Start Command**
**Start Command** por:
```bash
cd moon-crm && npm install -g pnpm && pnpm preview --host 0.0.0.0 --port 4173
```

#### **Paso 3: Configurar Variables de Entorno**
En **Environment Variables**, agregar:
```bash
# Servidor
PORT=4173
HOST=0.0.0.0

# Node version (opcional)
NIXPACKS_NODE_VERSION=22
```

### **OPCIÓN 2: Rebuild del proyecto con configuración correcta**

#### **Paso 1: Eliminar proyecto actual en Coolify**
- Ve a **Projects** → **Delete** el proyecto actual

#### **Paso 2: Crear nuevo proyecto**
1. **New Project** → **Deploy from Git repository**
2. URL: `https://github.com/ciumbar200/saasMOON.git`
3. **Branch:** `main`
4. **Build Command:**
```bash
npm install -g pnpm && cd moon-crm && pnpm install --prefer-offline && pnpm run build
```
5. **Start Command:**
```bash
cd moon-crm && npm install -g pnpm && pnpm preview --host 0.0.0.0 --port 4173
```

### **OPCIÓN 3: Crear nixpacks.toml (Más robusto)**

#### **Paso 1: Crear archivo nixpacks.toml en el repositorio**
Agregar archivo `nixpacks.toml` en la raíz del repositorio:

```toml
[phases.setup]
nixPkgs = ['nodejs-22_x', 'pnpm']

[phases.build]
cmds = [
    'npm install -g pnpm',
    'cd moon-crm',
    'pnpm install --prefer-offline',
    'pnpm run build'
]

[phases.start]
cmd = 'cd moon-crm && npm install -g pnpm && pnpm preview --host 0.0.0.0 --port 4173'

[variables]
PORT = '4173'
HOST = '0.0.0.0'
NIXPACKS_NODE_VERSION = '22'
```

#### **Paso 2: Subir archivo al repositorio**
Ejecuta:
```bash
cd /workspace
git add nixpacks.toml
git commit -m "fix: Agregar configuración nixpacks para Coolify"
git push -u origin main
```

#### **Paso 3: Rebuild en Coolify**
1. Ve a tu proyecto en Coolify
2. Clic en **Rebuild** (ícono de refresh)
3. Esperar que detecte automáticamente la configuración

### **OPCIÓN 4: Dockerfile como fallback**

#### **Paso 1: Subir Dockerfile**
```bash
git add Dockerfile
git commit -m "fix: Agregar Dockerfile para deployment"
git push -u origin main
```

#### **Paso 2: Cambiar build strategy en Coolify**
1. **Project Settings** → **Build**
2. Cambiar **Build Method** de `Auto` a `Dockerfile`
3. **Rebuild**

---

## 🎯 RECOMENDACIÓN RÁPIDA

### **LA SOLUCIÓN MÁS SIMPLE:**

1. **En Coolify, Editar Build Settings:**
   - **Build Command:**
   ```bash
   npm install -g pnpm && cd moon-crm && pnpm install --prefer-offline && pnpm run build
   ```
   - **Start Command:**
   ```bash
   cd moon-crm && npm install -g pnpm && pnpm preview --host 0.0.0.0 --port 4173
   ```

2. **Variables de Entorno:**
   ```bash
   PORT=4173
   HOST=0.0.0.0
   NIXPACKS_NODE_VERSION=22
   ```

3. **Rebuild del proyecto**

---

## 🔧 VARIABLES DE ENTORNO IMPORTANTES

Recuerda configurar **ANTES del rebuild:**

```bash
# Variables para Coolify Environment Variables:
VITE_SUPABASE_URL=https://pilctekukrluxbtndnwf.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpbGN0ZWt1a3JsdXhidG5kbndmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyODQzMzQsImV4cCI6MjA3Nzg2MDMzNH0.Grn3L9cfZuwPFfsSl_eODAXt9_7jBpD3zq5ZSezEXV8

# Configuración servidor
PORT=4173
HOST=0.0.0.0
NIXPACKS_NODE_VERSION=22
```

---

## ✅ CHECKLIST DE DEPLOYMENT

- [ ] Build Command configurado correctamente
- [ ] Start Command configurado  
- [ ] Variables de entorno configuradas
- [ ] nixpacks.toml subido (opcional)
- [ ] Dockerfile subido (backup)
- [ ] Variables Supabase configuradas
- [ ] Rebuild ejecutado
- [ ] App accesible en URL de Coolify
- [ ] Login funcionando

---

## 🚨 TROUBLESHOOTING

### **Si sigue fallando:**

1. **Logs detallados:**
   - Ir a **Logs** en Coolify
   - Buscar errores específicos de pnpm o build

2. **Variables mal configuradas:**
   - Verificar que no hay espacios extra
   - Confirmar URLs correctas

3. **Puerto bloqueado:**
   - Cambiar PORT a 3000
   - Actualizar Start Command accordingly

### **Si build se cuelga:**
- Timeout después de 10-15 minutos
- Verificar conexión a internet en Coolify
- Reducir dependencias opcionales

### **Si app no carga:**
- Verificar Start Command
- Confirmar variables HOST y PORT
- Revisar logs de aplicación

---

## 📞 PRÓXIMOS PASOS

1. **Probar solución rápida** (Opción 1)
2. **Si no funciona**, probar con nixpacks.toml
3. **Como último recurso**, usar Dockerfile
4. **Una vez funcionando**, configurar dominio personalizado

**¡El deployment debe funcionar con cualquiera de estas soluciones!** 🎉