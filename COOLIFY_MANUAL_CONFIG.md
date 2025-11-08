# 🎯 INSTRUCCIONES PASO A PASO - COOLIFY MANUAL

## 📍 UBICACIÓN EN LA INTERFAZ DE COOLIFY

### **PASO 1: Navegar a Settings**
```
Proyectos → [Tu Proyecto] → Settings (⚙️)
```

### **PASO 2: Configurar Build**
```
Settings → Build (pestaña)
```

### **PASO 3: Campos a Modificar**

#### **1. Build Method**
- Cambiar de "Auto" a **"Manual"** o **"Custom"**

#### **2. Build Command**
```
npm install -g pnpm && cd moon-crm && pnpm install --prefer-offline && pnpm run build
```

#### **3. Start Command** 
```
cd moon-crm && npm install -g pnpm && pnpm preview --host 0.0.0.0 --port 4173
```

#### **4. Variables de Entorno**
```
PORT=4173
HOST=0.0.0.0
VITE_SUPABASE_URL=https://pilctekukrluxbtndnwf.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpbGN0ZWt1a3JsdXhidG5kbndmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyODQzMzQsImV4cCI6MjA3Nzg2MDMzNH0.Grn3L9cfZuwPFfsSl_eODAXt9_7jBpD3zq5ZSezEXV8
```

### **PASO 4: Rebuild**
```
Build → Save → Rebuild
```

---

## 🔍 DÓNDE ESTÁN UBICADOS LOS CAMPOS

### **Build Command Field:**
- Usually labeled: "Build Command", "Build Script", "Build Instructions"
- Text area or input field
- Contains the command to build your app

### **Start Command Field:**
- Usually labeled: "Start Command", "Run Command", "CMD"
- Text area or input field  
- Contains the command to start your app

### **Environment Variables Section:**
- Usually labeled: "Environment Variables", "Env Vars", "Variables"
- Where you add key-value pairs
- Each variable: KEY=VALUE format

### **Build Method Selector:**
- Usually labeled: "Build Method", "Build Type", "Strategy"
- Options: Auto, Manual, Dockerfile, etc.
- Choose "Manual" for custom commands

---

## ✅ VERIFICACIÓN ANTES DE REBUILD

### **Checklist:**
- [ ] Build Method: Manual/Custom ✅
- [ ] Build Command: ✅ Copiado exactamente
- [ ] Start Command: ✅ Copiado exactamente  
- [ ] Variables: ✅ Todas agregadas
- [ ] Settings: ✅ Guardados
- [ ] Variables Supabase: ✅ Configuradas

---

## 🚨 SI NO ENCUENTRAS LOS CAMPOS

### **Nombres alternativos comunes:**
- **Build Command** también puede ser: Build Script, Build Instructions, Build Command
- **Start Command** también puede ser: Run Command, CMD, Start Script
- **Environment Variables** también puede ser: Env, Variables, Env Vars

### **Si no hay Build Settings:**
1. Busca "Advanced Settings"
2. Busca "Container Settings" 
3. Busca "Deployment Settings"
4. Busca "Runtime Settings"

---

## 🎯 RESULTADO ESPERADO

Después del rebuild exitoso:
```
✅ Build completed successfully
✅ Container started
✅ App running on port 4173
✅ URL: https://tu-proyecto.coolify.io
```

---

## 📞 TROUBLESHOOTING

### **Si no funciona:**

1. **Verificar Build Method**: Debe estar en "Manual" o "Custom"

2. **Verificar comandos**: Copiar exactamente sin espacios extra

3. **Verificar variables**: Asegurar que las URLs de Supabase son correctas

4. **Rebuild completo**: Eliminar proyecto y crear nuevo con configuración manual

5. **Logs**: Revisar logs detallados para ver error específico