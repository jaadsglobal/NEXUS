export type UserStatus = 'active' | 'inactive' | 'suspended' | 'pending'
export type SubscriptionStatus = 'active' | 'past_due' | 'canceled' | 'trialing' | 'incomplete'
export type SubscriptionPlan = 'basic' | 'grow' | 'pro' | 'enterprise'
export type PropertyType = 'apartment' | 'house' | 'room' | 'studio' | 'coliving'
export type PropertyStatus = 'available' | 'occupied' | 'maintenance' | 'unavailable'
export type RoomStatus = 'available' | 'reserved' | 'occupied' | 'maintenance'
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
export type LeadSource = 'website' | 'referral' | 'social_media' | 'email' | 'phone' | 'walk_in' | 'partner'
export type DealStage = 'open' | 'negotiation' | 'contract' | 'closed_won' | 'closed_lost'
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded' | 'disputed'
export type PaymentMethod = 'card' | 'ach' | 'wire' | 'cash' | 'check' | 'other'

export interface Tenant {
  id: string
  name: string
  slug: string
  domains: string[]
  branding: {
    logo?: string
    primaryColor?: string
    secondaryColor?: string
  }
  settings: {
    plan: SubscriptionPlan
    features: Record<string, boolean>
    limits: {
      seats: number
      properties: number
      rate_limit: number
    }
    locale: string
    currency: string
  }
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface User {
  id: string
  tenant_id: string
  email: string
  full_name?: string
  avatar_url?: string
  phone?: string
  status: UserStatus
  preferences: Record<string, any>
  metadata: Record<string, any>
  kyc_status: string
  kyc_verified_at?: string
  last_login_at?: string
  created_at: string
  updated_at: string
}

export interface Role {
  id: string
  tenant_id: string
  name: string
  display_name?: string
  description?: string
  permissions: string[]
  is_system: boolean
  created_at: string
  updated_at: string
}

export interface Property {
  id: string
  tenant_id: string
  owner_id?: string
  name: string
  description?: string
  property_type: PropertyType
  status: PropertyStatus
  address_line1: string
  address_line2?: string
  city: string
  state: string
  postal_code: string
  country: string
  latitude?: number
  longitude?: number
  price_min?: number
  price_max?: number
  currency: string
  total_rooms: number
  available_rooms: number
  amenities: string[]
  images: string[]
  documents: string[]
  metadata: Record<string, any>
  is_featured: boolean
  is_public: boolean
  created_at: string
  updated_at: string
}

export interface Room {
  id: string
  tenant_id: string
  property_id: string
  name: string
  description?: string
  status: RoomStatus
  capacity: number
  occupied_by: number
  floor_number?: number
  room_number?: string
  price?: number
  currency: string
  amenities: string[]
  images: string[]
  dimensions: Record<string, any>
  available_from?: string
  available_until?: string
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface Lead {
  id: string
  tenant_id: string
  first_name: string
  last_name: string
  email: string
  phone?: string
  status: LeadStatus
  source: LeadSource
  score: number
  assigned_to?: string
  assigned_at?: string
  property_id?: string
  room_id?: string
  budget_min?: number
  budget_max?: number
  move_in_date?: string
  notes?: string
  metadata: Record<string, any>
  survey_responses: Record<string, any>
  first_contact_at?: string
  last_contact_at?: string
  response_time_seconds?: number
  created_at: string
  updated_at: string
}

export interface Deal {
  id: string
  tenant_id: string
  lead_id?: string
  title: string
  description?: string
  stage: DealStage
  value: number
  currency: string
  probability: number
  expected_close_date?: string
  actual_close_date?: string
  property_id?: string
  room_id?: string
  assigned_to?: string
  contract_start_date?: string
  contract_end_date?: string
  contract_url?: string
  notes?: string
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface Match {
  id: string
  tenant_id: string
  user_id: string
  target_user_id?: string
  room_id?: string
  property_id?: string
  score: number
  algorithm_version: string
  factors: Record<string, any>
  explanation?: string
  status: string
  reviewed_at?: string
  accepted_at?: string
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface Payment {
  id: string
  tenant_id: string
  user_id?: string
  deal_id?: string
  lease_id?: string
  amount: number
  currency: string
  status: PaymentStatus
  payment_method: PaymentMethod
  provider: string
  provider_payment_id?: string
  provider_customer_id?: string
  provider_payment_intent_id?: string
  description?: string
  receipt_url?: string
  invoice_url?: string
  due_date?: string
  paid_at?: string
  failed_at?: string
  refunded_at?: string
  failure_code?: string
  failure_message?: string
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  tenant_id: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  billing_cycle: string
  amount: number
  currency: string
  seats_limit: number
  properties_limit: number
  features: Record<string, any>
  provider: string
  provider_subscription_id?: string
  provider_customer_id?: string
  trial_start?: string
  trial_end?: string
  current_period_start?: string
  current_period_end?: string
  cancel_at?: string
  canceled_at?: string
  ended_at?: string
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}
