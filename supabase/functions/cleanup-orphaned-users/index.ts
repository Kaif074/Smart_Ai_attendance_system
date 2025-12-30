import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Verify the user is authenticated
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token);
    
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    // Check if user is admin
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || profile?.role !== 'admin') {
      throw new Error('Unauthorized: Admin access required');
    }

    // Find and delete orphaned user accounts (profiles without students)
    const { data: orphanedProfiles, error: orphanedError } = await supabaseClient
      .from('profiles')
      .select('id, email')
      .eq('role', 'student')
      .is('id', null)
      .not('id', 'in', `(SELECT user_id FROM students WHERE user_id IS NOT NULL)`);

    if (orphanedError) {
      console.error('Error finding orphaned profiles:', orphanedError);
    }

    let deletedCount = 0;
    const deletedUsers: string[] = [];

    // Get all student profiles
    const { data: studentProfiles } = await supabaseClient
      .from('profiles')
      .select('id, email')
      .eq('role', 'student');

    if (studentProfiles) {
      for (const profile of studentProfiles) {
        // Check if this profile has a corresponding student record
        const { data: student } = await supabaseClient
          .from('students')
          .select('id')
          .eq('user_id', profile.id)
          .maybeSingle();

        if (!student) {
          // This is an orphaned account, delete it
          const { error: deleteError } = await supabaseClient.auth.admin.deleteUser(profile.id);
          
          if (!deleteError) {
            deletedCount++;
            deletedUsers.push(profile.email);
          } else {
            console.error(`Failed to delete user ${profile.email}:`, deleteError);
          }
        }
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Cleaned up ${deletedCount} orphaned user account(s)`,
        deletedUsers 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
