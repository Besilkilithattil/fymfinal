import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req: Request) => {
  const EMAIL = "admin@synghtech.in";
  const PASSWORD = "Admin@123456";

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Always try to find or create the auth user
    const { data: existingUsers, error: listError } = await supabaseAdmin.auth.admin.listUsers();

    if (listError) {
      return new Response(JSON.stringify({ error: "Failed to list users: " + listError.message }), { status: 500 });
    }

    const match = existingUsers?.users?.find(u => u.email === EMAIL);

    let userId: string;

    if (match) {
      userId = match.id;
      // Always reset password to known value so login always works
      await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: PASSWORD,
        email_confirm: true,
        user_metadata: { full_name: "Super Admin", role: "super_admin" },
      });
    } else {
      const { data: createData, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: EMAIL,
        password: PASSWORD,
        email_confirm: true,
        user_metadata: { full_name: "Super Admin", role: "super_admin" },
      });

      if (createError) {
        return new Response(JSON.stringify({ error: "Failed to create user: " + createError.message }), { status: 400 });
      }

      userId = createData.user!.id;
    }

    // Ensure profile record exists
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert({
        id: userId,
        email: EMAIL,
        full_name: "Super Admin",
        role: "super_admin",
        is_active: true,
        password_changed: true,
      }, { onConflict: "id" });

    if (profileError) {
      return new Response(JSON.stringify({ error: "Profile upsert failed: " + profileError.message }), { status: 500 });
    }

    return new Response(JSON.stringify({
      success: true,
      message: match ? "Super admin password reset to default." : "Super admin created!",
      email: EMAIL,
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
