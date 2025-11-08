-- Migration: create_business_tables_properties_leads_deals
-- Created at: 1762294407

-- ==============================================
-- ENUMS FOR BUSINESS TABLES
-- ==============================================

CREATE TYPE property_type AS ENUM ('apartment', 'house', 'room', 'studio', 'coliving');
CREATE TYPE property_status AS ENUM ('available', 'occupied', 'maintenance', 'unavailable');
CREATE TYPE room_status AS ENUM ('available', 'reserved', 'occupied', 'maintenance');
CREATE TYPE lead_status AS ENUM ('new', 'contacted', 'qualified', 'converted', 'lost');
CREATE TYPE lead_source AS ENUM ('website', 'referral', 'social_media', 'email', 'phone', 'walk_in', 'partner');
CREATE TYPE deal_stage AS ENUM ('open', 'negotiation', 'contract', 'closed_won', 'closed_lost');
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded', 'disputed');
CREATE TYPE payment_method AS ENUM ('card', 'ach', 'wire', 'cash', 'check', 'other');

-- ==============================================
-- PROPERTIES & ROOMS
-- ==============================================

-- Properties table
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  owner_id UUID,
  name TEXT NOT NULL,
  description TEXT,
  property_type property_type NOT NULL,
  status property_status DEFAULT 'available',
  
  -- Location
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT DEFAULT 'US',
  latitude NUMERIC(10, 8),
  longitude NUMERIC(11, 8),
  
  -- Pricing
  price_min NUMERIC(12, 2),
  price_max NUMERIC(12, 2),
  currency TEXT DEFAULT 'USD',
  
  -- Details
  total_rooms INTEGER DEFAULT 0,
  available_rooms INTEGER DEFAULT 0,
  amenities JSONB DEFAULT '[]'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  documents JSONB DEFAULT '[]'::jsonb,
  
  -- External Integration
  external_id TEXT,
  external_source TEXT,
  last_sync_at TIMESTAMPTZ,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  is_featured BOOLEAN DEFAULT false,
  is_public BOOLEAN DEFAULT true,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  deleted_at TIMESTAMPTZ
);

-- Indexes for properties
CREATE INDEX idx_properties_tenant ON properties(tenant_id);
CREATE INDEX idx_properties_owner ON properties(owner_id);
CREATE INDEX idx_properties_status ON properties(tenant_id, status);
CREATE INDEX idx_properties_type ON properties(property_type);
CREATE INDEX idx_properties_location ON properties(city, state);
CREATE INDEX idx_properties_external ON properties(external_id, external_source);
CREATE INDEX idx_properties_featured ON properties(is_featured) WHERE is_featured = true;

-- Rooms table
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  property_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  status room_status DEFAULT 'available',
  
  -- Details
  capacity INTEGER DEFAULT 1,
  occupied_by INTEGER DEFAULT 0,
  floor_number INTEGER,
  room_number TEXT,
  
  -- Pricing
  price NUMERIC(12, 2),
  currency TEXT DEFAULT 'USD',
  
  -- Features
  amenities JSONB DEFAULT '[]'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  dimensions JSONB DEFAULT '{}'::jsonb,
  
  -- Availability
  available_from DATE,
  available_until DATE,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  deleted_at TIMESTAMPTZ
);

-- Indexes for rooms
CREATE INDEX idx_rooms_tenant ON rooms(tenant_id);
CREATE INDEX idx_rooms_property ON rooms(property_id);
CREATE INDEX idx_rooms_status ON rooms(tenant_id, status);
CREATE INDEX idx_rooms_available ON rooms(status) WHERE status = 'available';

-- Users Properties (favorites/assignments)
CREATE TABLE users_properties (
  user_id UUID NOT NULL,
  property_id UUID NOT NULL,
  tenant_id UUID NOT NULL,
  relationship_type TEXT DEFAULT 'favorite',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, property_id, tenant_id)
);

CREATE INDEX idx_users_properties_user ON users_properties(user_id);
CREATE INDEX idx_users_properties_property ON users_properties(property_id);
CREATE INDEX idx_users_properties_tenant ON users_properties(tenant_id);

-- ==============================================
-- LEADS & DEALS
-- ==============================================

-- Leads table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  -- Contact Info
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  
  -- Lead Details
  status lead_status DEFAULT 'new',
  source lead_source DEFAULT 'website',
  score INTEGER DEFAULT 0,
  
  -- Assignment
  assigned_to UUID,
  assigned_at TIMESTAMPTZ,
  
  -- Context
  property_id UUID,
  room_id UUID,
  budget_min NUMERIC(12, 2),
  budget_max NUMERIC(12, 2),
  move_in_date DATE,
  
  -- Metadata
  notes TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  survey_responses JSONB DEFAULT '{}'::jsonb,
  
  -- SLA Tracking
  first_contact_at TIMESTAMPTZ,
  last_contact_at TIMESTAMPTZ,
  response_time_seconds INTEGER,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  deleted_at TIMESTAMPTZ,
  
  CONSTRAINT unique_email_per_tenant_lead UNIQUE (tenant_id, email)
);

