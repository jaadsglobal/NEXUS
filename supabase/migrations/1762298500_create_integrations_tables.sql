-- Migration: create_integrations_tables
-- Created at: 1762298500
-- Description: Tablas para gestión de integraciones externas (Stripe, Twilio, Plaid, etc.)

-- ==============================================
-- ENUM TYPES FOR INTEGRATIONS
-- ==============================================

-- Tipo de categoría de integración
DO $$ BEGIN
  CREATE TYPE integration_category AS ENUM (
    'payments',
    'communication',
    'verification',
    'analytics',
    'utilities',
    'services',
    'insurance'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Estado de integración
DO $$ BEGIN
  CREATE TYPE integration_status AS ENUM (
    'active',
    'inactive',
    'pending',
    'error'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Estado de log de webhook
DO $$ BEGIN
  CREATE TYPE webhook_log_status AS ENUM (
    'received',
    'processed',
    'failed',
    'skipped'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ==============================================
-- TENANT INTEGRATIONS TABLE
-- ==============================================

CREATE TABLE IF NOT EXISTS tenant_integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Provider Info
  provider_id TEXT NOT NULL, -- 'stripe', 'twilio', 'plaid', etc.
  category integration_category NOT NULL,
  
  -- Status
  is_enabled BOOLEAN DEFAULT false,
  status integration_status DEFAULT 'inactive',
  
  -- Credentials (encrypted JSON)
  -- IMPORTANT: En producción, usar pgcrypto o vault para encriptar
  credentials_encrypted TEXT, -- Almacena credenciales encriptadas
  
  -- Settings (non-sensitive configuration)
  settings JSONB DEFAULT '{}'::jsonb,
  
  -- Webhook Configuration
  webhook_url TEXT,
  webhook_secret TEXT,
  
  -- Sync & Health
  last_sync_at TIMESTAMPTZ,
  last_successful_sync_at TIMESTAMPTZ,
  last_error TEXT,
  last_error_at TIMESTAMPTZ,
  error_count INTEGER DEFAULT 0,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  
  -- Constraints
  CONSTRAINT unique_tenant_provider UNIQUE (tenant_id, provider_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tenant_integrations_tenant ON tenant_integrations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_integrations_provider ON tenant_integrations(provider_id);
CREATE INDEX IF NOT EXISTS idx_tenant_integrations_category ON tenant_integrations(category);
CREATE INDEX IF NOT EXISTS idx_tenant_integrations_status ON tenant_integrations(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_tenant_integrations_enabled ON tenant_integrations(tenant_id, is_enabled) WHERE is_enabled = true;

-- ==============================================
-- INTEGRATION WEBHOOK LOGS TABLE
-- ==============================================

CREATE TABLE IF NOT EXISTS integration_webhook_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  integration_id UUID REFERENCES tenant_integrations(id) ON DELETE SET NULL,
  
  -- Event Info
  provider_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_id TEXT, -- ID del evento del proveedor (para idempotencia)
  
  -- Payload
  headers JSONB DEFAULT '{}'::jsonb,
  payload JSONB DEFAULT '{}'::jsonb,
  
  -- Processing
  status webhook_log_status DEFAULT 'received',
  processed_at TIMESTAMPTZ,
  processing_duration_ms INTEGER,
  
  -- Response
  response_status INTEGER,
  response_body TEXT,
  
  -- Errors
  error_message TEXT,
  error_stack TEXT,
  retry_count INTEGER DEFAULT 0,
  next_retry_at TIMESTAMPTZ,
  
  -- Metadata
  ip_address INET,
  user_agent TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_webhook_logs_tenant ON integration_webhook_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_provider ON integration_webhook_logs(provider_id);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_event ON integration_webhook_logs(provider_id, event_type);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_event_id ON integration_webhook_logs(event_id) WHERE event_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_webhook_logs_status ON integration_webhook_logs(status);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_created ON integration_webhook_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_retry ON integration_webhook_logs(next_retry_at) WHERE status = 'failed' AND next_retry_at IS NOT NULL;

-- Partitioning hint: Para alto volumen, particionar por fecha
-- CREATE TABLE integration_webhook_logs_y2026m01 PARTITION OF integration_webhook_logs
--   FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

-- ==============================================
-- INTEGRATION SYNC LOGS TABLE
-- ==============================================

CREATE TABLE IF NOT EXISTS integration_sync_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  integration_id UUID NOT NULL REFERENCES tenant_integrations(id) ON DELETE CASCADE,
  
  -- Sync Info
  sync_type TEXT NOT NULL, -- 'full', 'incremental', 'manual'
  direction TEXT NOT NULL DEFAULT 'inbound', -- 'inbound', 'outbound', 'bidirectional'
  
  -- Results
  status TEXT NOT NULL DEFAULT 'running', -- 'running', 'completed', 'failed', 'cancelled'
  records_processed INTEGER DEFAULT 0,
  records_created INTEGER DEFAULT 0,
  records_updated INTEGER DEFAULT 0,
  records_failed INTEGER DEFAULT 0,
  
  -- Timing
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  duration_ms INTEGER,
  
  -- Errors
  error_message TEXT,
  error_details JSONB,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sync_logs_tenant ON integration_sync_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_sync_logs_integration ON integration_sync_logs(integration_id);
CREATE INDEX IF NOT EXISTS idx_sync_logs_status ON integration_sync_logs(status);
CREATE INDEX IF NOT EXISTS idx_sync_logs_created ON integration_sync_logs(created_at DESC);

-- ==============================================
-- PROVIDER CREDENTIALS VAULT (Optional - for enhanced security)
-- ==============================================

-- Esta tabla es para almacenar credenciales de forma más segura
-- usando row-level encryption o integración con Vault
CREATE TABLE IF NOT EXISTS integration_credentials_vault (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  integration_id UUID NOT NULL REFERENCES tenant_integrations(id) ON DELETE CASCADE,
  
  -- Credential Info
  key_name TEXT NOT NULL, -- 'api_key', 'secret_key', 'webhook_secret', etc.
  encrypted_value TEXT NOT NULL, -- Valor encriptado
  
  -- Rotation
  version INTEGER DEFAULT 1,
  expires_at TIMESTAMPTZ,
  rotated_at TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Constraints
  CONSTRAINT unique_credential_key UNIQUE (integration_id, key_name, version)
);

-- Index
CREATE INDEX IF NOT EXISTS idx_credentials_integration ON integration_credentials_vault(integration_id);

-- ==============================================
-- RLS POLICIES FOR INTEGRATIONS
-- ==============================================

-- Enable RLS
ALTER TABLE tenant_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_webhook_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_credentials_vault ENABLE ROW LEVEL SECURITY;

-- Policies for tenant_integrations
CREATE POLICY tenant_integrations_tenant_isolation ON tenant_integrations
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY tenant_integrations_service_role ON tenant_integrations
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Policies for integration_webhook_logs
CREATE POLICY webhook_logs_tenant_isolation ON integration_webhook_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY webhook_logs_service_role ON integration_webhook_logs
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Policies for integration_sync_logs
CREATE POLICY sync_logs_tenant_isolation ON integration_sync_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY sync_logs_service_role ON integration_sync_logs
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Policies for credentials vault (más restrictivo)
CREATE POLICY credentials_vault_tenant_isolation ON integration_credentials_vault
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY credentials_vault_service_role ON integration_credentials_vault
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- ==============================================
-- FUNCTIONS & TRIGGERS
-- ==============================================

-- Function to update updated_at
CREATE OR REPLACE FUNCTION update_integration_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for tenant_integrations
DROP TRIGGER IF EXISTS trigger_tenant_integrations_updated_at ON tenant_integrations;
CREATE TRIGGER trigger_tenant_integrations_updated_at
  BEFORE UPDATE ON tenant_integrations
  FOR EACH ROW EXECUTE FUNCTION update_integration_updated_at();

-- Trigger for credentials vault
DROP TRIGGER IF EXISTS trigger_credentials_vault_updated_at ON integration_credentials_vault;
CREATE TRIGGER trigger_credentials_vault_updated_at
  BEFORE UPDATE ON integration_credentials_vault
  FOR EACH ROW EXECUTE FUNCTION update_integration_updated_at();

-- Function to increment error count on integration error
CREATE OR REPLACE FUNCTION handle_integration_error(
  p_integration_id UUID,
  p_error_message TEXT
)
RETURNS void AS $$
BEGIN
  UPDATE tenant_integrations
  SET 
    status = 'error',
    last_error = p_error_message,
    last_error_at = now(),
    error_count = error_count + 1,
    updated_at = now()
  WHERE id = p_integration_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to reset error count on successful sync
CREATE OR REPLACE FUNCTION handle_integration_success(
  p_integration_id UUID
)
RETURNS void AS $$
BEGIN
  UPDATE tenant_integrations
  SET 
    status = 'active',
    last_sync_at = now(),
    last_successful_sync_at = now(),
    last_error = NULL,
    last_error_at = NULL,
    error_count = 0,
    updated_at = now()
  WHERE id = p_integration_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check webhook idempotency
CREATE OR REPLACE FUNCTION check_webhook_idempotency(
  p_provider_id TEXT,
  p_event_id TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  v_exists BOOLEAN;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM integration_webhook_logs
    WHERE provider_id = p_provider_id
    AND event_id = p_event_id
    AND status IN ('processed', 'received')
  ) INTO v_exists;
  
  RETURN NOT v_exists;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================
-- VIEWS FOR INTEGRATION DASHBOARD
-- ==============================================

-- View: Integration status summary by tenant
CREATE OR REPLACE VIEW v_integration_status_summary AS
SELECT 
  t.id AS tenant_id,
  t.name AS tenant_name,
  ti.category,
  COUNT(*) AS total_integrations,
  COUNT(*) FILTER (WHERE ti.is_enabled AND ti.status = 'active') AS active_count,
  COUNT(*) FILTER (WHERE ti.status = 'error') AS error_count,
  MAX(ti.last_successful_sync_at) AS last_sync
FROM tenants t
LEFT JOIN tenant_integrations ti ON t.id = ti.tenant_id
GROUP BY t.id, t.name, ti.category;

-- View: Recent webhook activity
CREATE OR REPLACE VIEW v_recent_webhook_activity AS
SELECT 
  wl.tenant_id,
  wl.provider_id,
  wl.event_type,
  wl.status,
  wl.created_at,
  wl.processed_at,
  wl.processing_duration_ms,
  wl.error_message
FROM integration_webhook_logs wl
WHERE wl.created_at > now() - INTERVAL '24 hours'
ORDER BY wl.created_at DESC;

-- ==============================================
-- SAMPLE DATA FOR DEVELOPMENT
-- ==============================================

-- Insert sample integration configs (only if tenants exist)
DO $$
DECLARE
  v_tenant_id UUID;
BEGIN
  -- Get first tenant for sample data
  SELECT id INTO v_tenant_id FROM tenants LIMIT 1;
  
  IF v_tenant_id IS NOT NULL THEN
    -- Stripe integration (inactive by default)
    INSERT INTO tenant_integrations (tenant_id, provider_id, category, is_enabled, status, settings)
    VALUES (
      v_tenant_id,
      'stripe',
      'payments',
      false,
      'inactive',
      '{"test_mode": true}'::jsonb
    )
    ON CONFLICT (tenant_id, provider_id) DO NOTHING;
    
    -- SendGrid integration
    INSERT INTO tenant_integrations (tenant_id, provider_id, category, is_enabled, status, settings)
    VALUES (
      v_tenant_id,
      'sendgrid',
      'communication',
      false,
      'inactive',
      '{"default_from_email": "noreply@example.com"}'::jsonb
    )
    ON CONFLICT (tenant_id, provider_id) DO NOTHING;
  END IF;
END $$;

-- ==============================================
-- GRANTS
-- ==============================================

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON tenant_integrations TO authenticated;
GRANT SELECT, INSERT ON integration_webhook_logs TO authenticated;
GRANT SELECT ON integration_sync_logs TO authenticated;
GRANT SELECT ON integration_credentials_vault TO authenticated;

-- Grant permissions to service role (full access for Edge Functions)
GRANT ALL ON tenant_integrations TO service_role;
GRANT ALL ON integration_webhook_logs TO service_role;
GRANT ALL ON integration_sync_logs TO service_role;
GRANT ALL ON integration_credentials_vault TO service_role;

-- Grant usage on sequences if any
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
