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

    const { studentId } = await req.json();

    if (!studentId) {
      throw new Error('Student ID is required');
    }

    // Get student data including user_id
    const { data: student, error: studentError } = await supabaseClient
      .from('students')
      .select('user_id')
      .eq('id', studentId)
      .single();

    if (studentError) {
      throw new Error('Student not found');
    }

    // Delete face embeddings first
    await supabaseClient
      .from('face_embeddings')
      .delete()
      .eq('student_id', studentId);

    // Delete attendance records
    await supabaseClient
      .from('attendance')
      .delete()
      .eq('student_id', studentId);

    // Delete student record
    await supabaseClient
      .from('students')
      .delete()
      .eq('id', studentId);

    // Delete user account if exists
    if (student.user_id) {
      const { error: deleteUserError } = await supabaseClient.auth.admin.deleteUser(
        student.user_id
      );

      if (deleteUserError) {
        console.error('Error deleting user:', deleteUserError);
      }
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Student and associated data deleted successfully' }),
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
