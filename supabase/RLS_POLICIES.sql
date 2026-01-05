-- =====================================================
-- MOON CRM - POLÍTICAS RLS COMPLETAS
-- =====================================================
-- Este script crea todas las políticas Row Level Security
-- Ejecutar DESPUÉS del script COMPLETE_SETUP.sql
-- =====================================================

-- =====================================================
-- HABILITAR RLS EN TODAS LAS TABLAS
-- =====================================================

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE users_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhooks_incoming ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhooks_outgoing ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_metrics ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- POLÍTICAS PARA TENANTS
-- =====================================================

-- Los usuarios solo pueden ver su propio tenant
CREATE POLICY "Tenants: Users can view own tenant"
  ON tenants FOR SELECT
  TO authenticated
  USING (
    id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

-- Solo super admins pueden crear tenants (via service_role)
CREATE POLICY "Tenants: Service role can insert"
  ON tenants FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Admins pueden actualizar su tenant
CREATE POLICY "Tenants: Admins can update own tenant"
  ON tenants FOR UPDATE
  TO authenticated
  USING (
    id = get_tenant_id() 
    AND has_role(auth.uid(), id, 'admin')
  );

-- =====================================================
-- POLÍTICAS PARA USERS
-- =====================================================

-- Usuarios pueden ver otros usuarios de su tenant
CREATE POLICY "Users: View same tenant users"
  ON users FOR SELECT
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND deleted_at IS NULL
    OR auth.role() = 'service_role'
  );

-- Usuarios pueden ver su propio perfil
CREATE POLICY "Users: View own profile"
  ON users FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Service role puede crear usuarios
CREATE POLICY "Users: Service role can insert"
  ON users FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Usuarios pueden actualizar su propio perfil
CREATE POLICY "Users: Update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (id = auth.uid());

-- Admins pueden actualizar usuarios de su tenant
CREATE POLICY "Users: Admins can update tenant users"
  ON users FOR UPDATE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

-- Admins pueden "eliminar" (soft delete) usuarios
CREATE POLICY "Users: Admins can delete tenant users"
  ON users FOR DELETE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
    AND id != auth.uid() -- No auto-eliminarse
  );

-- =====================================================
-- POLÍTICAS PARA ROLES
-- =====================================================

-- Usuarios autenticados pueden ver roles de su tenant
CREATE POLICY "Roles: View tenant roles"
  ON roles FOR SELECT
  TO authenticated
  USING (tenant_id = get_tenant_id());

-- Solo admins pueden crear roles
CREATE POLICY "Roles: Admins can create"
  ON roles FOR INSERT
  TO authenticated
  WITH CHECK (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
    AND is_system = false -- No pueden crear roles de sistema
  );

-- Solo admins pueden actualizar roles no-sistema
CREATE POLICY "Roles: Admins can update non-system"
  ON roles FOR UPDATE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
    AND is_system = false
  );

-- Solo admins pueden eliminar roles no-sistema
CREATE POLICY "Roles: Admins can delete non-system"
  ON roles FOR DELETE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
    AND is_system = false
  );

-- =====================================================
-- POLÍTICAS PARA USER_ROLES
-- =====================================================

-- Usuarios pueden ver asignaciones de rol de su tenant
CREATE POLICY "User Roles: View tenant assignments"
  ON user_roles FOR SELECT
  TO authenticated
  USING (tenant_id = get_tenant_id());

-- Solo admins pueden asignar roles
CREATE POLICY "User Roles: Admins can assign"
  ON user_roles FOR INSERT
  TO authenticated
  WITH CHECK (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

-- Solo admins pueden quitar roles
CREATE POLICY "User Roles: Admins can remove"
  ON user_roles FOR DELETE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

-- =====================================================
-- POLÍTICAS PARA PROPERTIES
-- =====================================================

-- Cualquiera puede ver propiedades públicas, usuarios ven las de su tenant
CREATE POLICY "Properties: View public or tenant"
  ON properties FOR SELECT
  TO authenticated, anon
  USING (
    is_public = true
    OR tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
  );

-- Usuarios autenticados del tenant pueden crear
CREATE POLICY "Properties: Tenant users can create"
  ON properties FOR INSERT
  TO authenticated
  WITH CHECK (
    tenant_id = get_tenant_id()
  );

-- Owner, agents y admins pueden actualizar
CREATE POLICY "Properties: Owner/Agent/Admin can update"
  ON properties FOR UPDATE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      owner_id = auth.uid()
      OR has_any_role(auth.uid(), tenant_id, ARRAY['admin', 'agent', 'manager'])
    )
  );

-- Solo admins pueden eliminar
CREATE POLICY "Properties: Admins can delete"
  ON properties FOR DELETE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

-- =====================================================
-- POLÍTICAS PARA ROOMS
-- =====================================================

