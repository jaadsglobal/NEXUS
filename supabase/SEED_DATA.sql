-- =====================================================
-- MOON CRM - SEED DATA (Datos Iniciales)
-- =====================================================
-- Este script inserta datos iniciales para desarrollo/demo
-- Ejecutar DESPUÉS de COMPLETE_SETUP.sql y RLS_POLICIES.sql
-- =====================================================

-- =====================================================
-- PARTE 1: PLANES DE SUSCRIPCIÓN
-- =====================================================

INSERT INTO plans (plan_type, name, description, price_monthly, price_yearly, currency, seats_limit, properties_limit, leads_monthly_limit, storage_gb, features, is_active, is_popular, sort_order) VALUES
(
  'starter',
  'Starter',
  'Perfecto para agentes independientes y pequeños equipos',
  29,
  290,
  'USD',
  3,
  25,
  50,
  5,
  '{
    "dashboard": true,
    "leads": true,
    "properties": true,
    "deals": true,
    "matching": false,
    "reports": "basic",
    "integrations": false,
    "api_access": false,
    "whitelabel": false,
    "priority_support": false,
    "custom_fields": false,
    "automation": false
  }'::jsonb,
  true,
  false,
  1
),
(
  'professional',
  'Professional',
  'Ideal para inmobiliarias en crecimiento',
  79,
  790,
  'USD',
  10,
  100,
  200,
  25,
  '{
    "dashboard": true,
    "leads": true,
    "properties": true,
    "deals": true,
    "matching": true,
    "reports": "advanced",
    "integrations": true,
    "api_access": false,
    "whitelabel": false,
    "priority_support": true,
    "custom_fields": true,
    "automation": true,
    "email_templates": true,
    "team_collaboration": true
  }'::jsonb,
  true,
  true,
  2
),
(
  'enterprise',
  'Enterprise',
  'Para grandes operaciones con necesidades avanzadas',
  199,
  1990,
  'USD',
  -1,
  -1,
  -1,
  100,
  '{
    "dashboard": true,
    "leads": true,
    "properties": true,
    "deals": true,
    "matching": true,
    "reports": "custom",
    "integrations": true,
    "api_access": true,
    "whitelabel": true,
    "priority_support": true,
    "custom_fields": true,
    "automation": true,
    "email_templates": true,
    "team_collaboration": true,
    "sso": true,
    "audit_logs": true,
    "dedicated_support": true,
    "custom_integrations": true
  }'::jsonb,
  true,
  false,
  3
)
ON CONFLICT (plan_type) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price_monthly = EXCLUDED.price_monthly,
  price_yearly = EXCLUDED.price_yearly,
  seats_limit = EXCLUDED.seats_limit,
  properties_limit = EXCLUDED.properties_limit,
  leads_monthly_limit = EXCLUDED.leads_monthly_limit,
  storage_gb = EXCLUDED.storage_gb,
  features = EXCLUDED.features,
  is_popular = EXCLUDED.is_popular,
  sort_order = EXCLUDED.sort_order,
  updated_at = now();

-- =====================================================
-- PARTE 2: TENANT DE DEMO
-- =====================================================

-- Crear tenant de demostración
INSERT INTO tenants (id, name, slug, branding, settings, is_active, trial_ends_at)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'Demo Inmobiliaria',
  'demo',
  '{
    "primaryColor": "#6366f1",
    "secondaryColor": "#8b5cf6",
    "logo": null,
    "favicon": null
  }'::jsonb,
  '{
    "plan": "professional",
    "features": {
      "matching": true,
      "integrations": true
    },
    "limits": {
      "seats": 10,
      "properties": 100,
      "leads_monthly": 200
    },
    "locale": "es",
    "timezone": "America/Mexico_City",
    "currency": "MXN",
    "date_format": "DD/MM/YYYY"
  }'::jsonb,
  true,
  now() + interval '30 days'
)
ON CONFLICT (slug) DO NOTHING;

-- =====================================================
-- PARTE 3: ROLES DEL SISTEMA
-- =====================================================

