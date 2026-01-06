-- ================================================================
-- SCRIPT CONSOLIDADO PARA SUPABASE
-- Ejecutar en: Supabase Dashboard → SQL Editor
-- ================================================================

-- =============================================
-- PASO 1: EXTENSIONES
-- =============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- PASO 2: TIPOS ENUM (si no existen)
-- =============================================
DO $$ BEGIN
  CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended', 'pending');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE subscription_status AS ENUM ('active', 'past_due', 'canceled', 'trialing', 'incomplete');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE subscription_plan AS ENUM ('basic', 'grow', 'pro', 'enterprise');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- =============================================
-- PASO 3: TABLA TENANTS
-- =============================================
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  domains JSONB DEFAULT '[]'::jsonb,
  branding JSONB DEFAULT '{}'::jsonb,
  settings JSONB DEFAULT '{
    "plan": "basic",
    "features": {},
    "limits": {"seats": 10, "properties": 50},
    "locale": "es",
    "currency": "EUR",
    "timezone": "Europe/Madrid"
  }'::jsonb,
  billing_info JSONB DEFAULT '{}'::jsonb,
  ai_settings JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  deleted_at TIMESTAMPTZ
);

-- Añadir columnas si no existen (para tenants existentes)
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS billing_info JSONB DEFAULT '{}'::jsonb;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS ai_settings JSONB DEFAULT '{}'::jsonb;

-- =============================================
-- PASO 4: TABLA USERS
-- =============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  status user_status DEFAULT 'active',
  preferences JSONB DEFAULT '{}'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- =============================================
-- PASO 5: TABLA ROLES
-- =============================================
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  display_name TEXT,
  description TEXT,
  permissions JSONB DEFAULT '[]'::jsonb,
  is_system BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- PASO 6: TABLA PROPERTIES
-- =============================================
CREATE TABLE IF NOT EXISTS properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  property_type TEXT DEFAULT 'apartment',
  status TEXT DEFAULT 'available',
  price DECIMAL(12,2) DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  address JSONB DEFAULT '{}'::jsonb,
  features JSONB DEFAULT '[]'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- PASO 7: TABLA LEADS
-- =============================================
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  source TEXT DEFAULT 'website',
  status TEXT DEFAULT 'new',
  score INTEGER DEFAULT 0,
  notes TEXT,
  assigned_to UUID,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- PASO 8: TABLA DEALS
-- =============================================
CREATE TABLE IF NOT EXISTS deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  lead_id UUID REFERENCES leads(id),
  property_id UUID REFERENCES properties(id),
  stage TEXT DEFAULT 'initial',
  value DECIMAL(12,2) DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  probability INTEGER DEFAULT 50,
  expected_close_date DATE,
  notes TEXT,
  assigned_to UUID,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- PASO 9: TABLA INVOICES
-- =============================================
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL,
  series TEXT DEFAULT 'FAC',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  status TEXT DEFAULT 'draft',
  client_id UUID,
  client_name TEXT NOT NULL,
  client_cif TEXT NOT NULL,
  client_address TEXT,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  iva_rate DECIMAL(5,2) DEFAULT 21,
  iva_amount DECIMAL(12,2) DEFAULT 0,
  irpf_rate DECIMAL(5,2) DEFAULT 0,
  irpf_amount DECIMAL(12,2) DEFAULT 0,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  items JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  verifactu_id TEXT,
  verifactu_status TEXT,
  pdf_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID
);

-- =============================================
-- PASO 10: TABLA TENANT_INTEGRATIONS
-- =============================================
CREATE TABLE IF NOT EXISTS tenant_integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  integration_id TEXT NOT NULL,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  is_connected BOOLEAN DEFAULT false,
  credentials JSONB DEFAULT '{}'::jsonb,
  settings JSONB DEFAULT '{}'::jsonb,
  last_sync_at TIMESTAMPTZ,
  sync_status TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- PASO 11: TABLA CREDENTIALS_VAULT
-- =============================================
CREATE TABLE IF NOT EXISTS credentials_vault (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  credential_type TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  encrypted_key TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  CONSTRAINT unique_credential_per_tenant UNIQUE (tenant_id, credential_type, provider_id)
);

-- =============================================
-- PASO 12: ÍNDICES
-- =============================================
CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);
CREATE INDEX IF NOT EXISTS idx_properties_tenant ON properties(tenant_id);
CREATE INDEX IF NOT EXISTS idx_leads_tenant ON leads(tenant_id);
CREATE INDEX IF NOT EXISTS idx_deals_tenant ON deals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_invoices_tenant ON invoices(tenant_id);
CREATE INDEX IF NOT EXISTS idx_integrations_tenant ON tenant_integrations(tenant_id);

-- =============================================
-- PASO 13: RLS POLICIES
-- =============================================
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE credentials_vault ENABLE ROW LEVEL SECURITY;

-- Policy simple para desarrollo (permite todo)
-- En producción, usar policies más restrictivas

DROP POLICY IF EXISTS "Allow all for tenants" ON tenants;
CREATE POLICY "Allow all for tenants" ON tenants FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all for users" ON users;
CREATE POLICY "Allow all for users" ON users FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all for properties" ON properties;
CREATE POLICY "Allow all for properties" ON properties FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all for leads" ON leads;
CREATE POLICY "Allow all for leads" ON leads FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all for deals" ON deals;
CREATE POLICY "Allow all for deals" ON deals FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all for invoices" ON invoices;
CREATE POLICY "Allow all for invoices" ON invoices FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all for integrations" ON tenant_integrations;
CREATE POLICY "Allow all for integrations" ON tenant_integrations FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all for credentials" ON credentials_vault;
CREATE POLICY "Allow all for credentials" ON credentials_vault FOR ALL USING (true);

-- =============================================
-- PASO 14: DATOS DE DEMO
-- =============================================
INSERT INTO tenants (id, name, slug, branding, settings, billing_info)
VALUES (
  'demo-1767639152337',
  'Demo CRM',
  'demo',
  '{"logo": "", "primaryColor": "#8b5cf6", "favicon": ""}'::jsonb,
  '{"plan": "pro", "locale": "es", "currency": "EUR", "timezone": "Europe/Madrid", "industry": "real_estate"}'::jsonb,
  '{"cif_nif": "", "razon_social": "", "pais": "España", "regimen_iva": "general"}'::jsonb
)
ON CONFLICT (slug) DO UPDATE SET
  updated_at = now();

-- =============================================
-- ¡LISTO! Script ejecutado correctamente
-- =============================================
SELECT 'Script ejecutado correctamente. Tablas creadas/actualizadas.' as resultado;
