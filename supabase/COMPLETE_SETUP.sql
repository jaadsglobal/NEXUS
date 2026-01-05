-- =====================================================
-- MOON CRM - SCRIPT COMPLETO DE BASE DE DATOS SUPABASE
-- =====================================================
-- Este script crea toda la estructura de base de datos desde cero
-- Ejecutar en el SQL Editor de Supabase en orden
-- Fecha: Enero 2026
-- =====================================================

-- =====================================================
-- PARTE 1: EXTENSIONES Y TIPOS ENUM
-- =====================================================

-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- Para búsqueda fuzzy
CREATE EXTENSION IF NOT EXISTS "unaccent"; -- Para búsqueda sin acentos

-- Tipos ENUM para el sistema
DO $$ BEGIN
    CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended', 'pending');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE subscription_status AS ENUM ('active', 'past_due', 'canceled', 'trialing', 'incomplete');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE subscription_plan AS ENUM ('basic', 'grow', 'pro', 'enterprise');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE property_type AS ENUM ('apartment', 'house', 'room', 'studio', 'coliving');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE property_status AS ENUM ('available', 'occupied', 'maintenance', 'unavailable');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE room_status AS ENUM ('available', 'reserved', 'occupied', 'maintenance');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE lead_status AS ENUM ('new', 'contacted', 'qualified', 'touring', 'negotiating', 'won', 'lost');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE lead_source AS ENUM ('website', 'referral', 'social_media', 'email', 'phone', 'walk_in', 'partner', 'ads', 'organic');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE deal_stage AS ENUM ('open', 'negotiation', 'contract', 'deposit', 'closed_won', 'closed_lost');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded', 'disputed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_method AS ENUM ('card', 'ach', 'wire', 'cash', 'check', 'crypto', 'other');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE notification_type AS ENUM ('email', 'sms', 'push', 'in_app', 'webhook');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE activity_type AS ENUM ('call', 'email', 'meeting', 'note', 'task', 'tour', 'follow_up');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =====================================================
-- PARTE 2: TABLAS CORE (Tenants, Users, Roles)
-- =====================================================

-- Tabla de Tenants (Multi-tenant)
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  domains JSONB DEFAULT '[]'::jsonb,
  logo_url TEXT,
  branding JSONB DEFAULT '{
    "primaryColor": "#6366f1",
    "secondaryColor": "#8b5cf6",
    "logo": null,
    "favicon": null
  }'::jsonb,
  settings JSONB DEFAULT '{
    "plan": "basic",
    "features": {},
    "limits": {
      "seats": 10,
      "properties": 50,
      "leads_monthly": 100,
      "storage_gb": 5
    },
    "locale": "es",
    "timezone": "America/Mexico_City",
    "currency": "MXN",
    "date_format": "DD/MM/YYYY"
  }'::jsonb,
  billing_email TEXT,
  stripe_customer_id TEXT,
  is_active BOOLEAN DEFAULT true,
  trial_ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  deleted_at TIMESTAMPTZ
);

-- Índices para tenants
CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_domains ON tenants USING gin(domains);
CREATE INDEX IF NOT EXISTS idx_tenants_active ON tenants(is_active) WHERE is_active = true AND deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_tenants_stripe ON tenants(stripe_customer_id) WHERE stripe_customer_id IS NOT NULL;

-- Tabla de Usuarios (extiende auth.users)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  first_name TEXT,
  last_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  phone_verified BOOLEAN DEFAULT false,
  status user_status DEFAULT 'pending',
  preferences JSONB DEFAULT '{
    "notifications": {
      "email": true,
      "sms": false,
      "push": true
    },
    "language": "es",
    "theme": "light"
  }'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  kyc_status TEXT DEFAULT 'pending',
  kyc_verified_at TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  login_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  deleted_at TIMESTAMPTZ,
  CONSTRAINT unique_email_per_tenant UNIQUE (tenant_id, email)
);

-- Índices para users
CREATE INDEX IF NOT EXISTS idx_users_tenant ON users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_users_tenant_status ON users(tenant_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_users_full_name ON users USING gin(full_name gin_trgm_ops);

-- Tabla de Roles
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  display_name TEXT,
  description TEXT,
  permissions JSONB DEFAULT '[]'::jsonb,
  is_system BOOLEAN DEFAULT false,
  priority INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT unique_role_name_per_tenant UNIQUE (tenant_id, name)
);

CREATE INDEX IF NOT EXISTS idx_roles_tenant ON roles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_roles_name ON roles(name);

-- Tabla de User Roles (many-to-many)
CREATE TABLE IF NOT EXISTS user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES users(id),
  assigned_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, role_id, tenant_id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_tenant ON user_roles(tenant_id);

-- =====================================================
-- PARTE 3: TABLAS DE NEGOCIO (Properties, Rooms)
-- =====================================================