CREATE POLICY "Rooms: View tenant rooms"
  ON rooms FOR SELECT
  TO authenticated, anon
  USING (
    tenant_id = get_tenant_id()
    OR EXISTS (
      SELECT 1 FROM properties 
      WHERE id = rooms.property_id AND is_public = true
    )
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Rooms: Tenant users can create"
  ON rooms FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id = get_tenant_id());

CREATE POLICY "Rooms: Agent/Admin can update"
  ON rooms FOR UPDATE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_any_role(auth.uid(), tenant_id, ARRAY['admin', 'agent', 'manager'])
  );

CREATE POLICY "Rooms: Admins can delete"
  ON rooms FOR DELETE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

-- =====================================================
-- POLÍTICAS PARA USERS_PROPERTIES (Favoritos)
-- =====================================================

CREATE POLICY "Users Properties: View own or tenant"
  ON users_properties FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR tenant_id = get_tenant_id()
  );

CREATE POLICY "Users Properties: Create own"
  ON users_properties FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND tenant_id = get_tenant_id()
  );

CREATE POLICY "Users Properties: Delete own"
  ON users_properties FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- =====================================================
-- POLÍTICAS PARA LEADS
-- =====================================================

-- Leads visibles para el asignado, admins y agentes del tenant
CREATE POLICY "Leads: View assigned or admin/agent"
  ON leads FOR SELECT
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      assigned_to = auth.uid()
      OR has_any_role(auth.uid(), tenant_id, ARRAY['admin', 'agent', 'manager'])
    )
    OR auth.role() = 'service_role'
  );

-- Crear leads (puede ser anónimo desde formularios)
CREATE POLICY "Leads: Create from tenant or public"
  ON leads FOR INSERT
  TO authenticated, anon
  WITH CHECK (
    tenant_id = get_tenant_id()
    OR auth.role() = 'service_role'
    OR tenant_id IS NOT NULL -- Permite inserción pública si tiene tenant_id válido
  );

-- Actualizar leads asignados o como admin/agente
CREATE POLICY "Leads: Update assigned or admin/agent"
  ON leads FOR UPDATE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      assigned_to = auth.uid()
      OR has_any_role(auth.uid(), tenant_id, ARRAY['admin', 'agent', 'manager'])
    )
  );

-- Solo admins pueden eliminar leads
CREATE POLICY "Leads: Admins can delete"
  ON leads FOR DELETE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

-- =====================================================
-- POLÍTICAS PARA LEADS_HISTORY
-- =====================================================

CREATE POLICY "Leads History: View tenant history"
  ON leads_history FOR SELECT
  TO authenticated
  USING (tenant_id = get_tenant_id());

CREATE POLICY "Leads History: System insert"
  ON leads_history FOR INSERT
  TO authenticated, service_role
  WITH CHECK (tenant_id = get_tenant_id() OR auth.role() = 'service_role');

-- =====================================================
-- POLÍTICAS PARA DEALS
-- =====================================================

CREATE POLICY "Deals: View assigned or admin/agent"
  ON deals FOR SELECT
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      assigned_to = auth.uid()
      OR has_any_role(auth.uid(), tenant_id, ARRAY['admin', 'agent', 'manager'])
    )
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Deals: Create in tenant"
  ON deals FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id = get_tenant_id());

CREATE POLICY "Deals: Update assigned or admin/agent"
  ON deals FOR UPDATE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      assigned_to = auth.uid()
      OR has_any_role(auth.uid(), tenant_id, ARRAY['admin', 'agent', 'manager'])
    )
  );

CREATE POLICY "Deals: Admins can delete"
  ON deals FOR DELETE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

-- =====================================================
-- POLÍTICAS PARA DEALS_HISTORY
-- =====================================================

CREATE POLICY "Deals History: View tenant"
  ON deals_history FOR SELECT
  TO authenticated
  USING (tenant_id = get_tenant_id());

CREATE POLICY "Deals History: System insert"
  ON deals_history FOR INSERT
  TO authenticated, service_role
  WITH CHECK (true);

-- =====================================================
-- POLÍTICAS PARA MATCHES
-- =====================================================

CREATE POLICY "Matches: View tenant matches"
  ON matches FOR SELECT
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    OR user_id = auth.uid()
  );

CREATE POLICY "Matches: Create in tenant"
  ON matches FOR INSERT
  TO authenticated, service_role
  WITH CHECK (tenant_id = get_tenant_id() OR auth.role() = 'service_role');

CREATE POLICY "Matches: Update own or admin"
  ON matches FOR UPDATE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      user_id = auth.uid()
      OR has_role(auth.uid(), tenant_id, 'admin')
    )
  );

-- =====================================================
-- POLÍTICAS PARA ACTIVITIES
-- =====================================================

CREATE POLICY "Activities: View tenant activities"
  ON activities FOR SELECT
  TO authenticated
  USING (tenant_id = get_tenant_id());