-- Indexes for leads
CREATE INDEX idx_leads_tenant ON leads(tenant_id);
CREATE INDEX idx_leads_status ON leads(tenant_id, status);
CREATE INDEX idx_leads_assigned ON leads(assigned_to);
CREATE INDEX idx_leads_property ON leads(property_id);
CREATE INDEX idx_leads_email ON leads(email);
CREATE INDEX idx_leads_created ON leads(tenant_id, created_at DESC);

-- Leads History table (audit trail)
CREATE TABLE leads_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID NOT NULL,
  tenant_id UUID NOT NULL,
  
  -- Change tracking
  old_status lead_status,
  new_status lead_status,
  old_assigned_to UUID,
  new_assigned_to UUID,
  
  -- Metadata
  change_type TEXT NOT NULL,
  changed_fields JSONB DEFAULT '{}'::jsonb,
  notes TEXT,
  
  changed_by UUID,
  changed_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_leads_history_lead ON leads_history(lead_id);
CREATE INDEX idx_leads_history_tenant ON leads_history(tenant_id);
CREATE INDEX idx_leads_history_changed_at ON leads_history(changed_at DESC);

-- Deals table
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  lead_id UUID,
  
  -- Deal Details
  title TEXT NOT NULL,
  description TEXT,
  stage deal_stage DEFAULT 'open',
  
  -- Value
  value NUMERIC(12, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  probability INTEGER DEFAULT 50,
  expected_close_date DATE,
  actual_close_date DATE,
  
  -- Related Entities
  property_id UUID,
  room_id UUID,
  assigned_to UUID,
  
  -- Contract
  contract_start_date DATE,
  contract_end_date DATE,
  contract_url TEXT,
  
  -- Metadata
  notes TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID,
  updated_by UUID,
  deleted_at TIMESTAMPTZ
);

-- Indexes for deals
CREATE INDEX idx_deals_tenant ON deals(tenant_id);
CREATE INDEX idx_deals_lead ON deals(lead_id);
CREATE INDEX idx_deals_stage ON deals(tenant_id, stage);
CREATE INDEX idx_deals_assigned ON deals(assigned_to);
CREATE INDEX idx_deals_property ON deals(property_id);
CREATE INDEX idx_deals_value ON deals(tenant_id, value DESC);

-- ==============================================
-- MATCHING & COMPATIBILITY (ROOMMATE MATCHING)
-- ==============================================

-- Matches table
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  
  -- Match Participants
  user_id UUID NOT NULL,
  target_user_id UUID,
  room_id UUID,
  property_id UUID,
  
  -- Scoring
  score NUMERIC(5, 4) NOT NULL, -- 0.0000 to 1.0000
  algorithm_version TEXT DEFAULT 'v1',
  
  -- Explainability
  factors JSONB DEFAULT '{}'::jsonb,
  explanation TEXT,
  
  -- Status
  status TEXT DEFAULT 'pending',
  reviewed_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for matches
CREATE INDEX idx_matches_tenant ON matches(tenant_id);
CREATE INDEX idx_matches_user ON matches(user_id);
CREATE INDEX idx_matches_target ON matches(target_user_id);
CREATE INDEX idx_matches_room ON matches(room_id);
CREATE INDEX idx_matches_score ON matches(tenant_id, score DESC);

-- Events table (for behavioral tracking)
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  user_id UUID,
  
  -- Event Details
  event_type TEXT NOT NULL,
  event_name TEXT NOT NULL,
  
  -- Context
  property_id UUID,
  room_id UUID,
  lead_id UUID,
  deal_id UUID,
  
  -- Payload
  properties JSONB DEFAULT '{}'::jsonb,
  
  -- Metadata
  session_id TEXT,
  ip_address TEXT,
  user_agent TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for events
CREATE INDEX idx_events_tenant ON events(tenant_id);
CREATE INDEX idx_events_user ON events(user_id);
CREATE INDEX idx_events_type ON events(tenant_id, event_type);
CREATE INDEX idx_events_created ON events(tenant_id, created_at DESC);

-- ==============================================
-- TRIGGERS FOR UPDATED_AT
-- ==============================================

CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON properties
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON rooms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_properties_updated_at BEFORE UPDATE ON users_properties
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deals_updated_at BEFORE UPDATE ON deals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();;