-- Roles por defecto para el tenant demo
INSERT INTO roles (id, tenant_id, name, display_name, description, permissions, is_system, priority)
VALUES 
(
  'b0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000001',
  'admin',
  'Administrador',
  'Control total del sistema',
  '["*"]'::jsonb,
  true,
  100
),
(
  'b0000000-0000-0000-0000-000000000002',
  'a0000000-0000-0000-0000-000000000001',
  'manager',
  'Gerente',
  'Gestión de equipo y reportes',
  '["leads.read", "leads.write", "leads.assign", "deals.read", "deals.write", "properties.read", "properties.write", "users.read", "reports.read"]'::jsonb,
  true,
  80
),
(
  'b0000000-0000-0000-0000-000000000003',
  'a0000000-0000-0000-0000-000000000001',
  'agent',
  'Agente',
  'Gestión de leads y propiedades asignadas',
  '["leads.read.assigned", "leads.write.assigned", "deals.read.assigned", "deals.write.assigned", "properties.read", "activities.read", "activities.write"]'::jsonb,
  true,
  50
),
(
  'b0000000-0000-0000-0000-000000000004',
  'a0000000-0000-0000-0000-000000000001',
  'viewer',
  'Visualizador',
  'Solo lectura',
  '["leads.read", "deals.read", "properties.read", "reports.read"]'::jsonb,
  true,
  10
)
ON CONFLICT DO NOTHING;

-- =====================================================
-- PARTE 4: PROPIEDADES DE DEMO
-- =====================================================

-- Nota: Para insertar propiedades completas, necesitas tener un usuario creado
-- Estas se insertarán sin owner_id y created_by

INSERT INTO properties (tenant_id, name, description, property_type, status, address_line1, city, state, postal_code, country, neighborhood, latitude, longitude, price_min, price_max, currency, total_rooms, available_rooms, bathrooms, area_sqm, amenities, is_featured, is_public)
VALUES
(
  'a0000000-0000-0000-0000-000000000001',
  'Residencia Luna',
  'Hermoso coliving en zona céntrica con excelentes amenidades. Ideal para jóvenes profesionales.',
  'coliving',
  'available',
  'Av. Insurgentes Sur 1234',
  'Ciudad de México',
  'CDMX',
  '03100',
  'MX',
  'Del Valle',
  19.3910,
  -99.1757,
  8500,
  15000,
  'MXN',
  12,
  5,
  6,
  450.00,
  '["wifi", "gym", "rooftop", "coworking", "laundry", "cleaning", "security", "parking"]'::jsonb,
  true,
  true
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Casa Estrella',
  'Amplia casa compartida con jardín y áreas comunes. Ambiente tranquilo y familiar.',
  'house',
  'available',
  'Calle Morelos 567',
  'Guadalajara',
  'Jalisco',
  '44100',
  'MX',
  'Americana',
  20.6736,
  -103.3684,
  6000,
  9000,
  'MXN',
  6,
  3,
  3,
  280.00,
  '["wifi", "garden", "kitchen", "laundry", "terrace", "pets_allowed"]'::jsonb,
  false,
  true
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Loft Moderno Centro',
  'Loft completamente amueblado en el corazón de la ciudad. Perfecto para profesionales.',
  'studio',
  'available',
  'Calle Reforma 890',
  'Monterrey',
  'Nuevo León',
  '64000',
  'MX',
  'Centro',
  25.6866,
  -100.3161,
  12000,
  12000,
  'MXN',
  1,
  1,
  1,
  55.00,
  '["wifi", "furnished", "ac", "gym", "concierge", "parking"]'::jsonb,
  true,
  true
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Departamento Vista Parque',
  'Departamento con increíble vista al parque. 2 habitaciones, ideal para roommates.',
  'apartment',
  'available',
  'Av. Chapultepec 2345',
  'Ciudad de México',
  'CDMX',
  '06600',
  'MX',
  'Roma Norte',
  19.4199,
  -99.1612,
  16000,
  18000,
  'MXN',
  2,
  1,
  2,
  95.00,
  '["wifi", "furnished", "balcony", "gym", "pool", "security"]'::jsonb,
  false,
  true
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Habitación en Condesa',
  'Habitación privada en departamento compartido. Zona con excelente vida nocturna.',
  'room',
  'available',
  'Calle Atlixco 78',
  'Ciudad de México',
  'CDMX',
  '06140',
  'MX',
  'Condesa',
  19.4132,
  -99.1743,
  7500,
  7500,
  'MXN',
  1,
  1,
  1,
  15.00,
  '["wifi", "furnished", "shared_kitchen", "washer", "cleaning"]'::jsonb,
  false,
  true
)
ON CONFLICT DO NOTHING;

