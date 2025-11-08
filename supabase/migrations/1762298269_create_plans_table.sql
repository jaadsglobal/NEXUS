-- Migration: create_plans_table
-- Created at: 1762298269

-- Tabla de planes de suscripción para Stripe
CREATE TABLE IF NOT EXISTS plans (
  id SERIAL PRIMARY KEY,
  plan_type VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  price_id VARCHAR(255) UNIQUE,
  amount INTEGER NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'usd',
  interval VARCHAR(20) NOT NULL DEFAULT 'month',
  seats_limit INTEGER,
  properties_limit INTEGER,
  leads_monthly_limit INTEGER,
  features JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar planes iniciales
INSERT INTO plans (plan_type, name, amount, currency, interval, seats_limit, properties_limit, leads_monthly_limit, features) VALUES
('starter', 'Starter Plan', 2900, 'usd', 'month', 3, 25, 50, 
  '{"dashboard": "básico", "matching": false, "integrations": false, "support": "email"}'),
('professional', 'Professional Plan', 7900, 'usd', 'month', 10, 100, 200,
  '{"dashboard": "completo", "matching": true, "integrations": true, "support": "prioritario", "reports": "avanzados"}'),
('enterprise', 'Enterprise Plan', 19900, 'usd', 'month', -1, -1, -1,
  '{"dashboard": "completo", "matching": true, "integrations": true, "support": "24/7", "reports": "avanzados", "whitelabel": true, "api": true}')
ON CONFLICT (plan_type) DO NOTHING;

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_plans_plan_type ON plans(plan_type);
CREATE INDEX IF NOT EXISTS idx_plans_price_id ON plans(price_id);
CREATE INDEX IF NOT EXISTS idx_plans_is_active ON plans(is_active);

-- Habilitar RLS
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden leer planes activos
CREATE POLICY "Plans are viewable by everyone"
  ON plans FOR SELECT
  USING (is_active = true);

-- Política: Solo admins pueden modificar
CREATE POLICY "Plans are manageable by admins"
  ON plans FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('super_admin', 'admin')
    )
  );

COMMENT ON TABLE plans IS 'Planes de suscripción disponibles para el CRM';
COMMENT ON COLUMN plans.price_id IS 'ID del precio en Stripe (se actualiza al crear el producto)';
COMMENT ON COLUMN plans.amount IS 'Precio en centavos (2900 = $29.00)';
COMMENT ON COLUMN plans.seats_limit IS 'Límite de usuarios (-1 = ilimitado)';
COMMENT ON COLUMN plans.properties_limit IS 'Límite de propiedades (-1 = ilimitado)';
COMMENT ON COLUMN plans.leads_monthly_limit IS 'Límite de leads por mes (-1 = ilimitado)';
;