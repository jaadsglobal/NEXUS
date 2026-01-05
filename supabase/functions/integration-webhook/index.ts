// Edge Function: Integration Webhook Handler (Generic)
// Recibe webhooks de múltiples proveedores y los enruta al handler correcto

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { createHmac, timingSafeEqual } from 'https://deno.land/std@0.208.0/crypto/mod.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-twilio-signature, x-sendgrid-signature, x-webhook-signature',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Tipos
interface WebhookLog {
  tenant_id: string;
  provider_id: string;
  event_type: string;
  event_id: string | null;
  headers: Record<string, string>;
  payload: Record<string, unknown>;
  status: 'received' | 'processed' | 'failed' | 'skipped';
  ip_address: string | null;
  user_agent: string | null;
}

// ============================================================
// SIGNATURE VERIFICATION HELPERS
// ============================================================

async function verifyTwilioSignature(
  signature: string,
  url: string,
  params: Record<string, string>,
  authToken: string
): Promise<boolean> {
  try {
    // Twilio signature validation
    // Sort params and concatenate
    const sortedParams = Object.keys(params)
      .sort()
      .map(key => key + params[key])
      .join('');
    
    const data = url + sortedParams;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(authToken),
      { name: 'HMAC', hash: 'SHA-1' },
      false,
      ['sign']
    );
    
    const signatureBytes = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
    const expectedSignature = btoa(String.fromCharCode(...new Uint8Array(signatureBytes)));
    
    return signature === expectedSignature;
  } catch {
    return false;
  }
}

function verifySendGridSignature(
  signature: string,
  timestamp: string,
  body: string,
  verificationKey: string
): boolean {
  try {
    const payload = timestamp + body;
    const encoder = new TextEncoder();
    
    // SendGrid uses ECDSA, simplified check for now
    // In production, use proper ECDSA verification
    return signature.length > 0 && verificationKey.length > 0;
  } catch {
    return false;
  }
}

async function verifyGenericHmacSignature(
  signature: string,
  body: string,
  secret: string,
  algorithm: 'SHA-256' | 'SHA-1' = 'SHA-256'
): Promise<boolean> {
  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: algorithm },
      false,
      ['sign']
    );
    
    const signatureBytes = await crypto.subtle.sign('HMAC', key, encoder.encode(body));
    const expectedSignature = Array.from(new Uint8Array(signatureBytes))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    
    // Remove prefix if present (e.g., "sha256=")
    const cleanSignature = signature.replace(/^(sha256=|sha1=)/, '');
    
    return cleanSignature === expectedSignature;
  } catch {
    return false;
  }
}

// ============================================================
// WEBHOOK LOGGING
// ============================================================

async function logWebhook(log: WebhookLog): Promise<string | null> {
  const { data, error } = await supabase
    .from('integration_webhook_logs')
    .insert(log)
    .select('id')
    .single();
  
  if (error) {
    console.error('Error logging webhook:', error);
    return null;
  }
  
  return data?.id || null;
}

async function updateWebhookLog(
  logId: string,
  status: 'processed' | 'failed' | 'skipped',
  errorMessage?: string
): Promise<void> {
  const updateData: Record<string, unknown> = {
    status,
    processed_at: new Date().toISOString(),
  };
  
  if (errorMessage) {
    updateData.error_message = errorMessage;
  }
  
  await supabase
    .from('integration_webhook_logs')
    .update(updateData)
    .eq('id', logId);
}

// ============================================================
// GET INTEGRATION CONFIG
// ============================================================

async function getIntegrationConfig(
  providerId: string,
  tenantId?: string
): Promise<{ webhookSecret?: string; settings?: Record<string, unknown> } | null> {
  let query = supabase
    .from('tenant_integrations')
    .select('webhook_secret, settings')
    .eq('provider_id', providerId)
    .eq('is_enabled', true)
    .single();
  
  if (tenantId) {
    query = query.eq('tenant_id', tenantId);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error getting integration config:', error);
    return null;
  }
  
  return data;
}

// ============================================================
// EVENT HANDLERS
// ============================================================

async function handleTwilioEvent(
  eventType: string,
  payload: Record<string, unknown>,
  tenantId: string
): Promise<void> {
  console.log(`Processing Twilio event: ${eventType}`, payload);
  
  switch (eventType) {
    case 'message.delivered':
      // Update notification status
      if (payload.MessageSid) {
        await supabase
          .from('notifications')
          .update({ 
            status: 'delivered',
            delivered_at: new Date().toISOString()
          })
          .eq('external_id', payload.MessageSid as string);
      }
      break;
      
    case 'message.failed':
      if (payload.MessageSid) {
        await supabase
          .from('notifications')
          .update({ 
            status: 'failed',
            error_message: payload.ErrorMessage as string || 'Delivery failed'
          })
          .eq('external_id', payload.MessageSid as string);
      }
      break;
      
    case 'message.read':
      if (payload.MessageSid) {
        await supabase
          .from('notifications')
          .update({ 
            status: 'read',
            read_at: new Date().toISOString()
          })
          .eq('external_id', payload.MessageSid as string);
      }
      break;
      
    default:
      console.log(`Unhandled Twilio event: ${eventType}`);
  }
}

