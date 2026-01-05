// Edge Function: Import Leads from CSV
// Importa leads desde un archivo CSV

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface CSVRow {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  source?: string;
  status?: string;
  budget_min?: string;
  budget_max?: string;
  move_in_date?: string;
  notes?: string;
  property_interest?: string;
  [key: string]: string | undefined;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'No authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Verificar usuario
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Obtener usuario y tenant
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('tenant_id')
      .eq('id', user.id)
      .single();

    if (userError || !userData) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    const assignTo = formData.get('assign_to') as string | null;
    const defaultSource = formData.get('default_source') as string || 'website';

    if (!file) {
      return new Response(
        JSON.stringify({ error: 'No file provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const csvContent = await file.text();
    const rows = parseCSV(csvContent);

    if (rows.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No data found in CSV' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const results = {
      total: rows.length,
      imported: 0,
      failed: 0,
      errors: [] as { row: number; error: string }[],
    };

    // Procesar cada fila
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      
      try {
        // Validar campos requeridos
        if (!row.first_name || !row.last_name) {
          results.failed++;
          results.errors.push({ row: i + 2, error: 'first_name y last_name son requeridos' });
          continue;
        }

        // Verificar duplicado por email
        if (row.email) {
          const { data: existing } = await supabase
            .from('leads')
            .select('id')
            .eq('tenant_id', userData.tenant_id)
            .eq('email', row.email)
            .single();

          if (existing) {
            results.failed++;
            results.errors.push({ row: i + 2, error: `Email duplicado: ${row.email}` });
            continue;
          }
        }

        // Preparar lead
        const lead = {
          tenant_id: userData.tenant_id,
          first_name: row.first_name.trim(),
          last_name: row.last_name.trim(),
          email: row.email?.trim() || null,
          phone: row.phone?.trim() || null,
          source: mapSource(row.source) || defaultSource,
          status: mapStatus(row.status) || 'new',
          budget_min: row.budget_min ? parseFloat(row.budget_min.replace(/[^0-9.-]/g, '')) : null,
          budget_max: row.budget_max ? parseFloat(row.budget_max.replace(/[^0-9.-]/g, '')) : null,
          move_in_date: parseDate(row.move_in_date),
          notes: row.notes?.trim() || null,
          assigned_to: assignTo || null,
          created_by: user.id,
          metadata: {
            imported: true,
            import_date: new Date().toISOString(),
            original_data: row,
          },
        };

        const { error: insertError } = await supabase.from('leads').insert(lead);

        if (insertError) {
          results.failed++;
          results.errors.push({ row: i + 2, error: insertError.message });
        } else {
          results.imported++;
        }
      } catch (error) {
        results.failed++;
        results.errors.push({ row: i + 2, error: error.message });
      }
    }

    return new Response(
      JSON.stringify(results),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Import error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to import leads', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function parseCSV(content: string): CSVRow[] {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];

  // Obtener headers (primera línea)
  const headers = lines[0].split(',').map(h => 
    h.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_')
  );

  // Mapear nombres de columnas comunes
  const headerMap: Record<string, string> = {
    'nombre': 'first_name',
    'apellido': 'last_name',
    'apellidos': 'last_name',
    'correo': 'email',
    'correo_electronico': 'email',
    'telefono': 'phone',
    'celular': 'phone',
    'movil': 'phone',
    'origen': 'source',
    'fuente': 'source',
    'estado': 'status',
    'presupuesto_min': 'budget_min',
    'presupuesto_minimo': 'budget_min',
    'presupuesto_max': 'budget_max',
    'presupuesto_maximo': 'budget_max',
    'fecha_mudanza': 'move_in_date',
    'fecha_entrada': 'move_in_date',
    'notas': 'notes',
    'comentarios': 'notes',
  };

  const normalizedHeaders = headers.map(h => headerMap[h] || h);

  // Parsear filas
  return lines.slice(1).map(line => {
    const values = parseCSVLine(line);
    const row: CSVRow = {};
    
    normalizedHeaders.forEach((header, i) => {
      if (values[i]) {
        row[header] = values[i].trim();
      }
    });

    return row;
  }).filter(row => Object.keys(row).length > 0);
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);

  return result;
}

function mapSource(source?: string): string | null {
  if (!source) return null;
  
  const sourceMap: Record<string, string> = {
    'web': 'website',
    'sitio web': 'website',
    'pagina web': 'website',
    'referido': 'referral',
    'referencia': 'referral',
    'facebook': 'social_media',
    'instagram': 'social_media',
    'linkedin': 'social_media',
    'redes sociales': 'social_media',
    'correo': 'email',
    'telefono': 'phone',
    'llamada': 'phone',
    'visita': 'walk_in',
    'socio': 'partner',
    'publicidad': 'ads',
  };

  const normalized = source.toLowerCase().trim();
  return sourceMap[normalized] || source.toLowerCase();
}

function mapStatus(status?: string): string | null {
  if (!status) return null;

  const statusMap: Record<string, string> = {
    'nuevo': 'new',
    'contactado': 'contacted',
    'calificado': 'qualified',
    'tour': 'touring',
    'negociando': 'negotiating',
    'ganado': 'won',
    'perdido': 'lost',
  };

  const normalized = status.toLowerCase().trim();
  return statusMap[normalized] || status.toLowerCase();
}

function parseDate(dateStr?: string): string | null {
  if (!dateStr) return null;

  // Intentar parsear diferentes formatos
  const formats = [
    /^(\d{4})-(\d{2})-(\d{2})$/, // YYYY-MM-DD
    /^(\d{2})\/(\d{2})\/(\d{4})$/, // DD/MM/YYYY
    /^(\d{2})-(\d{2})-(\d{4})$/, // DD-MM-YYYY
  ];

  for (const format of formats) {
    const match = dateStr.match(format);
    if (match) {
      try {
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
          return date.toISOString().split('T')[0];
        }
      } catch {
        continue;
      }
    }
  }

  return null;
}
