// Edge Function: Send Notification
// Envía notificaciones por diferentes canales

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

// Configuración de servicios externos (opcionales)
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const TWILIO_ACCOUNT_SID = Deno.env.get('TWILIO_ACCOUNT_SID');
const TWILIO_AUTH_TOKEN = Deno.env.get('TWILIO_AUTH_TOKEN');
const TWILIO_PHONE_NUMBER = Deno.env.get('TWILIO_PHONE_NUMBER');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface NotificationRequest {
  user_id: string;
  tenant_id: string;
  type: 'email' | 'sms' | 'push' | 'in_app';
  title: string;
  body: string;
  category?: string;
  entity_type?: string;
  entity_id?: string;
  action_url?: string;
  metadata?: Record<string, any>;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const notification: NotificationRequest = await req.json();

    if (!notification.user_id || !notification.tenant_id || !notification.title) {
      return new Response(
        JSON.stringify({ error: 'user_id, tenant_id, and title are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Obtener usuario y preferencias
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, email, phone, full_name, preferences')
      .eq('id', notification.user_id)
      .single();

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const results: Record<string, { success: boolean; error?: string }> = {};

    // Guardar notificación in-app siempre
    const { error: insertError } = await supabase.from('notifications').insert({
      tenant_id: notification.tenant_id,
      user_id: notification.user_id,
      title: notification.title,
      body: notification.body,
      type: notification.type,
      category: notification.category || 'general',
      entity_type: notification.entity_type,
      entity_id: notification.entity_id,
      action_url: notification.action_url,
      metadata: notification.metadata,
      delivery_status: 'pending',
    });

    if (insertError) {
      console.error('Error saving notification:', insertError);
    }

    // Verificar preferencias del usuario
    const preferences = user.preferences?.notifications || {};

    // Enviar según tipo y preferencias
    if (notification.type === 'email' || notification.type === 'in_app') {
      if (preferences.email !== false && user.email && RESEND_API_KEY) {
        results.email = await sendEmail(user.email, notification.title, notification.body, user.full_name);
      }
    }

    if (notification.type === 'sms') {
      if (preferences.sms !== false && user.phone && TWILIO_ACCOUNT_SID) {
        results.sms = await sendSMS(user.phone, notification.body);
      }
    }

    // Actualizar estado de entrega
    const allSuccess = Object.values(results).every(r => r.success);
    await supabase
      .from('notifications')
      .update({ 
        delivery_status: allSuccess ? 'sent' : 'partial',
        sent_at: new Date().toISOString(),
      })
      .eq('user_id', notification.user_id)
      .eq('title', notification.title)
      .order('created_at', { ascending: false })
      .limit(1);

    return new Response(
      JSON.stringify({ 
        success: true,
        results,
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Notification error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to send notification', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function sendEmail(
  to: string, 
  subject: string, 
  body: string, 
  name?: string
): Promise<{ success: boolean; error?: string }> {
  if (!RESEND_API_KEY) {
    return { success: false, error: 'Email service not configured' };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Moon CRM <notifications@mooncrm.com>',
        to: [to],
        subject: subject,
        html: generateEmailHTML(subject, body, name),
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return { success: false, error };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function sendSMS(
  to: string, 
  body: string
): Promise<{ success: boolean; error?: string }> {
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
    return { success: false, error: 'SMS service not configured' };
  }

  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`)}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          To: to,
          From: TWILIO_PHONE_NUMBER,
          Body: body,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      return { success: false, error };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

function generateEmailHTML(subject: string, body: string, name?: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${subject}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px; border-radius: 12px 12px 0 0; }
        .header h1 { color: white; margin: 0; font-size: 24px; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        .button { display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 8px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🌙 Moon CRM</h1>
        </div>
        <div class="content">
          ${name ? `<p>Hola ${name},</p>` : ''}
          <h2>${subject}</h2>
          <p>${body.replace(/\n/g, '<br>')}</p>
        </div>
        <div class="footer">
          <p>Este email fue enviado por Moon CRM</p>
          <p>© ${new Date().getFullYear()} Moon CRM. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