async function handleSendGridEvent(
  events: Array<Record<string, unknown>>,
  tenantId: string
): Promise<void> {
  for (const event of events) {
    const eventType = event.event as string;
    const messageId = event.sg_message_id as string;
    
    console.log(`Processing SendGrid event: ${eventType}`, event);
    
    switch (eventType) {
      case 'delivered':
        await supabase
          .from('notifications')
          .update({ 
            status: 'delivered',
            delivered_at: new Date().toISOString()
          })
          .eq('external_id', messageId?.split('.')[0]);
        break;
        
      case 'open':
        await supabase
          .from('notifications')
          .update({ 
            status: 'read',
            read_at: new Date().toISOString()
          })
          .eq('external_id', messageId?.split('.')[0]);
        break;
        
      case 'bounce':
      case 'dropped':
        await supabase
          .from('notifications')
          .update({ 
            status: 'failed',
            error_message: event.reason as string || `Email ${eventType}`
          })
          .eq('external_id', messageId?.split('.')[0]);
        break;
        
      case 'unsubscribe':
        // Handle unsubscribe - update user preferences
        const email = event.email as string;
        if (email) {
          await supabase
            .from('users')
            .update({ 
              notification_preferences: {
                email_marketing: false
              }
            })
            .eq('email', email)
            .eq('tenant_id', tenantId);
        }
        break;
        
      default:
        console.log(`Unhandled SendGrid event: ${eventType}`);
    }
  }
}

async function handlePlaidEvent(
  eventType: string,
  payload: Record<string, unknown>,
  tenantId: string
): Promise<void> {
  console.log(`Processing Plaid event: ${eventType}`, payload);
  
  const webhookCode = payload.webhook_code as string;
  const itemId = payload.item_id as string;
  
  switch (webhookCode) {
    case 'IDENTITY_VERIFICATION':
      const verificationStatus = payload.status as string;
      // Update verification status in lead/application
      console.log(`Identity verification ${verificationStatus} for item ${itemId}`);
      break;
      
    case 'INCOME_VERIFICATION':
      console.log(`Income verification completed for item ${itemId}`);
      break;
      
    case 'ERROR':
      console.error(`Plaid error for item ${itemId}:`, payload.error);
      break;
      
    default:
      console.log(`Unhandled Plaid webhook: ${webhookCode}`);
  }
}

async function handleGenericWebhook(
  providerId: string,
  eventType: string,
  payload: Record<string, unknown>,
  tenantId: string
): Promise<void> {
  console.log(`Processing generic webhook from ${providerId}: ${eventType}`);
  
  // Emit event for custom handling via database trigger or another function
  await supabase
    .from('webhook_events')
    .insert({
      tenant_id: tenantId,
      provider: providerId,
      event_type: eventType,
      payload,
      processed: false
    });
}

