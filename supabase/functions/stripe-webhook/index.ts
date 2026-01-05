// Edge Function: Stripe Webhook Handler
// Maneja eventos de Stripe para suscripciones y pagos

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from 'https://esm.sh/stripe@14.14.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2023-10-16',
});

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!signature) {
      return new Response(
        JSON.stringify({ error: 'Missing stripe-signature header' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verificar firma del webhook
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return new Response(
        JSON.stringify({ error: 'Webhook signature verification failed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Received Stripe event:', event.type);

    // Guardar webhook entrante
    await supabase.from('webhooks_incoming').insert({
      source: 'stripe',
      event_type: event.type,
      payload: event,
      status: 'processing',
    });

    // Manejar eventos
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionCanceled(subscription);
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        await handleInvoicePaid(invoice);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        await handleInvoicePaymentFailed(invoice);
        break;
      }

      case 'customer.created': {
        const customer = event.data.object as Stripe.Customer;
        await handleCustomerCreated(customer);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    // Marcar webhook como completado
    await supabase
      .from('webhooks_incoming')
      .update({ status: 'completed', processed_at: new Date().toISOString() })
      .eq('payload->>id', event.id);

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(
      JSON.stringify({ error: 'Webhook handler failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const tenantId = session.metadata?.tenant_id;
  const planId = session.metadata?.plan_id;

  if (!tenantId) {
    console.error('No tenant_id in session metadata');
    return;
  }

  // Actualizar tenant con customer_id de Stripe
  await supabase
    .from('tenants')
    .update({ 
      stripe_customer_id: session.customer as string,
      updated_at: new Date().toISOString()
    })
    .eq('id', tenantId);

  console.log(`Checkout completed for tenant ${tenantId}`);
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  // Buscar tenant por stripe_customer_id
  const { data: tenant } = await supabase
    .from('tenants')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (!tenant) {
    console.error('Tenant not found for customer:', customerId);
    return;
  }

  // Mapear status de Stripe a nuestro enum
  const statusMap: Record<string, string> = {
    'active': 'active',
    'past_due': 'past_due',
    'canceled': 'canceled',
    'trialing': 'trialing',
    'incomplete': 'incomplete',
    'incomplete_expired': 'canceled',
    'unpaid': 'past_due',
  };

  const priceId = subscription.items.data[0]?.price?.id;
  
  // Buscar plan por price_id
  const { data: plan } = await supabase
    .from('plans')
    .select('*')
    .or(`stripe_price_id_monthly.eq.${priceId},stripe_price_id_yearly.eq.${priceId}`)
    .single();

  // Actualizar o crear suscripción
  await supabase
    .from('subscriptions')
    .upsert({
      tenant_id: tenant.id,
      plan_id: plan?.id,
      status: statusMap[subscription.status] || 'active',
      stripe_subscription_id: subscription.id,
      stripe_customer_id: customerId,
      amount: subscription.items.data[0]?.price?.unit_amount ? subscription.items.data[0].price.unit_amount / 100 : 0,
      currency: subscription.currency.toUpperCase(),
      billing_cycle: subscription.items.data[0]?.price?.recurring?.interval === 'year' ? 'yearly' : 'monthly',
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      trial_start: subscription.trial_start ? new Date(subscription.trial_start * 1000).toISOString() : null,
      trial_end: subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null,
      cancel_at: subscription.cancel_at ? new Date(subscription.cancel_at * 1000).toISOString() : null,
      canceled_at: subscription.canceled_at ? new Date(subscription.canceled_at * 1000).toISOString() : null,
      seats_limit: plan?.seats_limit,
      properties_limit: plan?.properties_limit,
      leads_monthly_limit: plan?.leads_monthly_limit,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'stripe_subscription_id',
    });

  // Actualizar settings del tenant
  if (plan) {
    await supabase
      .from('tenants')
      .update({
        settings: supabase.sql`
          jsonb_set(
            jsonb_set(settings, '{plan}', '"${plan.plan_type}"'),
            '{limits}',
            '{"seats": ${plan.seats_limit}, "properties": ${plan.properties_limit}, "leads_monthly": ${plan.leads_monthly_limit}}'::jsonb
          )
        `,
        updated_at: new Date().toISOString(),
      })
      .eq('id', tenant.id);
  }

  console.log(`Subscription updated for tenant ${tenant.id}: ${subscription.status}`);
}

async function handleSubscriptionCanceled(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const { data: tenant } = await supabase
    .from('tenants')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (!tenant) return;

  await supabase
    .from('subscriptions')
    .update({
      status: 'canceled',
      canceled_at: new Date().toISOString(),
      ended_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id);

  console.log(`Subscription canceled for tenant ${tenant.id}`);
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;

  const { data: tenant } = await supabase
    .from('tenants')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (!tenant) return;

  // Registrar pago
  await supabase.from('payments').insert({
    tenant_id: tenant.id,
    amount: (invoice.amount_paid || 0) / 100,
    currency: invoice.currency.toUpperCase(),
    status: 'completed',
    payment_type: 'subscription',
    stripe_invoice_id: invoice.id,
    stripe_payment_intent_id: invoice.payment_intent as string,
    description: invoice.description || `Invoice ${invoice.number}`,
    invoice_url: invoice.hosted_invoice_url,
    paid_at: new Date().toISOString(),
  });

  console.log(`Invoice paid for tenant ${tenant.id}: ${invoice.amount_paid}`);
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;

  const { data: tenant } = await supabase
    .from('tenants')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (!tenant) return;

  // Registrar pago fallido
  await supabase.from('payments').insert({
    tenant_id: tenant.id,
    amount: (invoice.amount_due || 0) / 100,
    currency: invoice.currency.toUpperCase(),
    status: 'failed',
    payment_type: 'subscription',
    stripe_invoice_id: invoice.id,
    description: `Failed: ${invoice.description || `Invoice ${invoice.number}`}`,
    failed_at: new Date().toISOString(),
    failure_message: 'Payment failed',
  });

  // Actualizar suscripción a past_due
  if (invoice.subscription) {
    await supabase
      .from('subscriptions')
      .update({ status: 'past_due', updated_at: new Date().toISOString() })
      .eq('stripe_subscription_id', invoice.subscription);
  }

  // TODO: Enviar notificación al admin del tenant

  console.log(`Invoice payment failed for tenant ${tenant.id}`);
}

async function handleCustomerCreated(customer: Stripe.Customer) {
  // Si el cliente tiene metadata con tenant_id, actualizar
  const tenantId = customer.metadata?.tenant_id;
  
  if (tenantId) {
    await supabase
      .from('tenants')
      .update({
        stripe_customer_id: customer.id,
        billing_email: customer.email,
        updated_at: new Date().toISOString(),
      })
      .eq('id', tenantId);

    console.log(`Customer created and linked to tenant ${tenantId}`);
  }
}