-- =====================================================
-- PARTE 5: LEADS DE DEMO
-- =====================================================

INSERT INTO leads (tenant_id, first_name, last_name, email, phone, status, source, score, budget_min, budget_max, currency, move_in_date, notes, survey_responses)
VALUES
(
  'a0000000-0000-0000-0000-000000000001',
  'María',
  'García López',
  'maria.garcia@email.com',
  '+52 55 1234 5678',
  'new',
  'website',
  75,
  8000,
  12000,
  'MXN',
  CURRENT_DATE + interval '30 days',
  'Interesada en coliving en Del Valle o Condesa. Trabaja remoto.',
  '{"lifestyle": "remote_work", "pets": false, "smoking": false, "social": "moderate", "cleanliness": "very_clean"}'::jsonb
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Carlos',
  'Hernández Ruiz',
  'carlos.h@email.com',
  '+52 33 9876 5432',
  'contacted',
  'referral',
  85,
  10000,
  15000,
  'MXN',
  CURRENT_DATE + interval '15 days',
  'Referido por cliente anterior. Busca lugar para 6 meses mínimo.',
  '{"lifestyle": "professional", "pets": false, "smoking": false, "social": "active", "cleanliness": "clean"}'::jsonb
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Ana',
  'Martínez Torres',
  'ana.martinez@email.com',
  '+52 81 5555 1234',
  'qualified',
  'social_media',
  90,
  6000,
  9000,
  'MXN',
  CURRENT_DATE + interval '7 days',
  'Viene de Monterrey a CDMX por trabajo. Urgente.',
  '{"lifestyle": "young_professional", "pets": false, "smoking": false, "social": "active", "cleanliness": "very_clean"}'::jsonb
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Roberto',
  'Sánchez Vega',
  'roberto.sv@email.com',
  '+52 55 4444 3333',
  'touring',
  'partner',
  88,
  12000,
  18000,
  'MXN',
  CURRENT_DATE + interval '45 days',
  'Estudiante de posgrado. Busca para 2 años.',
  '{"lifestyle": "student", "pets": false, "smoking": false, "social": "moderate", "cleanliness": "clean"}'::jsonb
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Laura',
  'Flores Mendoza',
  'laura.flores@email.com',
  '+52 55 2222 1111',
  'new',
  'ads',
  60,
  5000,
  8000,
  'MXN',
  CURRENT_DATE + interval '60 days',
  'Primer contacto. Tiene perro pequeño.',
  '{"lifestyle": "remote_work", "pets": true, "smoking": false, "social": "quiet", "cleanliness": "clean"}'::jsonb
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Diego',
  'Ramírez Castro',
  'diego.rc@email.com',
  '+52 33 7777 8888',
  'negotiating',
  'website',
  92,
  14000,
  20000,
  'MXN',
  CURRENT_DATE + interval '10 days',
  'Listo para firmar contrato. Preferencia por Roma/Condesa.',
  '{"lifestyle": "entrepreneur", "pets": false, "smoking": false, "social": "active", "cleanliness": "very_clean"}'::jsonb
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Patricia',
  'Guzmán Ortiz',
  'patricia.go@email.com',
  '+52 55 6666 9999',
  'lost',
  'email',
  45,
  4000,
  6000,
  'MXN',
  CURRENT_DATE - interval '30 days',
  'No respondió últimos contactos. Presupuesto muy bajo.',
  '{}'::jsonb
)
ON CONFLICT DO NOTHING;

-- =====================================================
-- PARTE 6: DEALS DE DEMO
-- =====================================================

