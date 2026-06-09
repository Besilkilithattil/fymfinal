import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req: Request) => {
  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { email, password, full_name, role, gym_id } = await req.json();

    if (!email || !password) {
      return new Response(JSON.stringify({ error: "Email and password required" }), { status: 400 });
    }

    const { data: createData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: full_name || "" },
    });

    if (createError) {
      return new Response(JSON.stringify({ error: createError.message }), { status: 400 });
    }

    const userId = createData.user?.id;
    if (!userId) {
      return new Response(JSON.stringify({ error: "User creation returned no ID" }), { status: 500 });
    }

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .insert({
        id: userId,
        email,
        full_name: full_name || "Super Admin",
        role: role || "super_admin",
        gym_id: gym_id || null,
        is_active: true,
        created_at: new Date().toISOString(),
      });

    if (profileError) {
      return new Response(JSON.stringify({ error: "Profile creation failed: " + profileError.message }), { status: 500 });
    }

    return new Response(JSON.stringify({
      success: true,
      user_id: userId,
      email,
      role: role || "super_admin",
    }), { status: 200 });

  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
