-- Migration: create_rls_policies_for_business_tables
-- Created at: 1762294526

-- ==============================================
-- ROW LEVEL SECURITY POLICIES FOR BUSINESS TABLES
-- ==============================================

-- Enable RLS on all business tables
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE users_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;

-- ==============================================
-- PROPERTIES POLICIES
-- ==============================================

CREATE POLICY "Properties: Can view in same tenant"
  ON properties FOR SELECT
  TO authenticated, anon, service_role
  USING (
    tenant_id = get_tenant_id()
    OR is_public = true
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Properties: Can insert in same tenant"
  ON properties FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Properties: Can update own or admin can update in same tenant"
  ON properties FOR UPDATE
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND (
      owner_id = auth.uid() OR
      has_role(auth.uid(), tenant_id, 'admin') OR
      has_role(auth.uid(), tenant_id, 'agent')
    ))
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Properties: Admin can delete in same tenant"
  ON properties FOR DELETE
  TO authenticated, service_role
  USING (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- ROOMS POLICIES
-- ==============================================

CREATE POLICY "Rooms: Can view in same tenant"
  ON rooms FOR SELECT
  TO authenticated, anon, service_role
  USING (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Rooms: Can insert in same tenant"
  ON rooms FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Rooms: Can update in same tenant"
  ON rooms FOR UPDATE
  TO authenticated, anon, service_role
  USING (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- USERS PROPERTIES POLICIES
-- ==============================================

CREATE POLICY "Users Properties: Can view own or in same tenant"
  ON users_properties FOR SELECT
  TO authenticated, anon, service_role
  USING (
    user_id = auth.uid()
    OR tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Users Properties: Can insert own in same tenant"
  ON users_properties FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    (user_id = auth.uid() AND tenant_id = get_tenant_id())
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Users Properties: Can delete own"
  ON users_properties FOR DELETE
  TO authenticated, service_role
  USING (
    user_id = auth.uid()
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- LEADS POLICIES
-- ==============================================

CREATE POLICY "Leads: Can view assigned or admin in same tenant"
  ON leads FOR SELECT
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND (
      assigned_to = auth.uid() OR
      has_role(auth.uid(), tenant_id, 'admin') OR
      has_role(auth.uid(), tenant_id, 'agent')
    ))
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Leads: Can insert in same tenant"
  ON leads FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Leads: Can update assigned or admin in same tenant"
  ON leads FOR UPDATE
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND (
      assigned_to = auth.uid() OR
      has_role(auth.uid(), tenant_id, 'admin') OR
      has_role(auth.uid(), tenant_id, 'agent')
    ))
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- LEADS HISTORY POLICIES
-- ==============================================

CREATE POLICY "Leads History: Can view in same tenant"
  ON leads_history FOR SELECT
  TO authenticated, anon, service_role
  USING (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Leads History: Can insert in same tenant"
  ON leads_history FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- DEALS POLICIES
-- ==============================================

CREATE POLICY "Deals: Can view assigned or admin in same tenant"
  ON deals FOR SELECT
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND (
      assigned_to = auth.uid() OR
      has_role(auth.uid(), tenant_id, 'admin') OR
      has_role(auth.uid(), tenant_id, 'agent')
    ))
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Deals: Can insert in same tenant"
  ON deals FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Deals: Can update assigned or admin in same tenant"
  ON deals FOR UPDATE
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND (
      assigned_to = auth.uid() OR
      has_role(auth.uid(), tenant_id, 'admin') OR
      has_role(auth.uid(), tenant_id, 'agent')
    ))
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- MATCHES POLICIES
-- ==============================================

CREATE POLICY "Matches: Can view own or admin in same tenant"
  ON matches FOR SELECT
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND (
      user_id = auth.uid() OR
      target_user_id = auth.uid() OR
      has_role(auth.uid(), tenant_id, 'admin')
    ))
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Matches: Can insert in same tenant"
  ON matches FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Matches: Can update own or admin in same tenant"
  ON matches FOR UPDATE
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND (
      user_id = auth.uid() OR
      has_role(auth.uid(), tenant_id, 'admin')
    ))
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- EVENTS POLICIES
-- ==============================================

CREATE POLICY "Events: Can view own or admin in same tenant"
  ON events FOR SELECT
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND (
      user_id = auth.uid() OR
      has_role(auth.uid(), tenant_id, 'admin')
    ))
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Events: Can insert in same tenant"
  ON events FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- PAYMENTS POLICIES
-- ==============================================

CREATE POLICY "Payments: Can view own or admin in same tenant"
  ON payments FOR SELECT
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND (
      user_id = auth.uid() OR
      has_role(auth.uid(), tenant_id, 'admin')
    ))
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Payments: Can insert in same tenant"
  ON payments FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Payments: Admin can update in same tenant"
  ON payments FOR UPDATE
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- SUBSCRIPTIONS POLICIES
-- ==============================================

CREATE POLICY "Subscriptions: Can view own tenant"
  ON subscriptions FOR SELECT
  TO authenticated, anon, service_role
  USING (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Subscriptions: Can insert in same tenant"
  ON subscriptions FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Subscriptions: Admin can update in same tenant"
  ON subscriptions FOR UPDATE
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- PAYMENT LEDGER POLICIES
-- ==============================================

CREATE POLICY "Ledger: Admin can view in same tenant"
  ON payment_ledger FOR SELECT
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Ledger: Can insert in same tenant"
  ON payment_ledger FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- AUDIT LOGS POLICIES
-- ==============================================

CREATE POLICY "Audit Logs: Admin can view in same tenant"
  ON audit_logs FOR SELECT
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Audit Logs: Can insert in same tenant"
  ON audit_logs FOR INSERT
  TO authenticated, anon, service_role
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

-- ==============================================
-- INTEGRATIONS POLICIES
-- ==============================================

CREATE POLICY "Integrations: Admin can view in same tenant"
  ON integrations FOR SELECT
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Integrations: Admin can manage in same tenant"
  ON integrations FOR ALL
  TO authenticated, anon, service_role
  USING (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  )
  WITH CHECK (
    (tenant_id = get_tenant_id() AND has_role(auth.uid(), tenant_id, 'admin'))
    OR auth.role() = 'service_role'
  );;