-- Tabla de Propiedades
CREATE TABLE IF NOT EXISTS properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  owner_id UUID REFERENCES users(id),
  
  -- Información básica
  name TEXT NOT NULL,
  description TEXT,
  property_type property_type NOT NULL DEFAULT 'apartment',
  status property_status DEFAULT 'available',
  
  -- Ubicación
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT,
  country TEXT DEFAULT 'MX',
  neighborhood TEXT,
  latitude NUMERIC(10, 8),
  longitude NUMERIC(11, 8),
  google_place_id TEXT,
  
  -- Precios
  price_min NUMERIC(12, 2),
  price_max NUMERIC(12, 2),
  currency TEXT DEFAULT 'MXN',
  price_per_unit TEXT DEFAULT 'month', -- 'month', 'week', 'day', 'year'
  
  -- Detalles
  total_rooms INTEGER DEFAULT 1,
  available_rooms INTEGER DEFAULT 1,
  bathrooms INTEGER DEFAULT 1,
  area_sqm NUMERIC(10, 2),
  year_built INTEGER,
  
  -- Características
  amenities JSONB DEFAULT '[]'::jsonb,
  house_rules JSONB DEFAULT '[]'::jsonb,
  included_services JSONB DEFAULT '[]'::jsonb,
  nearby_places JSONB DEFAULT '[]'::jsonb,
  
  -- Media
  images JSONB DEFAULT '[]'::jsonb,
  videos JSONB DEFAULT '[]'::jsonb,
  virtual_tour_url TEXT,
  documents JSONB DEFAULT '[]'::jsonb,
  
  -- Integración externa
  external_id TEXT,
  external_source TEXT,
  external_url TEXT,
  last_sync_at TIMESTAMPTZ,
  
  -- SEO y Marketing
  seo_title TEXT,
  seo_description TEXT,
  slug TEXT,
  
  -- Estado
  is_featured BOOLEAN DEFAULT false,
  is_public BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMPTZ,
  verified_by UUID,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  deleted_at TIMESTAMPTZ
);

