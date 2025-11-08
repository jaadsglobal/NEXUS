# Dockerfile simplificado para Moon CRM
FROM node:22-alpine

# Configurar directorio de trabajo
WORKDIR /app

# Instalar pnpm globalmente
RUN npm install -g pnpm

# Copiar package.json del proyecto
COPY moon-crm/package.json moon-crm/pnpm-lock.yaml* ./moon-crm/

# Ir al directorio del proyecto e instalar dependencias
WORKDIR /app/moon-crm
RUN pnpm install --prefer-offline

# Copiar todo el código fuente al directorio del proyecto
WORKDIR /app
COPY . ./moon-crm/

# Ir al directorio del proyecto y hacer build
WORKDIR /app/moon-crm
RUN pnpm run build

# Exponer puerto
EXPOSE 4173

# Comando para ejecutar la aplicación
CMD ["npm", "run", "preview"]