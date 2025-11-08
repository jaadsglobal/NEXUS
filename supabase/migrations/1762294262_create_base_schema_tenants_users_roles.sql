-- Migration: create_base_schema_tenants_users_roles
-- Created at: 1762294262

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create ENUM types
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended', 'pending');
CREATE TYPE subscription_status AS ENUM ('active', 'past_due', 'canceled', 'trialing', 'incomplete');
CREATE TYPE subscription_plan AS ENUM ('basic', 'grow', 'pro', 'enterprise');

-- ==============================================
-- CORE TABLES: Tenants, Users, Roles
-- ==============================================

-- Tenants table (multi-tenant core)
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  domains JSONB DEFAULT '[]'::jsonb,
  branding JSONB DEFAULT '{}'::jsonb,
  settings JSONB DEFAULT '{
    "plan": "basic",
    "features": {},
    "limits": {
      "seats": 10,
      "properties": 50,
      "rate_limit": 1000
    },
    "locale": "es",
    "currency": "USD"
  }'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  deleted_at TIMESTAMPTZ
);

-- Create index on tenant slug and domains
CREATE INDEX idx_tenants_slug ON tenants(slug);
CREATE INDEX idx_tenants_domains ON tenants USING gin(domains);
CREATE INDEX idx_tenants_active ON tenants(is_active) WHERE is_active = true AND deleted_at IS NULL;

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  status user_status DEFAULT 'pending',
  preferences JSONB DEFAULT '{}'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  kyc_status TEXT DEFAULT 'pending',
  kyc_verified_at TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  deleted_at TIMESTAMPTZ,
  CONSTRAINT unique_email_per_tenant UNIQUE (tenant_id, email)
);

-- Create indexes on users
CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_tenant_status ON users(tenant_id, status) WHERE deleted_at IS NULL;

-- Roles table (per tenant)
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  name TEXT NOT NULL,
  display_name TEXT,
  description TEXT,
  permissions JSONB DEFAULT '[]'::jsonb,
  is_system BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT unique_role_name_per_tenant UNIQUE (tenant_id, name)
);

-- Create indexes on roles
CREATE INDEX idx_roles_tenant ON roles(tenant_id);
CREATE INDEX idx_roles_name ON roles(name);

-- User Roles junction table (many-to-many)
CREATE TABLE user_roles (
  user_id UUID NOT NULL,
  role_id UUID NOT NULL,
  tenant_id UUID NOT NULL,
  assigned_by UUID,
  assigned_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, role_id, tenant_id)
);

-- Create indexes on user_roles
CREATE INDEX idx_user_roles_user ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role_id);
CREATE INDEX idx_user_roles_tenant ON user_roles(tenant_id);
CREATE INDEX idx_user_roles_active ON user_roles(expires_at) WHERE expires_at IS NULL OR expires_at > now();

-- ==============================================
-- HELPER FUNCTIONS FOR RLS
-- ==============================================

-- Function to get current tenant_id from JWT claims
CREATE OR REPLACE FUNCTION get_tenant_id()
RETURNS UUID AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', true)::jsonb->>'tenant_id',
    NULL
  )::UUID;
$$ LANGUAGE SQL STABLE;

-- Function to check if user is member of tenant
CREATE OR REPLACE FUNCTION is_tenant_member(p_user_id UUID, p_tenant_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE id = p_user_id
      AND tenant_id = p_tenant_id
      AND status = 'active'
      AND deleted_at IS NULL
  );
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Function to check if user has specific role
CREATE OR REPLACE FUNCTION has_role(p_user_id UUID, p_tenant_id UUID, p_role_name TEXT)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id
      AND ur.tenant_id = p_tenant_id
      AND r.name = p_role_name
      AND (ur.expires_at IS NULL OR ur.expires_at > now())
  );
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Function to get user roles for tenant
CREATE OR REPLACE FUNCTION get_user_roles(p_user_id UUID, p_tenant_id UUID)
RETURNS TEXT[] AS $$
  SELECT ARRAY_AGG(r.name)
  FROM user_roles ur
  JOIN roles r ON r.id = ur.role_id
  WHERE ur.user_id = p_user_id
    AND ur.tenant_id = p_tenant_id
    AND (ur.expires_at IS NULL OR ur.expires_at > now());
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- ==============================================
-- TRIGGERS FOR UPDATED_AT
-- ==============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==============================================
-- INSERT DEFAULT ROLES FOR NEW TENANTS
-- ==============================================

CREATE OR REPLACE FUNCTION create_default_roles_for_tenant()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert default system roles for the new tenant
  INSERT INTO roles (tenant_id, name, display_name, description, is_system, permissions) VALUES
    (NEW.id, 'super_admin', 'Super Administrador', 'Acceso total al sistema', true, '["*"]'::jsonb),
    (NEW.id, 'admin', 'Administrador', 'Gestión completa del tenant', true, '["users.*", "properties.*", "leads.*", "deals.*", "reports.*"]'::jsonb),
    (NEW.id, 'agent', 'Agente', 'Gestión de leads y propiedades asignadas', true, '["leads.read", "leads.create", "leads.update", "properties.read", "deals.read", "deals.create"]'::jsonb),
    (NEW.id, 'owner', 'Propietario', 'Gestión de propiedades propias', true, '["properties.own.*", "deals.own.*", "reports.own.*"]'::jsonb),
    (NEW.id, 'tenant', 'Inquilino', 'Acceso a información propia', true, '["profile.*", "payments.own.*", "maintenance.own.*"]'::jsonb);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_tenant_default_roles
  AFTER INSERT ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION create_default_roles_for_tenant();

-- ==============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================

-- Enable RLS on all tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Tenants policies
CREATE POLICY "Tenants: Users can view their own tenant"
  ON tenants FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT tenant_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Tenants: Service role has full access"
  ON tenants FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Users policies  
CREATE POLICY "Users: Can view users in same tenant"
  ON users FOR SELECT
  TO authenticated, anon, service_role
  USING (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Users: Can insert users in same tenant"
  ON users FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Users: Can update own profile or admin can update same tenant"
  ON users FOR UPDATE
  TO authenticated, anon, service_role
  USING (
    id = auth.uid()
    OR (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );

-- Roles policies
CREATE POLICY "Roles: Can view roles in same tenant"
  ON roles FOR SELECT
  TO authenticated, anon, service_role
  USING (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Roles: Admin can manage roles in same tenant"
  ON roles FOR ALL
  TO authenticated, service_role
  USING (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  )
  WITH CHECK (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );

-- User Roles policies
CREATE POLICY "User Roles: Can view roles in same tenant"
  ON user_roles FOR SELECT
  TO authenticated, anon, service_role
  USING (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "User Roles: Admin can assign roles in same tenant"
  ON user_roles FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );

CREATE POLICY "User Roles: Admin can revoke roles in same tenant"
  ON user_roles FOR DELETE
  TO authenticated, service_role
  USING (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );;