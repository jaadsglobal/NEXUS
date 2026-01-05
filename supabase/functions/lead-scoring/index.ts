// Edge Function: Lead Scoring
// Calcula el score de un lead basado en múltiples factores

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface LeadData {
  id: string;
  email?: string;
  phone?: string;
  budget_min?: number;
  budget_max?: number;
  move_in_date?: string;
  source?: string;
  property_id?: string;
  survey_responses?: Record<string, any>;
  created_at?: string;
  first_contact_at?: string;
  last_contact_at?: string;
}

interface ScoreBreakdown {
  contact_completeness: number;
  budget_alignment: number;
  urgency: number;
  engagement: number;
  source_quality: number;
  property_interest: number;
  survey_completion: number;
  recency: number;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { lead_id, lead_data, tenant_id } = await req.json();

    if (!lead_id && !lead_data) {
      return new Response(
        JSON.stringify({ error: 'lead_id or lead_data is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    let lead: LeadData;

    if (lead_id) {
      // Obtener lead de la base de datos
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('id', lead_id)
        .single();

      if (error || !data) {
        return new Response(
          JSON.stringify({ error: 'Lead not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      lead = data;
    } else {
      lead = lead_data;
    }

    // Calcular score
    const breakdown = calculateScoreBreakdown(lead);
    const totalScore = calculateTotalScore(breakdown);

    // Actualizar lead si tiene ID
    if (lead_id) {
      await supabase
        .from('leads')
        .update({
          score: Math.round(totalScore),
          score_breakdown: breakdown,
          updated_at: new Date().toISOString(),
        })
        .eq('id', lead_id);
    }

    return new Response(
      JSON.stringify({
        score: Math.round(totalScore),
        breakdown,
        recommendations: generateRecommendations(breakdown),
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Lead scoring error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to calculate lead score', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function calculateScoreBreakdown(lead: LeadData): ScoreBreakdown {
  return {
    contact_completeness: calculateContactCompleteness(lead),
    budget_alignment: calculateBudgetAlignment(lead),
    urgency: calculateUrgency(lead),
    engagement: calculateEngagement(lead),
    source_quality: calculateSourceQuality(lead),
    property_interest: calculatePropertyInterest(lead),
    survey_completion: calculateSurveyCompletion(lead),
    recency: calculateRecency(lead),
  };
}

function calculateContactCompleteness(lead: LeadData): number {
  let score = 0;
  const maxScore = 100;

  if (lead.email) score += 40;
  if (lead.phone) score += 40;
  if (lead.email && lead.phone) score += 20; // Bonus por tener ambos

  return Math.min(score, maxScore);
}

function calculateBudgetAlignment(lead: LeadData): number {
  // Si tiene presupuesto definido, mayor score
  if (!lead.budget_min && !lead.budget_max) return 30;
  if (lead.budget_min && lead.budget_max) return 100;
  if (lead.budget_min || lead.budget_max) return 70;
  return 30;
}

function calculateUrgency(lead: LeadData): number {
  if (!lead.move_in_date) return 30;

  const moveInDate = new Date(lead.move_in_date);
  const today = new Date();
  const daysUntilMoveIn = Math.ceil((moveInDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntilMoveIn < 0) return 20; // Ya pasó
  if (daysUntilMoveIn <= 7) return 100; // Esta semana
  if (daysUntilMoveIn <= 14) return 90; // Próximas 2 semanas
  if (daysUntilMoveIn <= 30) return 80; // Próximo mes
  if (daysUntilMoveIn <= 60) return 60; // 2 meses
  if (daysUntilMoveIn <= 90) return 50; // 3 meses
  return 40; // Más de 3 meses
}

function calculateEngagement(lead: LeadData): number {
  let score = 50; // Base

  if (lead.first_contact_at) score += 20;
  if (lead.last_contact_at) {
    const lastContact = new Date(lead.last_contact_at);
    const daysSinceContact = Math.ceil((Date.now() - lastContact.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysSinceContact <= 1) score += 30;
    else if (daysSinceContact <= 3) score += 20;
    else if (daysSinceContact <= 7) score += 10;
  }

  return Math.min(score, 100);
}

function calculateSourceQuality(lead: LeadData): number {
  const sourceScores: Record<string, number> = {
    referral: 100,
    partner: 90,
    organic: 80,
    website: 75,
    email: 70,
    social_media: 60,
    ads: 55,
    phone: 50,
    walk_in: 85,
  };

  return sourceScores[lead.source || 'website'] || 50;
}

function calculatePropertyInterest(lead: LeadData): number {
  if (lead.property_id) return 100;
  return 40;
}

function calculateSurveyCompletion(lead: LeadData): number {
  if (!lead.survey_responses) return 0;
  
  const responses = lead.survey_responses;
  const totalQuestions = Object.keys(responses).length;
  
  if (totalQuestions === 0) return 0;
  
  const answeredQuestions = Object.values(responses).filter(v => v !== null && v !== '').length;
  return Math.round((answeredQuestions / totalQuestions) * 100);
}

function calculateRecency(lead: LeadData): number {
  if (!lead.created_at) return 50;

  const created = new Date(lead.created_at);
  const hoursSinceCreation = Math.ceil((Date.now() - created.getTime()) / (1000 * 60 * 60));

  if (hoursSinceCreation <= 1) return 100;
  if (hoursSinceCreation <= 4) return 95;
  if (hoursSinceCreation <= 24) return 85;
  if (hoursSinceCreation <= 48) return 75;
  if (hoursSinceCreation <= 72) return 65;
  if (hoursSinceCreation <= 168) return 50; // 1 semana
  return 30;
}

function calculateTotalScore(breakdown: ScoreBreakdown): number {
  // Pesos para cada factor
  const weights = {
    contact_completeness: 0.15,
    budget_alignment: 0.15,
    urgency: 0.20,
    engagement: 0.15,
    source_quality: 0.10,
    property_interest: 0.10,
    survey_completion: 0.05,
    recency: 0.10,
  };

  let totalScore = 0;
  for (const [key, weight] of Object.entries(weights)) {
    totalScore += breakdown[key as keyof ScoreBreakdown] * weight;
  }

  return totalScore;
}

function generateRecommendations(breakdown: ScoreBreakdown): string[] {
  const recommendations: string[] = [];

  if (breakdown.contact_completeness < 80) {
    recommendations.push('Completar información de contacto (email y teléfono)');
  }

  if (breakdown.urgency >= 80) {
    recommendations.push('🔥 Lead urgente - Contactar inmediatamente');
  }

  if (breakdown.engagement < 50) {
    recommendations.push('Realizar seguimiento - No hay contacto reciente');
  }

  if (breakdown.property_interest < 50) {
    recommendations.push('Mostrar propiedades relevantes para aumentar interés');
  }

  if (breakdown.survey_completion < 50) {
    recommendations.push('Completar encuesta de preferencias para mejor matching');
  }

  if (breakdown.budget_alignment < 50) {
    recommendations.push('Confirmar rango de presupuesto');
  }

  if (breakdown.recency < 50) {
    recommendations.push('Lead antiguo - Verificar si sigue interesado');
  }

  return recommendations;
}