CREATE POLICY "Activities: Create in tenant"
  ON activities FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id = get_tenant_id());

CREATE POLICY "Activities: Update own or assigned"
  ON activities FOR UPDATE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      created_by = auth.uid()
      OR assigned_to = auth.uid()
      OR has_any_role(auth.uid(), tenant_id, ARRAY['admin', 'manager'])
    )
  );

CREATE POLICY "Activities: Delete own or admin"
  ON activities FOR DELETE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      created_by = auth.uid()
      OR has_role(auth.uid(), tenant_id, 'admin')
    )
  );

-- =====================================================
-- POLÍTICAS PARA NOTES
-- =====================================================

CREATE POLICY "Notes: View tenant notes"
  ON notes FOR SELECT
  TO authenticated
  USING (tenant_id = get_tenant_id());

CREATE POLICY "Notes: Create in tenant"
  ON notes FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id = get_tenant_id());

CREATE POLICY "Notes: Update own"
  ON notes FOR UPDATE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND created_by = auth.uid()
  );

CREATE POLICY "Notes: Delete own or admin"
  ON notes FOR DELETE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      created_by = auth.uid()
      OR has_role(auth.uid(), tenant_id, 'admin')
    )
  );

-- =====================================================
-- POLÍTICAS PARA PLANS
-- =====================================================

-- Planes visibles públicamente (para pricing page)
CREATE POLICY "Plans: Public read"
  ON plans FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

-- Solo service_role puede modificar planes
CREATE POLICY "Plans: Service role manage"
  ON plans FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- =====================================================
-- POLÍTICAS PARA SUBSCRIPTIONS
-- =====================================================

CREATE POLICY "Subscriptions: View own tenant"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

CREATE POLICY "Subscriptions: Service role manage"
  ON subscriptions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- =====================================================
-- POLÍTICAS PARA PAYMENTS
-- =====================================================

CREATE POLICY "Payments: View own tenant"
  ON payments FOR SELECT
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_any_role(auth.uid(), tenant_id, ARRAY['admin', 'manager'])
  );

CREATE POLICY "Payments: Service role manage"
  ON payments FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- =====================================================
-- POLÍTICAS PARA EVENTS
-- =====================================================

CREATE POLICY "Events: View tenant events"
  ON events FOR SELECT
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    OR organizer_id = auth.uid()
  );

CREATE POLICY "Events: Create in tenant"
  ON events FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id = get_tenant_id());

CREATE POLICY "Events: Update own or attendee"
  ON events FOR UPDATE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      organizer_id = auth.uid()
      OR has_any_role(auth.uid(), tenant_id, ARRAY['admin', 'manager'])
    )
  );

CREATE POLICY "Events: Delete own or admin"
  ON events FOR DELETE
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND (
      organizer_id = auth.uid()
      OR has_role(auth.uid(), tenant_id, 'admin')
    )
  );

-- =====================================================
-- POLÍTICAS PARA INTEGRATIONS
-- =====================================================

CREATE POLICY "Integrations: View tenant"
  ON integrations FOR SELECT
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

CREATE POLICY "Integrations: Admin manage"
  ON integrations FOR ALL
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  )
  WITH CHECK (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

-- =====================================================
-- POLÍTICAS PARA WEBHOOKS
-- =====================================================

CREATE POLICY "Webhooks Incoming: Service role only"
  ON webhooks_incoming FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Webhooks Outgoing: Admin manage"
  ON webhooks_outgoing FOR ALL
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  )
  WITH CHECK (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

-- =====================================================
-- POLÍTICAS PARA NOTIFICATIONS
-- =====================================================

CREATE POLICY "Notifications: View own"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Notifications: Service role create"
  ON notifications FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Notifications: Update own"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

-- =====================================================
-- POLÍTICAS PARA AUDIT_LOGS
-- =====================================================

-- Solo admins pueden ver audit logs
CREATE POLICY "Audit Logs: Admin view"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_role(auth.uid(), tenant_id, 'admin')
  );

-- Sistema inserta logs
CREATE POLICY "Audit Logs: System insert"
  ON audit_logs FOR INSERT
  TO authenticated, service_role
  WITH CHECK (true);

-- Nadie puede modificar o eliminar logs
-- (No hay políticas de UPDATE/DELETE)

-- =====================================================
-- POLÍTICAS PARA DAILY_METRICS
-- =====================================================

CREATE POLICY "Daily Metrics: Admin view"
  ON daily_metrics FOR SELECT
  TO authenticated
  USING (
    tenant_id = get_tenant_id()
    AND has_any_role(auth.uid(), tenant_id, ARRAY['admin', 'manager'])
  );

CREATE POLICY "Daily Metrics: Service role manage"
  ON daily_metrics FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- =====================================================
-- FIN DE POLÍTICAS RLS
-- =====================================================
