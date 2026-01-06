-- Migration: add_billing_and_ai_settings
-- Created at: 1762298600
-- Description: Añade campos de facturación (ley española) y configuración de IA

-- ==============================================
-- AÑADIR CAMPOS A TENANTS PARA FACTURACIÓN
-- ==============================================

-- Añadir campo billing_info a tenants
ALTER TABLE tenants 
ADD COLUMN IF NOT EXISTS billing_info JSONB DEFAULT '{
  "cif_nif": "",
  "razon_social": "",
  "domicilio_fiscal": "",
  "codigo_postal": "",
  "ciudad": "",
  "provincia": "",
  "pais": "España",
  "iban": "",
  "swift_bic": "",
  "regimen_iva": "general",
  "actividad_economica": "",
  "epigrafe_iae": "",
  "verifactu_enabled": false,
  "verifactu_certificate": ""
}'::jsonb;

-- Añadir campo ai_settings a tenants
ALTER TABLE tenants 
ADD COLUMN IF NOT EXISTS ai_settings JSONB DEFAULT '{
  "provider": "openrouter",
  "api_key_encrypted": "",
  "default_model": "openai/gpt-4o",
  "enabled": false
}'::jsonb;

-- ==============================================
-- TABLA DE FACTURAS (INVOICES)
-- ==============================================

CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Identificación
  invoice_number TEXT NOT NULL,
  series TEXT DEFAULT 'FAC',
  
  -- Fechas
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  
  -- Estado
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'sent', 'paid', 'overdue', 'cancelled')),
  
  -- Cliente
  client_id UUID,
  client_name TEXT NOT NULL,
  client_cif TEXT NOT NULL,
  client_address TEXT,
  client_city TEXT,
  client_postal_code TEXT,
  client_country TEXT DEFAULT 'España',
  
  -- Importes
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  iva_rate DECIMAL(5,2) DEFAULT 21,
  iva_amount DECIMAL(12,2) DEFAULT 0,
  irpf_rate DECIMAL(5,2) DEFAULT 0,
  irpf_amount DECIMAL(12,2) DEFAULT 0,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  
  -- Líneas de factura (JSONB para flexibilidad)
  items JSONB DEFAULT '[]'::jsonb,
  
  -- Notas y condiciones
  notes TEXT,
  payment_terms TEXT,
  
  -- Verifactu (facturación electrónica España)
  verifactu_id TEXT,
  verifactu_status TEXT CHECK (verifactu_status IN ('pending', 'sent', 'accepted', 'rejected')),
  verifactu_sent_at TIMESTAMPTZ,
  verifactu_response JSONB,
  
  -- PDF y archivos
  pdf_url TEXT,
  
  -- Metadatos
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  
  -- Índice único por tenant y número
  CONSTRAINT unique_invoice_number_per_tenant UNIQUE (tenant_id, series, invoice_number)
);

-- Índices para facturas
CREATE INDEX IF NOT EXISTS idx_invoices_tenant ON invoices(tenant_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(date DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_client ON invoices(client_id);
CREATE INDEX IF NOT EXISTS idx_invoices_verifactu ON invoices(verifactu_status) WHERE verifactu_status IS NOT NULL;

-- ==============================================
-- RLS POLICIES PARA INVOICES
-- ==============================================

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Policy: Los usuarios solo ven facturas de su tenant
CREATE POLICY "Tenant isolation for invoices" ON invoices
  FOR ALL
  USING (
    tenant_id IN (
      SELECT tenant_id FROM users WHERE id = auth.uid()
    )
  );

-- ==============================================
-- TABLA CREDENTIALS_VAULT (para API keys encriptadas)
-- ==============================================

CREATE TABLE IF NOT EXISTS credentials_vault (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Tipo de credencial
  credential_type TEXT NOT NULL, -- 'ai_provider', 'smtp', 'integration', etc.
  provider_id TEXT NOT NULL, -- 'openrouter', 'openai', 'stripe', etc.
  
  -- Credenciales encriptadas (usar pgcrypto)
  encrypted_key TEXT NOT NULL,
  
  -- Metadatos (no sensibles)
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Estado
  is_active BOOLEAN DEFAULT true,
  last_used_at TIMESTAMPTZ,
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  
  CONSTRAINT unique_credential_per_tenant UNIQUE (tenant_id, credential_type, provider_id)
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_credentials_tenant ON credentials_vault(tenant_id);
CREATE INDEX IF NOT EXISTS idx_credentials_type ON credentials_vault(credential_type, provider_id);

-- RLS
ALTER TABLE credentials_vault ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation for credentials" ON credentials_vault
  FOR ALL
  USING (
    tenant_id IN (
      SELECT tenant_id FROM users WHERE id = auth.uid()
    )
  );

-- ==============================================
-- FUNCIONES HELPER
-- ==============================================

-- Función para generar número de factura
CREATE OR REPLACE FUNCTION generate_invoice_number(p_tenant_id UUID, p_series TEXT DEFAULT 'FAC')
RETURNS TEXT AS $$
DECLARE
  v_year TEXT;
  v_count INT;
  v_number TEXT;
BEGIN
  v_year := to_char(CURRENT_DATE, 'YYYY');
  
  SELECT COUNT(*) + 1 INTO v_count
  FROM invoices
  WHERE tenant_id = p_tenant_id
    AND series = p_series
    AND date_part('year', date) = date_part('year', CURRENT_DATE);
  
  v_number := p_series || '-' || v_year || '-' || LPAD(v_count::TEXT, 4, '0');
  
  RETURN v_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER credentials_vault_updated_at
  BEFORE UPDATE ON credentials_vault
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