INSERT INTO deals (tenant_id, title, description, stage, value, currency, probability, expected_close_date)
VALUES
(
  'a0000000-0000-0000-0000-000000000001',
  'Renta Loft Monterrey - Diego R.',
  'Contrato de 12 meses para loft en centro',
  'contract',
  144000,
  'MXN',
  90,
  CURRENT_DATE + interval '5 days'
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Coliving Luna - Carlos H.',
  'Habitación premium por 6 meses',
  'negotiation',
  72000,
  'MXN',
  70,
  CURRENT_DATE + interval '15 days'
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Depto Vista Parque - Ana M.',
  'Renta compartida de departamento',
  'open',
  96000,
  'MXN',
  50,
  CURRENT_DATE + interval '30 days'
),
(
  'a0000000-0000-0000-0000-000000000001',
  'Casa Estrella - Roberto S.',
  'Habitación para estudiante de posgrado',
  'deposit',
  168000,
  'MXN',
  95,
  CURRENT_DATE + interval '2 days'
)
ON CONFLICT DO NOTHING;

-- =====================================================
-- PARTE 7: FUNCIÓN PARA CREAR USUARIO ADMIN DE DEMO
-- =====================================================

-- Esta función se puede llamar después de crear un usuario en auth.users
CREATE OR REPLACE FUNCTION create_demo_user_profile(
  p_user_id UUID,
  p_email TEXT,
  p_full_name TEXT DEFAULT 'Demo Admin'
)
RETURNS void AS $$
BEGIN
  -- Insertar perfil de usuario
  INSERT INTO users (id, tenant_id, email, full_name, status)
  VALUES (
    p_user_id,
    'a0000000-0000-0000-0000-000000000001',
    p_email,
    p_full_name,
    'active'
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    status = 'active';

  -- Asignar rol de admin
  INSERT INTO user_roles (user_id, role_id, tenant_id)
  VALUES (
    p_user_id,
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001'
  )
  ON CONFLICT (user_id, role_id, tenant_id) DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- PARTE 8: TRIGGER PARA AUTO-CREAR PERFIL EN SIGNUP
-- =====================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_tenant_id UUID;
  v_role_id UUID;
BEGIN
  -- Obtener tenant_id de los metadatos del usuario (si existe)
  v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  
  -- Si no hay tenant_id, usar el demo
  IF v_tenant_id IS NULL THEN
    v_tenant_id := 'a0000000-0000-0000-0000-000000000001';
  END IF;

  -- Insertar perfil de usuario
  INSERT INTO users (id, tenant_id, email, full_name, status)
  VALUES (
    NEW.id,
    v_tenant_id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'active'
  )
  ON CONFLICT (id) DO NOTHING;

  -- Obtener rol por defecto (agent) para el tenant
  SELECT id INTO v_role_id
  FROM roles
  WHERE tenant_id = v_tenant_id AND name = 'agent'
  LIMIT 1;

  -- Si no existe rol agent, buscar viewer
  IF v_role_id IS NULL THEN
    SELECT id INTO v_role_id
    FROM roles
    WHERE tenant_id = v_tenant_id AND name = 'viewer'
    LIMIT 1;
  END IF;

  -- Asignar rol si existe
  IF v_role_id IS NOT NULL THEN
    INSERT INTO user_roles (user_id, role_id, tenant_id)
    VALUES (NEW.id, v_role_id, v_tenant_id)
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Crear trigger en auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =====================================================
-- PARTE 9: HABITACIONES PARA PROPIEDADES
-- =====================================================

-- Obtener IDs de propiedades y crear habitaciones
DO $$
DECLARE
  prop_luna UUID;
  prop_estrella UUID;
BEGIN
  -- Obtener ID de Residencia Luna
  SELECT id INTO prop_luna FROM properties 
  WHERE name = 'Residencia Luna' 
  AND tenant_id = 'a0000000-0000-0000-0000-000000000001'
  LIMIT 1;

  -- Obtener ID de Casa Estrella
  SELECT id INTO prop_estrella FROM properties 
  WHERE name = 'Casa Estrella' 
  AND tenant_id = 'a0000000-0000-0000-0000-000000000001'
  LIMIT 1;

  -- Insertar habitaciones para Luna
  IF prop_luna IS NOT NULL THEN
    INSERT INTO rooms (tenant_id, property_id, name, description, status, capacity, price, currency, amenities, room_type)
    VALUES
      ('a0000000-0000-0000-0000-000000000001', prop_luna, 'Habitación Premium 1', 'Habitación amplia con baño privado y balcón', 'available', 1, 15000, 'MXN', '["private_bathroom", "balcony", "desk", "closet"]'::jsonb, 'single'),
      ('a0000000-0000-0000-0000-000000000001', prop_luna, 'Habitación Premium 2', 'Habitación amplia con baño privado', 'occupied', 1, 14000, 'MXN', '["private_bathroom", "desk", "closet"]'::jsonb, 'single'),
      ('a0000000-0000-0000-0000-000000000001', prop_luna, 'Habitación Estándar 1', 'Habitación cómoda con baño compartido', 'available', 1, 10000, 'MXN', '["shared_bathroom", "desk", "closet"]'::jsonb, 'single'),
      ('a0000000-0000-0000-0000-000000000001', prop_luna, 'Habitación Estándar 2', 'Habitación cómoda con baño compartido', 'available', 1, 10000, 'MXN', '["shared_bathroom", "desk", "closet"]'::jsonb, 'single'),
      ('a0000000-0000-0000-0000-000000000001', prop_luna, 'Habitación Doble', 'Habitación para 2 personas con baño privado', 'available', 2, 9000, 'MXN', '["private_bathroom", "desk", "closet", "bunk_bed"]'::jsonb, 'double')
    ON CONFLICT DO NOTHING;
  END IF;

  -- Insertar habitaciones para Estrella
  IF prop_estrella IS NOT NULL THEN
    INSERT INTO rooms (tenant_id, property_id, name, description, status, capacity, price, currency, amenities, room_type)
    VALUES
      ('a0000000-0000-0000-0000-000000000001', prop_estrella, 'Suite Principal', 'La habitación más grande con baño privado', 'available', 1, 9000, 'MXN', '["private_bathroom", "desk", "closet", "view"]'::jsonb, 'suite'),
      ('a0000000-0000-0000-0000-000000000001', prop_estrella, 'Habitación Jardín', 'Con vista al jardín', 'available', 1, 7500, 'MXN', '["shared_bathroom", "desk", "closet", "garden_view"]'::jsonb, 'single'),
      ('a0000000-0000-0000-0000-000000000001', prop_estrella, 'Habitación Norte', 'Habitación fresca y tranquila', 'occupied', 1, 7000, 'MXN', '["shared_bathroom", "desk", "closet"]'::jsonb, 'single')
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- =====================================================
-- FIN DE SEED DATA
-- =====================================================

-- Mostrar resumen
DO $$
DECLARE
  v_tenants INTEGER;
  v_roles INTEGER;
  v_properties INTEGER;
  v_rooms INTEGER;
  v_leads INTEGER;
  v_deals INTEGER;
  v_plans INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_tenants FROM tenants;
  SELECT COUNT(*) INTO v_roles FROM roles;
  SELECT COUNT(*) INTO v_properties FROM properties;
  SELECT COUNT(*) INTO v_rooms FROM rooms;
  SELECT COUNT(*) INTO v_leads FROM leads;
  SELECT COUNT(*) INTO v_deals FROM deals;
  SELECT COUNT(*) INTO v_plans FROM plans;

  RAISE NOTICE '=== SEED DATA COMPLETADO ===';
  RAISE NOTICE 'Tenants: %', v_tenants;
  RAISE NOTICE 'Roles: %', v_roles;
  RAISE NOTICE 'Properties: %', v_properties;
  RAISE NOTICE 'Rooms: %', v_rooms;
  RAISE NOTICE 'Leads: %', v_leads;
  RAISE NOTICE 'Deals: %', v_deals;
  RAISE NOTICE 'Plans: %', v_plans;
  RAISE NOTICE '============================';
END $$;
