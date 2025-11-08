-- Migration: create_payments_subscriptions_audit_tables
-- Created at: 1762294452

-- ==============================================
-- PAYMENTS, SUBSCRIPTIONS & BILLING
-- ==============================================

-- Payments table
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  -- Payer & Context
  user_id UUID,
  deal_id UUID,
  lease_id UUID,
  
  -- Payment Details
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  status payment_status DEFAULT 'pending',
  payment_method payment_method DEFAULT 'card',
  
  -- Payment Provider
  provider TEXT DEFAULT 'stripe',
  provider_payment_id TEXT,
  provider_customer_id TEXT,
  provider_payment_intent_id TEXT,
  
  -- Transaction Details
  description TEXT,
  receipt_url TEXT,
  invoice_url TEXT,
  
  -- Timing
  due_date DATE,
  paid_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ,
  
  -- Error Handling
  failure_code TEXT,
  failure_message TEXT,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID
);

-- Indexes for payments
CREATE INDEX idx_payments_tenant ON payments(tenant_id);
CREATE INDEX idx_payments_user ON payments(user_id);
CREATE INDEX idx_payments_deal ON payments(deal_id);
CREATE INDEX idx_payments_status ON payments(tenant_id, status);
CREATE INDEX idx_payments_provider ON payments(provider, provider_payment_id);
CREATE INDEX idx_payments_created ON payments(tenant_id, created_at DESC);

-- Subscriptions table
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  -- Subscription Details
  plan subscription_plan DEFAULT 'basic',
  status subscription_status DEFAULT 'trialing',
  
  -- Billing
  billing_cycle TEXT DEFAULT 'monthly',
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  
  -- Limits & Features
  seats_limit INTEGER DEFAULT 10,
  properties_limit INTEGER DEFAULT 50,
  features JSONB DEFAULT '{}'::jsonb,
  
  -- Payment Provider
  provider TEXT DEFAULT 'stripe',
  provider_subscription_id TEXT,
  provider_customer_id TEXT,
  
  -- Timing
  trial_start DATE,
  trial_end DATE,
  current_period_start DATE,
  current_period_end DATE,
  cancel_at DATE,
  canceled_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID
);

-- Indexes for subscriptions
CREATE INDEX idx_subscriptions_tenant ON subscriptions(tenant_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_plan ON subscriptions(plan);
CREATE INDEX idx_subscriptions_provider ON subscriptions(provider, provider_subscription_id);

-- Payment Ledger table (for reconciliation)
CREATE TABLE payment_ledger (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  -- Entry Details
  entry_type TEXT NOT NULL, -- 'debit', 'credit', 'refund', 'fee'
  category TEXT NOT NULL, -- 'rent', 'deposit', 'commission', 'service'
  
  -- Amounts
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  balance_after NUMERIC(12, 2),
  
  -- References
  payment_id UUID,
  deal_id UUID,
  user_id UUID,
  
  -- Description
  description TEXT,
  reference_number TEXT,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID
);

-- Indexes for payment_ledger
CREATE INDEX idx_ledger_tenant ON payment_ledger(tenant_id);
CREATE INDEX idx_ledger_payment ON payment_ledger(payment_id);
CREATE INDEX idx_ledger_type ON payment_ledger(tenant_id, entry_type);
CREATE INDEX idx_ledger_created ON payment_ledger(tenant_id, created_at DESC);

-- ==============================================
-- AUDIT & COMPLIANCE
-- ==============================================

-- Audit Logs table
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  -- Actor
  user_id UUID,
  actor_name TEXT,
  actor_role TEXT,
  
  -- Action
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  
  -- Changes
  old_values JSONB,
  new_values JSONB,
  changes JSONB DEFAULT '{}'::jsonb,
  
  -- Context
  ip_address TEXT,
  user_agent TEXT,
  session_id TEXT,
  
  -- Metadata
  status TEXT DEFAULT 'success',
  error_message TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for audit_logs
CREATE INDEX idx_audit_logs_tenant ON audit_logs(tenant_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(tenant_id, action);
CREATE INDEX idx_audit_logs_created ON audit_logs(tenant_id, created_at DESC);

-- Integrations table (MLS, utilities, etc.)
CREATE TABLE integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  -- Integration Details
  provider TEXT NOT NULL,
  integration_type TEXT NOT NULL,
  name TEXT NOT NULL,
  
  -- Configuration
  config JSONB DEFAULT '{}'::jsonb,
  credentials JSONB DEFAULT '{}'::jsonb,
  
  -- Status
  status TEXT DEFAULT 'inactive',
  is_active BOOLEAN DEFAULT false,
  
  -- Sync
  last_sync_at TIMESTAMPTZ,
  last_sync_status TEXT,
  sync_frequency TEXT DEFAULT 'hourly',
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  
  CONSTRAINT unique_provider_per_tenant UNIQUE (tenant_id, provider)
);

-- Indexes for integrations
CREATE INDEX idx_integrations_tenant ON integrations(tenant_id);
CREATE INDEX idx_integrations_provider ON integrations(provider);
CREATE INDEX idx_integrations_active ON integrations(tenant_id, is_active);

-- ==============================================
-- TRIGGERS FOR UPDATED_AT
-- ==============================================

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_integrations_updated_at BEFORE UPDATE ON integrations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==============================================
-- AUTOMATIC AUDIT LOGGING TRIGGER
-- ==============================================

CREATE OR REPLACE FUNCTION log_audit_event()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (
    tenant_id,
    user_id,
    action,
    resource_type,
    resource_id,
    old_values,
    new_values
  ) VALUES (
    COALESCE(NEW.tenant_id, OLD.tenant_id),
    COALESCE(auth.uid(), NEW.created_by, OLD.created_by),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply audit logging to critical tables
CREATE TRIGGER audit_users_changes
  AFTER INSERT OR UPDATE OR DELETE ON users
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();

CREATE TRIGGER audit_roles_changes
  AFTER INSERT OR UPDATE OR DELETE ON roles
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();

CREATE TRIGGER audit_deals_changes
  AFTER INSERT OR UPDATE OR DELETE ON deals
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();

CREATE TRIGGER audit_payments_changes
  AFTER INSERT OR UPDATE OR DELETE ON payments
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();;