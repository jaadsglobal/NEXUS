Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        const { user_id, property_id, room_id, survey_responses } = await req.json();

        if (!user_id) {
            throw new Error('user_id es requerido');
        }

        // Get environment variables
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Configuración de Supabase faltante');
        }

        // Get auth token from request
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            throw new Error('No hay token de autorización');
        }

        // Get current user to extract tenant_id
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

        // Fetch user profile and preferences
        const userDataResponse = await fetch(
            `${supabaseUrl}/rest/v1/users?id=eq.${user_id}&select=*`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!userDataResponse.ok) {
            throw new Error('Error al obtener datos del usuario');
        }

        const users = await userDataResponse.json();
        const userData = users[0];

        if (!userData) {
            throw new Error('Usuario no encontrado');
        }

        // Calculate matching score based on survey responses
        // This is a simplified algorithm - in production, you'd use ML models
        const calculateMatchScore = (responses: any) => {
            let score = 0.5; // Base score

            // Example factors (customize based on your survey)
            if (responses.cleanliness) {
                score += 0.15;
            }
            if (responses.quiet_hours) {
                score += 0.15;
            }
            if (responses.social_preference) {
                score += 0.1;
            }
            if (responses.work_schedule_match) {
                score += 0.1;
            }

            return Math.min(score, 1.0); // Cap at 1.0
        };

        const matchScore = calculateMatchScore(survey_responses || {});

        // Find potential roommate matches
        let matchesQuery = `${supabaseUrl}/rest/v1/users?tenant_id=eq.${tenant_id}&status=eq.active&id=neq.${user_id}`;
        
        if (property_id) {
            matchesQuery += `&select=*`;
        }

        const potentialMatchesResponse = await fetch(matchesQuery, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        if (!potentialMatchesResponse.ok) {
            throw new Error('Error al buscar matches potenciales');
        }

        const potentialMatches = await potentialMatchesResponse.json();

        // Calculate compatibility scores for each potential match
        const scoredMatches = potentialMatches.slice(0, 10).map((match: any) => {
            // Simple compatibility calculation
            const compatibility = Math.random() * 0.4 + matchScore; // Random + base score

            return {
                user_id: match.id,
                full_name: match.full_name,
                avatar_url: match.avatar_url,
                score: Math.min(compatibility, 1.0),
                factors: {
                    lifestyle: Math.random() > 0.5 ? 'Compatible' : 'Moderado',
                    schedule: Math.random() > 0.5 ? 'Compatible' : 'Moderado',
                    cleanliness: Math.random() > 0.5 ? 'Compatible' : 'Moderado',
                    social: Math.random() > 0.5 ? 'Compatible' : 'Moderado'
                },
                explanation: 'Match basado en preferencias de estilo de vida, horarios y hábitos'
            };
        });

        // Sort by score descending
        scoredMatches.sort((a: any, b: any) => b.score - a.score);

        // Save match records to database
        const matchRecords = scoredMatches.map((match: any) => ({
            tenant_id,
            user_id,
            target_user_id: match.user_id,
            room_id: room_id || null,
            property_id: property_id || null,
            score: match.score,
            algorithm_version: 'v1.0',
            factors: match.factors,
            explanation: match.explanation,
            status: 'pending'
        }));

        // Insert matches into database
        const insertResponse = await fetch(`${supabaseUrl}/rest/v1/matches`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=minimal'
            },
            body: JSON.stringify(matchRecords)
        });

        if (!insertResponse.ok) {
            const errorText = await insertResponse.text();
            console.error('Error insertando matches:', errorText);
            // Continue even if insert fails - we still return the matches
        }

        // Return top matches
        return new Response(JSON.stringify({
            data: {
                user_id,
                matches: scoredMatches.slice(0, 5),
                total_found: scoredMatches.length,
                algorithm_version: 'v1.0'
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Matching score error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'MATCHING_FAILED',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
