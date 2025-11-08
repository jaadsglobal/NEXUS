Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        const { lead_id, assignment_strategy = 'round_robin' } = await req.json();

        if (!lead_id) {
            throw new Error('lead_id es requerido');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Configuración de Supabase faltante');
        }

        // Get auth token
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            throw new Error('No hay token de autorización');
        }

        // Get current user
        const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: {
                'Authorization': authHeader,
                'apikey': serviceRoleKey
            }
        });

        if (!userResponse.ok) {
            throw new Error('Token inválido');
        }

        const currentUser = await userResponse.json();
        const tenant_id = currentUser.user_metadata?.tenant_id;

        if (!tenant_id) {
            throw new Error('tenant_id no encontrado en el token');
        }

        // Fetch the lead
        const leadResponse = await fetch(
            `${supabaseUrl}/rest/v1/leads?id=eq.${lead_id}&select=*`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!leadResponse.ok) {
            throw new Error('Error al obtener el lead');
        }

        const leads = await leadResponse.json();
        const lead = leads[0];

        if (!lead) {
            throw new Error('Lead no encontrado');
        }

        if (lead.tenant_id !== tenant_id) {
            throw new Error('Acceso denegado: el lead pertenece a otro tenant');
        }

        // Get available agents in the tenant
        const agentsResponse = await fetch(
            `${supabaseUrl}/rest/v1/user_roles?tenant_id=eq.${tenant_id}&select=user_id,roles(name)`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!agentsResponse.ok) {
            throw new Error('Error al obtener agentes');
        }

        const userRoles = await agentsResponse.json();

        // Filter to get only agents
        const agentIds = userRoles
            .filter((ur: any) => ur.roles && (ur.roles.name === 'agent' || ur.roles.name === 'admin'))
            .map((ur: any) => ur.user_id);

        if (agentIds.length === 0) {
            throw new Error('No hay agentes disponibles para asignación');
        }

        // Get active users who are agents
        const usersResponse = await fetch(
            `${supabaseUrl}/rest/v1/users?tenant_id=eq.${tenant_id}&status=eq.active&id=in.(${agentIds.join(',')})&select=id,full_name`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!usersResponse.ok) {
            throw new Error('Error al obtener usuarios agentes');
        }

        const availableAgents = await usersResponse.json();

        if (availableAgents.length === 0) {
            throw new Error('No hay agentes activos disponibles');
        }

        // Assign based on strategy
        let assignedAgent;

        if (assignment_strategy === 'round_robin') {
            // Get lead counts per agent
            const leadsCountResponse = await fetch(
                `${supabaseUrl}/rest/v1/leads?tenant_id=eq.${tenant_id}&assigned_to=in.(${agentIds.join(',')})&status=neq.converted&status=neq.lost&select=assigned_to`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const assignedLeads = await leadsCountResponse.json();

            // Count leads per agent
            const leadCounts: Record<string, number> = {};
            availableAgents.forEach((agent: any) => {
                leadCounts[agent.id] = 0;
            });

            assignedLeads.forEach((lead: any) => {
                if (leadCounts[lead.assigned_to] !== undefined) {
                    leadCounts[lead.assigned_to]++;
                }
            });

            // Find agent with lowest count
            let minCount = Infinity;
            let selectedAgent = availableAgents[0];

            for (const agent of availableAgents) {
                const count = leadCounts[agent.id];
                if (count < minCount) {
                    minCount = count;
                    selectedAgent = agent;
                }
            }

            assignedAgent = selectedAgent;
        } else {
            // Random assignment as fallback
            assignedAgent = availableAgents[Math.floor(Math.random() * availableAgents.length)];
        }

        // Update the lead with assignment
        const now = new Date().toISOString();
        const updateResponse = await fetch(
            `${supabaseUrl}/rest/v1/leads?id=eq.${lead_id}`,
            {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify({
                    assigned_to: assignedAgent.id,
                    assigned_at: now,
                    updated_at: now
                })
            }
        );

        if (!updateResponse.ok) {
            const errorText = await updateResponse.text();
            throw new Error(`Error al asignar lead: ${errorText}`);
        }

        const updatedLead = await updateResponse.json();

        // Log the assignment in leads_history
        await fetch(`${supabaseUrl}/rest/v1/leads_history`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=minimal'
            },
            body: JSON.stringify({
                lead_id,
                tenant_id,
                old_assigned_to: lead.assigned_to,
                new_assigned_to: assignedAgent.id,
                change_type: 'assignment',
                changed_fields: { assigned_to: assignedAgent.id },
                notes: `Lead asignado automáticamente vía ${assignment_strategy}`,
                changed_by: currentUser.id
            })
        });

        return new Response(JSON.stringify({
            data: {
                lead_id,
                assigned_to: {
                    id: assignedAgent.id,
                    full_name: assignedAgent.full_name
                },
                strategy: assignment_strategy,
                assigned_at: now,
                updated_lead: updatedLead[0]
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Lead assignment error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'ASSIGNMENT_FAILED',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
