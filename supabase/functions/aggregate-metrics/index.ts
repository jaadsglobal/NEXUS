// Edge Function: Daily Metrics Aggregation
// Se ejecuta diariamente via cron para calcular métricas

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fecha de ayer (o la que se especifique)
    const { date } = await req.json().catch(() => ({}));
    const targetDate = date ? new Date(date) : new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dateStr = targetDate.toISOString().split('T')[0];
    
    const startOfDay = new Date(dateStr + 'T00:00:00.000Z');
    const endOfDay = new Date(dateStr + 'T23:59:59.999Z');

    console.log(`Calculating metrics for ${dateStr}`);

    // Obtener todos los tenants activos
    const { data: tenants, error: tenantsError } = await supabase
      .from('tenants')
      .select('id')
      .eq('is_active', true);

    if (tenantsError) throw tenantsError;

    const results: { tenant_id: string; success: boolean; error?: string }[] = [];

    for (const tenant of tenants || []) {
      try {
        // Leads creados hoy
        const { count: leadsNew } = await supabase
          .from('leads')
          .select('id', { count: 'exact', head: true })
          .eq('tenant_id', tenant.id)
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString());

        // Leads por estado
        const { data: leadsByStatus } = await supabase
          .from('leads')
          .select('status')
          .eq('tenant_id', tenant.id)
          .gte('updated_at', startOfDay.toISOString())
          .lte('updated_at', endOfDay.toISOString());

        const leadsContacted = leadsByStatus?.filter(l => l.status === 'contacted').length || 0;
        const leadsQualified = leadsByStatus?.filter(l => l.status === 'qualified').length || 0;
        const leadsWon = leadsByStatus?.filter(l => l.status === 'won').length || 0;
        const leadsLost = leadsByStatus?.filter(l => l.status === 'lost').length || 0;

        // Deals creados hoy
        const { count: dealsCreated } = await supabase
          .from('deals')
          .select('id', { count: 'exact', head: true })
          .eq('tenant_id', tenant.id)
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString());

        // Deals cerrados hoy
        const { data: closedDeals } = await supabase
          .from('deals')
          .select('stage, value')
          .eq('tenant_id', tenant.id)
          .in('stage', ['closed_won', 'closed_lost'])
          .gte('actual_close_date', dateStr)
          .lte('actual_close_date', dateStr);

        const dealsWon = closedDeals?.filter(d => d.stage === 'closed_won').length || 0;
        const dealsLost = closedDeals?.filter(d => d.stage === 'closed_lost').length || 0;
        const dealsValueWon = closedDeals
          ?.filter(d => d.stage === 'closed_won')
          .reduce((sum, d) => sum + (d.value || 0), 0) || 0;

        // Valor total de deals activos
        const { data: activeDeals } = await supabase
          .from('deals')
          .select('value')
          .eq('tenant_id', tenant.id)
          .not('stage', 'in', '("closed_won","closed_lost")');

        const dealsValueTotal = activeDeals?.reduce((sum, d) => sum + (d.value || 0), 0) || 0;

        // Propiedades
        const { count: propertiesActive } = await supabase
          .from('properties')
          .select('id', { count: 'exact', head: true })
          .eq('tenant_id', tenant.id)
          .eq('status', 'available')
          .is('deleted_at', null);

        const { count: propertiesNew } = await supabase
          .from('properties')
          .select('id', { count: 'exact', head: true })
          .eq('tenant_id', tenant.id)
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString());

        // Rooms
        const { count: roomsAvailable } = await supabase
          .from('rooms')
          .select('id', { count: 'exact', head: true })
          .eq('tenant_id', tenant.id)
          .eq('status', 'available');

        const { count: roomsOccupied } = await supabase
          .from('rooms')
          .select('id', { count: 'exact', head: true })
          .eq('tenant_id', tenant.id)
          .eq('status', 'occupied');

        // Actividades
        const { data: activities } = await supabase
          .from('activities')
          .select('activity_type, status')
          .eq('tenant_id', tenant.id)
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString());

        const callsMade = activities?.filter(a => a.activity_type === 'call' && a.status === 'completed').length || 0;
        const emailsSent = activities?.filter(a => a.activity_type === 'email' && a.status === 'completed').length || 0;

        // Tours
        const { data: tours } = await supabase
          .from('events')
          .select('status')
          .eq('tenant_id', tenant.id)
          .eq('event_type', 'tour')
          .gte('start_at', startOfDay.toISOString())
          .lte('start_at', endOfDay.toISOString());

        const toursScheduled = tours?.length || 0;
        const toursCompleted = tours?.filter(t => t.status === 'completed').length || 0;

        // Tiempo promedio de respuesta (leads con first_contact_at)
        const { data: leadsWithResponse } = await supabase
          .from('leads')
          .select('response_time_seconds')
          .eq('tenant_id', tenant.id)
          .not('response_time_seconds', 'is', null)
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString());

        const avgResponseTime = leadsWithResponse && leadsWithResponse.length > 0
          ? Math.round(leadsWithResponse.reduce((sum, l) => sum + (l.response_time_seconds || 0), 0) / leadsWithResponse.length)
          : null;

        // Upsert métricas
        const { error: upsertError } = await supabase
          .from('daily_metrics')
          .upsert({
            tenant_id: tenant.id,
            date: dateStr,
            leads_new: leadsNew || 0,
            leads_contacted: leadsContacted,
            leads_qualified: leadsQualified,
            leads_won: leadsWon,
            leads_lost: leadsLost,
            deals_created: dealsCreated || 0,
            deals_won: dealsWon,
            deals_lost: dealsLost,
            deals_value_total: dealsValueTotal,
            deals_value_won: dealsValueWon,
            properties_active: propertiesActive || 0,
            properties_new: propertiesNew || 0,
            rooms_available: roomsAvailable || 0,
            rooms_occupied: roomsOccupied || 0,
            calls_made: callsMade,
            emails_sent: emailsSent,
            tours_scheduled: toursScheduled,
            tours_completed: toursCompleted,
            avg_response_time_seconds: avgResponseTime,
            updated_at: new Date().toISOString(),
          }, {
            onConflict: 'tenant_id,date',
          });

        if (upsertError) throw upsertError;

        results.push({ tenant_id: tenant.id, success: true });
        console.log(`Metrics calculated for tenant ${tenant.id}`);

      } catch (error) {
        console.error(`Error calculating metrics for tenant ${tenant.id}:`, error);
        results.push({ tenant_id: tenant.id, success: false, error: error.message });
      }
    }

    return new Response(
      JSON.stringify({
        date: dateStr,
        tenants_processed: results.length,
        successful: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length,
        results,
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Metrics aggregation error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to calculate metrics', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