-- Índices para properties
CREATE INDEX IF NOT EXISTS idx_properties_tenant ON properties(tenant_id);
CREATE INDEX IF NOT EXISTS idx_properties_owner ON properties(owner_id);
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_properties_type ON properties(property_type);
CREATE INDEX IF NOT EXISTS idx_properties_city ON properties(city);
CREATE INDEX IF NOT EXISTS idx_properties_location ON properties(city, state);
CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(price_min, price_max);
CREATE INDEX IF NOT EXISTS idx_properties_featured ON properties(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_properties_public ON properties(is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_properties_name ON properties USING gin(name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_properties_geo ON properties(latitude, longitude) WHERE latitude IS NOT NULL;

-- Tabla de Habitaciones
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  
  name TEXT NOT NULL,
  description TEXT,
  status room_status DEFAULT 'available',
  
  -- Detalles
  capacity INTEGER DEFAULT 1,
  occupied_by INTEGER DEFAULT 0,
  floor_number INTEGER,
  room_number TEXT,
  room_type TEXT, -- 'single', 'double', 'suite', 'shared'
  
  -- Dimensiones
  area_sqm NUMERIC(10, 2),
  dimensions JSONB DEFAULT '{}'::jsonb,
  
  -- Precios
  price NUMERIC(12, 2),
  deposit NUMERIC(12, 2),
  currency TEXT DEFAULT 'MXN',
  
  -- Características
  amenities JSONB DEFAULT '[]'::jsonb,
  furniture JSONB DEFAULT '[]'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  
  -- Disponibilidad
  available_from DATE,
  available_until DATE,
  min_stay_months INTEGER DEFAULT 1,
  max_stay_months INTEGER,
  
  -- Estado
  is_featured BOOLEAN DEFAULT false,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_rooms_tenant ON rooms(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rooms_property ON rooms(property_id);
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_rooms_available ON rooms(status, available_from) WHERE status = 'available';
CREATE INDEX IF NOT EXISTS idx_rooms_price ON rooms(price);

-- Tabla de favoritos/asignaciones usuario-propiedad
CREATE TABLE IF NOT EXISTS users_properties (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  relationship_type TEXT DEFAULT 'favorite', -- 'favorite', 'assigned', 'interested', 'viewed'
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, property_id, tenant_id)
);

CREATE INDEX IF NOT EXISTS idx_users_properties_user ON users_properties(user_id);
CREATE INDEX IF NOT EXISTS idx_users_properties_property ON users_properties(property_id);

-- =====================================================
-- PARTE 4: LEADS & PIPELINE
-- =====================================================

-- Tabla de Leads
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Contacto
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  phone_secondary TEXT,
  
  -- Estado y origen
  status lead_status DEFAULT 'new',
  source lead_source DEFAULT 'website',
  source_campaign TEXT,
  source_medium TEXT,
  utm_params JSONB DEFAULT '{}'::jsonb,
  
  -- Scoring
  score INTEGER DEFAULT 0,
  score_breakdown JSONB DEFAULT '{}'::jsonb,
  
  -- Asignación
  assigned_to UUID REFERENCES users(id),
  assigned_at TIMESTAMPTZ,
  
  -- Interés
  property_id UUID REFERENCES properties(id),
  room_id UUID REFERENCES rooms(id),
  interested_property_types JSONB DEFAULT '[]'::jsonb,
  interested_locations JSONB DEFAULT '[]'::jsonb,
  
  -- Presupuesto
  budget_min NUMERIC(12, 2),
  budget_max NUMERIC(12, 2),
  currency TEXT DEFAULT 'MXN',
  
  -- Timing
  move_in_date DATE,
  move_in_flexibility TEXT, -- 'exact', 'flexible_week', 'flexible_month'
  stay_duration_months INTEGER,
  
  -- Información adicional
  occupation TEXT,
  company TEXT,
  nationality TEXT,
  age INTEGER,
  has_pets BOOLEAN DEFAULT false,
  pets_description TEXT,
  smoker BOOLEAN DEFAULT false,
  
  -- Notas y comunicación
  notes TEXT,
  internal_notes TEXT,
  last_contact_method TEXT,
  
  -- Survey/Encuesta de matching
  survey_responses JSONB DEFAULT '{}'::jsonb,
  lifestyle_preferences JSONB DEFAULT '{}'::jsonb,
  
  -- Tiempos de respuesta
  first_contact_at TIMESTAMPTZ,
  last_contact_at TIMESTAMPTZ,
  next_follow_up_at TIMESTAMPTZ,
  response_time_seconds INTEGER,
  
  -- Conversión
  converted_at TIMESTAMPTZ,
  converted_to_deal_id UUID,
  lost_reason TEXT,
  lost_at TIMESTAMPTZ,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  tags JSONB DEFAULT '[]'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_leads_tenant ON leads(tenant_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_leads_assigned ON leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_leads_source ON leads(source);
CREATE INDEX IF NOT EXISTS idx_leads_score ON leads(score DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_follow_up ON leads(next_follow_up_at) WHERE next_follow_up_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_leads_name ON leads USING gin((first_name || ' ' || last_name) gin_trgm_ops);

-- Historial de leads (cambios de estado)
CREATE TABLE IF NOT EXISTS leads_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  
  field_changed TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  changed_by UUID REFERENCES users(id),
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leads_history_lead ON leads_history(lead_id);
CREATE INDEX IF NOT EXISTS idx_leads_history_tenant ON leads_history(tenant_id);
CREATE INDEX IF NOT EXISTS idx_leads_history_created ON leads_history(created_at DESC);

-- =====================================================
-- PARTE 5: DEALS (Oportunidades de Negocio)
-- =====================================================

CREATE TABLE IF NOT EXISTS deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES leads(id),
  
  -- Info básica
  title TEXT NOT NULL,
  description TEXT,
  stage deal_stage DEFAULT 'open',
  
  -- Valor
  value NUMERIC(12, 2) NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'MXN',
  probability INTEGER DEFAULT 50, -- 0-100
  weighted_value NUMERIC(12, 2) GENERATED ALWAYS AS (value * probability / 100) STORED,
  
  -- Fechas de cierre
  expected_close_date DATE,
  actual_close_date DATE,
  
  -- Propiedad/Habitación
  property_id UUID REFERENCES properties(id),
  room_id UUID REFERENCES rooms(id),
  
  -- Asignación
  assigned_to UUID REFERENCES users(id),
  
  -- Contrato
  contract_start_date DATE,
  contract_end_date DATE,
  contract_url TEXT,
  contract_signed_at TIMESTAMPTZ,
  deposit_amount NUMERIC(12, 2),
  deposit_paid_at TIMESTAMPTZ,
  
  -- Comisiones
  commission_percentage NUMERIC(5, 2),
  commission_amount NUMERIC(12, 2),
  
  -- Pipeline
  days_in_stage INTEGER DEFAULT 0,
  stage_entered_at TIMESTAMPTZ DEFAULT now(),
  
  -- Razón de pérdida/ganancia
  close_reason TEXT,
  competitor_name TEXT,
  
  -- Notas
  notes TEXT,
  internal_notes TEXT,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  tags JSONB DEFAULT '[]'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_deals_tenant ON deals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_deals_lead ON deals(lead_id);
CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(tenant_id, stage);
CREATE INDEX IF NOT EXISTS idx_deals_assigned ON deals(assigned_to);
CREATE INDEX IF NOT EXISTS idx_deals_property ON deals(property_id);
CREATE INDEX IF NOT EXISTS idx_deals_value ON deals(value DESC);
CREATE INDEX IF NOT EXISTS idx_deals_close_date ON deals(expected_close_date);
CREATE INDEX IF NOT EXISTS idx_deals_created ON deals(tenant_id, created_at DESC);

-- Historial de deals
CREATE TABLE IF NOT EXISTS deals_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
  
  field_changed TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  changed_by UUID REFERENCES users(id),
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_deals_history_deal ON deals_history(deal_id);
CREATE INDEX IF NOT EXISTS idx_deals_history_created ON deals_history(created_at DESC);

-- =====================================================
-- PARTE 6: MATCHING & IA
-- =====================================================

CREATE TABLE IF NOT EXISTS matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Entidades a matchear
  user_id UUID REFERENCES users(id),
  lead_id UUID REFERENCES leads(id),
  target_user_id UUID REFERENCES users(id),
  property_id UUID REFERENCES properties(id),
  room_id UUID REFERENCES rooms(id),
  
  -- Score y análisis
  score NUMERIC(5, 2) NOT NULL DEFAULT 0, -- 0-100
  confidence NUMERIC(5, 2), -- Confianza del algoritmo
  algorithm_version TEXT DEFAULT 'v1.0',
  
  -- Desglose de factores
  factors JSONB DEFAULT '{}'::jsonb,
  -- Ejemplo: {"budget": 0.9, "location": 0.8, "lifestyle": 0.7, "amenities": 0.85}
  
  -- Explicación en lenguaje natural
  explanation TEXT,
  highlights JSONB DEFAULT '[]'::jsonb, -- Puntos positivos
  concerns JSONB DEFAULT '[]'::jsonb, -- Puntos a considerar
  
  -- Estado
  status TEXT DEFAULT 'pending', -- 'pending', 'viewed', 'accepted', 'rejected', 'expired'
  viewed_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES users(id),
  accepted_at TIMESTAMPTZ,
  rejected_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  -- Feedback
  user_rating INTEGER, -- 1-5
  user_feedback TEXT,
  
  -- Expiración
  expires_at TIMESTAMPTZ,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_matches_tenant ON matches(tenant_id);
CREATE INDEX IF NOT EXISTS idx_matches_user ON matches(user_id);
CREATE INDEX IF NOT EXISTS idx_matches_lead ON matches(lead_id);
CREATE INDEX IF NOT EXISTS idx_matches_property ON matches(property_id);
CREATE INDEX IF NOT EXISTS idx_matches_score ON matches(score DESC);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_matches_created ON matches(created_at DESC);

-- =====================================================
-- PARTE 7: ACTIVIDADES & COMUNICACIÓN
-- =====================================================

-- Actividades (llamadas, emails, reuniones, tareas)
CREATE TABLE IF NOT EXISTS activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Tipo y estado
  activity_type activity_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending', -- 'pending', 'completed', 'canceled'
  priority TEXT DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
  
  -- Entidades relacionadas
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  property_id UUID REFERENCES properties(id),
  user_id UUID REFERENCES users(id),
  
  -- Asignación
  assigned_to UUID REFERENCES users(id),
  
  -- Timing
  scheduled_at TIMESTAMPTZ,
  due_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  duration_minutes INTEGER,
  
  -- Resultado
  outcome TEXT,
  outcome_notes TEXT,
  
  -- Recordatorios
  reminder_at TIMESTAMPTZ,
  reminder_sent BOOLEAN DEFAULT false,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_activities_tenant ON activities(tenant_id);
CREATE INDEX IF NOT EXISTS idx_activities_lead ON activities(lead_id);
CREATE INDEX IF NOT EXISTS idx_activities_deal ON activities(deal_id);
CREATE INDEX IF NOT EXISTS idx_activities_assigned ON activities(assigned_to);
CREATE INDEX IF NOT EXISTS idx_activities_type ON activities(activity_type);
CREATE INDEX IF NOT EXISTS idx_activities_status ON activities(status);
CREATE INDEX IF NOT EXISTS idx_activities_due ON activities(due_at) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_activities_scheduled ON activities(scheduled_at);

-- Notas rápidas
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  content TEXT NOT NULL,
  is_pinned BOOLEAN DEFAULT false,
  
  -- Entidades relacionadas
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  
  -- Menciones (@usuario)
  mentions JSONB DEFAULT '[]'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_notes_tenant ON notes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_notes_lead ON notes(lead_id);
CREATE INDEX IF NOT EXISTS idx_notes_deal ON notes(deal_id);
CREATE INDEX IF NOT EXISTS idx_notes_property ON notes(property_id);
CREATE INDEX IF NOT EXISTS idx_notes_created ON notes(created_at DESC);

-- =====================================================
-- PARTE 8: PAGOS & SUSCRIPCIONES
-- =====================================================

-- Planes de suscripción
CREATE TABLE IF NOT EXISTS plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plan_type TEXT UNIQUE NOT NULL, -- 'starter', 'professional', 'enterprise'
  name TEXT NOT NULL,
  description TEXT,
  
  -- Precios
  price_monthly NUMERIC(12, 2) NOT NULL,
  price_yearly NUMERIC(12, 2),
  currency TEXT DEFAULT 'USD',
  
  -- Stripe
  stripe_price_id_monthly TEXT,
  stripe_price_id_yearly TEXT,
  stripe_product_id TEXT,
  
  -- Límites
  seats_limit INTEGER DEFAULT 3,
  properties_limit INTEGER DEFAULT 25,
  leads_monthly_limit INTEGER DEFAULT 50,
  storage_gb INTEGER DEFAULT 5,
  
  -- Features
  features JSONB DEFAULT '{
    "dashboard": true,
    "leads": true,
    "properties": true,
    "deals": true,
    "matching": false,
    "reports": "basic",
    "integrations": false,
    "api_access": false,
    "whitelabel": false,
    "priority_support": false
  }'::jsonb,
  
  -- Estado
  is_active BOOLEAN DEFAULT true,
  is_popular BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_plans_type ON plans(plan_type);
CREATE INDEX IF NOT EXISTS idx_plans_active ON plans(is_active) WHERE is_active = true;

-- Suscripciones
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES plans(id),
  
  -- Estado
  status subscription_status DEFAULT 'trialing',
  
  -- Billing
  billing_cycle TEXT DEFAULT 'monthly', -- 'monthly', 'yearly'
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  
  -- Límites actuales (pueden override del plan)
  seats_limit INTEGER,
  properties_limit INTEGER,
  leads_monthly_limit INTEGER,
  storage_gb INTEGER,
  features_override JSONB DEFAULT '{}'::jsonb,
  
  -- Stripe
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  stripe_payment_method_id TEXT,
  
  -- Periodos
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  
  -- Cancelación
  cancel_at TIMESTAMPTZ,
  canceled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  ended_at TIMESTAMPTZ,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_tenant ON subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe ON subscriptions(stripe_subscription_id);

-- Pagos
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES subscriptions(id),
  
  -- Contexto del pago
  user_id UUID REFERENCES users(id),
  deal_id UUID REFERENCES deals(id),
  
  -- Detalles
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  status payment_status DEFAULT 'pending',
  payment_method payment_method DEFAULT 'card',
  
  -- Stripe
  stripe_payment_intent_id TEXT,
  stripe_charge_id TEXT,
  stripe_invoice_id TEXT,
  
  -- Tipo
  payment_type TEXT DEFAULT 'subscription', -- 'subscription', 'rent', 'deposit', 'one_time'
  
  -- Info adicional
  description TEXT,
  receipt_url TEXT,
  invoice_url TEXT,
  
  -- Timing
  due_date DATE,
  paid_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ,
  refund_amount NUMERIC(12, 2),
  
  -- Errores
  failure_code TEXT,
  failure_message TEXT,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_tenant ON payments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_payments_subscription ON payments(subscription_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_stripe ON payments(stripe_payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_payments_created ON payments(created_at DESC);

-- =====================================================
-- PARTE 9: EVENTOS, CALENDARIO & TOURS
-- =====================================================

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Info básica
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL, -- 'tour', 'meeting', 'showing', 'signing', 'move_in', 'move_out'
  status TEXT DEFAULT 'scheduled', -- 'scheduled', 'confirmed', 'in_progress', 'completed', 'canceled', 'no_show'
  
  -- Entidades relacionadas
  lead_id UUID REFERENCES leads(id),
  deal_id UUID REFERENCES deals(id),
  property_id UUID REFERENCES properties(id),
  room_id UUID REFERENCES rooms(id),
  
  -- Participantes
  organizer_id UUID REFERENCES users(id),
  attendees JSONB DEFAULT '[]'::jsonb,
  -- Formato: [{"user_id": "...", "status": "accepted", "email": "..."}]
  
  -- Timing
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  all_day BOOLEAN DEFAULT false,
  timezone TEXT DEFAULT 'America/Mexico_City',
  
  -- Ubicación
  location TEXT,
  location_type TEXT DEFAULT 'in_person', -- 'in_person', 'virtual', 'phone'
  meeting_url TEXT,
  
  -- Recordatorios
  reminders JSONB DEFAULT '[{"minutes_before": 60, "type": "email"}]'::jsonb,
  
  -- Recurrencia
  is_recurring BOOLEAN DEFAULT false,
  recurrence_rule TEXT, -- RFC 5545 RRULE
  parent_event_id UUID REFERENCES events(id),
  
  -- Notas
  notes TEXT,
  internal_notes TEXT,
  
  -- Resultado
  outcome TEXT,
  outcome_notes TEXT,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_events_tenant ON events(tenant_id);
CREATE INDEX IF NOT EXISTS idx_events_lead ON events(lead_id);
CREATE INDEX IF NOT EXISTS idx_events_deal ON events(deal_id);
CREATE INDEX IF NOT EXISTS idx_events_property ON events(property_id);
CREATE INDEX IF NOT EXISTS idx_events_organizer ON events(organizer_id);
CREATE INDEX IF NOT EXISTS idx_events_start ON events(start_at);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type);

-- =====================================================
-- PARTE 10: INTEGRACIONES & WEBHOOKS
-- =====================================================

CREATE TABLE IF NOT EXISTS integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Info básica
  name TEXT NOT NULL,
  provider TEXT NOT NULL, -- 'inmuebles24', 'vivanuncios', 'stripe', 'whatsapp', 'zapier', etc.
  
  -- Estado
  is_active BOOLEAN DEFAULT true,
  status TEXT DEFAULT 'pending', -- 'pending', 'connected', 'error', 'disconnected'
  
  -- Credenciales (encriptadas)
  credentials JSONB DEFAULT '{}'::jsonb,
  
  -- Configuración
  config JSONB DEFAULT '{}'::jsonb,
  
  -- Sync
  last_sync_at TIMESTAMPTZ,
  last_sync_status TEXT,
  last_sync_error TEXT,
  sync_frequency_minutes INTEGER DEFAULT 60,
  
  -- Stats
  total_synced INTEGER DEFAULT 0,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_integrations_tenant ON integrations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_integrations_provider ON integrations(provider);
CREATE INDEX IF NOT EXISTS idx_integrations_active ON integrations(is_active);

-- Webhooks entrantes
CREATE TABLE IF NOT EXISTS webhooks_incoming (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id),
  
  -- Origen
  source TEXT NOT NULL,
  event_type TEXT NOT NULL,
  
  -- Payload
  headers JSONB DEFAULT '{}'::jsonb,
  payload JSONB NOT NULL,
  
  -- Procesamiento
  status TEXT DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
  processed_at TIMESTAMPTZ,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  
  -- Respuesta
  response_status INTEGER,
  response_body TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webhooks_incoming_tenant ON webhooks_incoming(tenant_id);
CREATE INDEX IF NOT EXISTS idx_webhooks_incoming_source ON webhooks_incoming(source);
CREATE INDEX IF NOT EXISTS idx_webhooks_incoming_status ON webhooks_incoming(status);
CREATE INDEX IF NOT EXISTS idx_webhooks_incoming_created ON webhooks_incoming(created_at DESC);

-- Webhooks salientes (configuración)
CREATE TABLE IF NOT EXISTS webhooks_outgoing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  secret TEXT,
  
  -- Eventos a enviar
  events JSONB DEFAULT '["lead.created", "deal.won"]'::jsonb,
  
  -- Estado
  is_active BOOLEAN DEFAULT true,
  
  -- Stats
  last_triggered_at TIMESTAMPTZ,
  success_count INTEGER DEFAULT 0,
  failure_count INTEGER DEFAULT 0,
  
  -- Metadata
  headers JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_webhooks_outgoing_tenant ON webhooks_outgoing(tenant_id);
CREATE INDEX IF NOT EXISTS idx_webhooks_outgoing_active ON webhooks_outgoing(is_active);

-- =====================================================
-- PARTE 11: NOTIFICACIONES
-- =====================================================

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Contenido
  title TEXT NOT NULL,
  body TEXT,
  type notification_type DEFAULT 'in_app',
  category TEXT DEFAULT 'general', -- 'lead', 'deal', 'task', 'system', 'payment'
  
  -- Estado
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  
  -- Entidades relacionadas
  entity_type TEXT, -- 'lead', 'deal', 'property', 'task'
  entity_id UUID,
  action_url TEXT,
  
  -- Envío
  sent_at TIMESTAMPTZ,
  delivery_status TEXT DEFAULT 'pending', -- 'pending', 'sent', 'delivered', 'failed'
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_tenant ON notifications(tenant_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_notifications_created ON notifications(created_at DESC);

-- =====================================================
-- PARTE 12: AUDIT LOGS & COMPLIANCE
-- =====================================================

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id),
  
  -- Actor
  user_id UUID REFERENCES users(id),
  user_email TEXT,
  ip_address INET,
  user_agent TEXT,
  
  -- Acción
  action TEXT NOT NULL, -- 'create', 'update', 'delete', 'login', 'logout', 'export', 'view'
  resource_type TEXT NOT NULL, -- 'lead', 'deal', 'property', 'user', etc.
  resource_id UUID,
  
  -- Cambios
  old_values JSONB,
  new_values JSONB,
  changes JSONB, -- Solo los campos que cambiaron
  
  -- Contexto
  description TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_tenant ON audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);

-- Partición por mes para audit_logs (mejor rendimiento)
-- CREATE INDEX IF NOT EXISTS idx_audit_created_month ON audit_logs(date_trunc('month', created_at));

-- =====================================================
-- PARTE 13: REPORTES & ANALYTICS
-- =====================================================

-- Métricas diarias (pre-calculadas para dashboards rápidos)
CREATE TABLE IF NOT EXISTS daily_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  
  -- Leads
  leads_new INTEGER DEFAULT 0,
  leads_contacted INTEGER DEFAULT 0,
  leads_qualified INTEGER DEFAULT 0,
  leads_won INTEGER DEFAULT 0,
  leads_lost INTEGER DEFAULT 0,
  
  -- Deals
  deals_created INTEGER DEFAULT 0,
  deals_won INTEGER DEFAULT 0,
  deals_lost INTEGER DEFAULT 0,
  deals_value_total NUMERIC(12, 2) DEFAULT 0,
  deals_value_won NUMERIC(12, 2) DEFAULT 0,
  
  -- Properties
  properties_active INTEGER DEFAULT 0,
  properties_new INTEGER DEFAULT 0,
  rooms_available INTEGER DEFAULT 0,
  rooms_occupied INTEGER DEFAULT 0,
  
  -- Activities
  calls_made INTEGER DEFAULT 0,
  emails_sent INTEGER DEFAULT 0,
  tours_scheduled INTEGER DEFAULT 0,
  tours_completed INTEGER DEFAULT 0,
  
  -- Tiempos
  avg_response_time_seconds INTEGER,
  avg_time_to_close_days INTEGER,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  CONSTRAINT unique_daily_metrics UNIQUE (tenant_id, date)
);

CREATE INDEX IF NOT EXISTS idx_daily_metrics_tenant ON daily_metrics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_daily_metrics_date ON daily_metrics(date DESC);

-- =====================================================
-- PARTE 14: FUNCIONES HELPER PARA RLS
-- =====================================================

-- Obtener tenant_id del JWT
CREATE OR REPLACE FUNCTION get_tenant_id()
RETURNS UUID AS $$
  SELECT COALESCE(
    (current_setting('request.jwt.claims', true)::jsonb->>'tenant_id')::UUID,
    NULL
  );
$$ LANGUAGE SQL STABLE;

-- Verificar si usuario es miembro del tenant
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

-- Verificar si usuario tiene rol específico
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

-- Verificar si usuario tiene alguno de los roles
CREATE OR REPLACE FUNCTION has_any_role(p_user_id UUID, p_tenant_id UUID, p_role_names TEXT[])
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id
      AND ur.tenant_id = p_tenant_id
      AND r.name = ANY(p_role_names)
      AND (ur.expires_at IS NULL OR ur.expires_at > now())
  );
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Obtener roles del usuario
CREATE OR REPLACE FUNCTION get_user_roles(p_user_id UUID, p_tenant_id UUID)
RETURNS TABLE(role_name TEXT, permissions JSONB) AS $$
  SELECT r.name, r.permissions
  FROM user_roles ur
  JOIN roles r ON r.id = ur.role_id
  WHERE ur.user_id = p_user_id
    AND ur.tenant_id = p_tenant_id
    AND (ur.expires_at IS NULL OR ur.expires_at > now());
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Verificar si usuario tiene permiso específico
CREATE OR REPLACE FUNCTION has_permission(p_user_id UUID, p_tenant_id UUID, p_permission TEXT)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id
      AND ur.tenant_id = p_tenant_id
      AND (ur.expires_at IS NULL OR ur.expires_at > now())
      AND r.permissions @> to_jsonb(p_permission)
  );
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- =====================================================
-- PARTE 15: TRIGGERS PARA UPDATED_AT
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger a todas las tablas con updated_at
DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN 
    SELECT table_name 
    FROM information_schema.columns 
    WHERE column_name = 'updated_at' 
      AND table_schema = 'public'
  LOOP
    EXECUTE format('
      DROP TRIGGER IF EXISTS set_updated_at ON %I;
      CREATE TRIGGER set_updated_at
        BEFORE UPDATE ON %I
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    ', t, t);
  END LOOP;
END $$;

-- =====================================================
-- PARTE 16: TRIGGERS PARA AUDIT LOG
-- =====================================================

CREATE OR REPLACE FUNCTION log_changes()
RETURNS TRIGGER AS $$
DECLARE
  old_data JSONB;
  new_data JSONB;
  changes_data JSONB;
BEGIN
  IF TG_OP = 'DELETE' THEN
    old_data := to_jsonb(OLD);
    INSERT INTO audit_logs (tenant_id, user_id, action, resource_type, resource_id, old_values)
    VALUES (OLD.tenant_id, auth.uid(), 'delete', TG_TABLE_NAME, OLD.id, old_data);
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    old_data := to_jsonb(OLD);
    new_data := to_jsonb(NEW);
    -- Calcular solo los cambios
    SELECT jsonb_object_agg(key, value) INTO changes_data
    FROM jsonb_each(new_data)
    WHERE value IS DISTINCT FROM (old_data -> key);
    
    IF changes_data IS NOT NULL AND changes_data != '{}' THEN
      INSERT INTO audit_logs (tenant_id, user_id, action, resource_type, resource_id, old_values, new_values, changes)
      VALUES (NEW.tenant_id, auth.uid(), 'update', TG_TABLE_NAME, NEW.id, old_data, new_data, changes_data);
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'INSERT' THEN
    new_data := to_jsonb(NEW);
    INSERT INTO audit_logs (tenant_id, user_id, action, resource_type, resource_id, new_values)
    VALUES (NEW.tenant_id, auth.uid(), 'create', TG_TABLE_NAME, NEW.id, new_data);
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aplicar audit log a tablas principales
CREATE TRIGGER audit_leads AFTER INSERT OR UPDATE OR DELETE ON leads
  FOR EACH ROW EXECUTE FUNCTION log_changes();

CREATE TRIGGER audit_deals AFTER INSERT OR UPDATE OR DELETE ON deals
  FOR EACH ROW EXECUTE FUNCTION log_changes();

CREATE TRIGGER audit_properties AFTER INSERT OR UPDATE OR DELETE ON properties
  FOR EACH ROW EXECUTE FUNCTION log_changes();

-- =====================================================
-- PARTE 17: TRIGGER PARA HISTORIAL DE LEADS
-- =====================================================

CREATE OR REPLACE FUNCTION track_lead_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- Registrar cambio de estado
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO leads_history (tenant_id, lead_id, field_changed, old_value, new_value, changed_by)
    VALUES (NEW.tenant_id, NEW.id, 'status', OLD.status::TEXT, NEW.status::TEXT, auth.uid());
  END IF;
  
  -- Registrar cambio de asignación
  IF OLD.assigned_to IS DISTINCT FROM NEW.assigned_to THEN
    INSERT INTO leads_history (tenant_id, lead_id, field_changed, old_value, new_value, changed_by)
    VALUES (NEW.tenant_id, NEW.id, 'assigned_to', OLD.assigned_to::TEXT, NEW.assigned_to::TEXT, auth.uid());
  END IF;
  
  -- Registrar cambio de score
  IF OLD.score IS DISTINCT FROM NEW.score THEN
    INSERT INTO leads_history (tenant_id, lead_id, field_changed, old_value, new_value, changed_by)
    VALUES (NEW.tenant_id, NEW.id, 'score', OLD.score::TEXT, NEW.score::TEXT, auth.uid());
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER track_lead_changes_trigger
  AFTER UPDATE ON leads
  FOR EACH ROW
  EXECUTE FUNCTION track_lead_changes();

-- =====================================================
-- PARTE 18: TRIGGER PARA HISTORIAL DE DEALS
-- =====================================================

CREATE OR REPLACE FUNCTION track_deal_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- Registrar cambio de stage
  IF OLD.stage IS DISTINCT FROM NEW.stage THEN
    INSERT INTO deals_history (tenant_id, deal_id, field_changed, old_value, new_value, changed_by)
    VALUES (NEW.tenant_id, NEW.id, 'stage', OLD.stage::TEXT, NEW.stage::TEXT, auth.uid());
    
    -- Actualizar stage_entered_at
    NEW.stage_entered_at := now();
    NEW.days_in_stage := 0;
  END IF;
  
  -- Registrar cambio de valor
  IF OLD.value IS DISTINCT FROM NEW.value THEN
    INSERT INTO deals_history (tenant_id, deal_id, field_changed, old_value, new_value, changed_by)
    VALUES (NEW.tenant_id, NEW.id, 'value', OLD.value::TEXT, NEW.value::TEXT, auth.uid());
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER track_deal_changes_trigger
  AFTER UPDATE ON deals
  FOR EACH ROW
  EXECUTE FUNCTION track_deal_changes();

-- =====================================================
-- PARTE 19: TRIGGER PARA ACTUALIZAR CONTADORES DE PROPIEDAD
-- =====================================================

CREATE OR REPLACE FUNCTION update_property_room_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE properties 
    SET 
      total_rooms = (SELECT COUNT(*) FROM rooms WHERE property_id = NEW.property_id AND deleted_at IS NULL),
      available_rooms = (SELECT COUNT(*) FROM rooms WHERE property_id = NEW.property_id AND status = 'available' AND deleted_at IS NULL),
      updated_at = now()
    WHERE id = NEW.property_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE properties 
    SET 
      total_rooms = (SELECT COUNT(*) FROM rooms WHERE property_id = OLD.property_id AND deleted_at IS NULL),
      available_rooms = (SELECT COUNT(*) FROM rooms WHERE property_id = OLD.property_id AND status = 'available' AND deleted_at IS NULL),
      updated_at = now()
    WHERE id = OLD.property_id;
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER update_property_room_counts_trigger
  AFTER INSERT OR UPDATE OR DELETE ON rooms
  FOR EACH ROW
  EXECUTE FUNCTION update_property_room_counts();

-- =====================================================
-- FIN DEL SCRIPT DE ESTRUCTURA DE BASE DE DATOS
-- =====================================================