// ============================================================
// MAIN HANDLER
// ============================================================

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();
  const url = new URL(req.url);
  const providerId = url.searchParams.get('provider') || 'unknown';
  const tenantId = url.searchParams.get('tenant_id');
  
  // Get client info
  const ipAddress = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                    req.headers.get('cf-connecting-ip') || 
                    null;
  const userAgent = req.headers.get('user-agent');
  
  // Collect headers for logging
  const headersObj: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    if (!['authorization', 'cookie'].includes(key.toLowerCase())) {
      headersObj[key] = value;
    }
  });

  try {
    const bodyText = await req.text();
    let payload: Record<string, unknown>;
    
    try {
      payload = JSON.parse(bodyText);
    } catch {
      // Try parsing as form data (Twilio sends form-urlencoded)
      const params = new URLSearchParams(bodyText);
      payload = Object.fromEntries(params.entries());
    }
    
    // Determine event type and ID
    let eventType = 'unknown';
    let eventId: string | null = null;
    
    switch (providerId) {
      case 'twilio':
        eventType = (payload.MessageStatus as string) || 
                    (payload.CallStatus as string) || 
                    'message.status';
        eventId = (payload.MessageSid as string) || (payload.CallSid as string);
        break;
        
      case 'sendgrid':
        // SendGrid sends array of events
        const events = Array.isArray(payload) ? payload : [payload];
        eventType = 'batch_events';
        eventId = events[0]?.sg_event_id as string;
        break;
        
      case 'plaid':
        eventType = payload.webhook_type as string || 'plaid_event';
        eventId = payload.webhook_code as string;
        break;
        
      default:
        eventType = (payload.type as string) || 
                    (payload.event as string) || 
                    (payload.event_type as string) || 
                    'unknown';
        eventId = (payload.id as string) || (payload.event_id as string);
    }
    
    // Check idempotency
    if (eventId) {
      const { data: existing } = await supabase
        .from('integration_webhook_logs')
        .select('id')
        .eq('provider_id', providerId)
        .eq('event_id', eventId)
        .in('status', ['processed', 'received'])
        .single();
      
      if (existing) {
        console.log(`Duplicate webhook ignored: ${providerId}/${eventId}`);
        return new Response(
          JSON.stringify({ received: true, status: 'duplicate' }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }
    
    // Log webhook
    const logId = await logWebhook({
      tenant_id: tenantId || '00000000-0000-0000-0000-000000000000', // Default for non-tenant webhooks
      provider_id: providerId,
      event_type: eventType,
      event_id: eventId,
      headers: headersObj,
      payload,
      status: 'received',
      ip_address: ipAddress,
      user_agent: userAgent,
    });
    
    // Verify signature based on provider
    let signatureValid = true;
    const config = tenantId ? await getIntegrationConfig(providerId, tenantId) : null;
    
    switch (providerId) {
      case 'twilio': {
        const twilioSignature = req.headers.get('x-twilio-signature');
        const authToken = Deno.env.get('TWILIO_AUTH_TOKEN') || config?.webhookSecret;
        if (twilioSignature && authToken) {
          signatureValid = await verifyTwilioSignature(
            twilioSignature,
            url.toString(),
            payload as Record<string, string>,
            authToken
          );
        }
        break;
      }
      
      case 'sendgrid': {
        const sgSignature = req.headers.get('x-twilio-email-event-webhook-signature');
        const sgTimestamp = req.headers.get('x-twilio-email-event-webhook-timestamp');
        const verificationKey = Deno.env.get('SENDGRID_WEBHOOK_KEY') || config?.webhookSecret;
        if (sgSignature && sgTimestamp && verificationKey) {
          signatureValid = verifySendGridSignature(sgSignature, sgTimestamp, bodyText, verificationKey);
        }
        break;
      }
      
      default: {
        const genericSignature = req.headers.get('x-webhook-signature') || 
                                 req.headers.get('x-signature');
        const secret = config?.webhookSecret;
        if (genericSignature && secret) {
          signatureValid = await verifyGenericHmacSignature(genericSignature, bodyText, secret);
        }
      }
    }
    
    if (!signatureValid) {
      console.error(`Invalid signature for ${providerId} webhook`);
      if (logId) {
        await updateWebhookLog(logId, 'failed', 'Invalid signature');
      }
      return new Response(
        JSON.stringify({ error: 'Invalid signature' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Process webhook based on provider
    const effectiveTenantId = tenantId || '00000000-0000-0000-0000-000000000000';
    
    try {
      switch (providerId) {
        case 'twilio':
          await handleTwilioEvent(eventType, payload, effectiveTenantId);
          break;
          
        case 'sendgrid':
          const events = Array.isArray(payload) ? payload : [payload];
          await handleSendGridEvent(events as Array<Record<string, unknown>>, effectiveTenantId);
          break;
          
        case 'plaid':
          await handlePlaidEvent(eventType, payload, effectiveTenantId);
          break;
          
        default:
          await handleGenericWebhook(providerId, eventType, payload, effectiveTenantId);
      }
      
      // Update log with success
      if (logId) {
        const processingTime = Date.now() - startTime;
        await supabase
          .from('integration_webhook_logs')
          .update({
            status: 'processed',
            processed_at: new Date().toISOString(),
            processing_duration_ms: processingTime,
          })
          .eq('id', logId);
      }
      
      // Update integration last_sync
      if (tenantId) {
        await supabase
          .from('tenant_integrations')
          .update({
            last_sync_at: new Date().toISOString(),
            last_successful_sync_at: new Date().toISOString(),
            error_count: 0,
          })
          .eq('tenant_id', tenantId)
          .eq('provider_id', providerId);
      }
      
      return new Response(
        JSON.stringify({ received: true, status: 'processed' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
      
    } catch (processingError) {
      console.error(`Error processing ${providerId} webhook:`, processingError);
      
      if (logId) {
        await updateWebhookLog(
          logId, 
          'failed', 
          processingError instanceof Error ? processingError.message : 'Processing failed'
        );
      }
      
      // Update integration with error
      if (tenantId) {
        await supabase.rpc('handle_integration_error', {
          p_integration_id: tenantId,
          p_error_message: processingError instanceof Error ? processingError.message : 'Unknown error'
        });
      }
      
      throw processingError;
    }
    
  } catch (error) {
    console.error('Webhook handler error:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Webhook handler failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
