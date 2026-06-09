import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    const { email, password, name, role, gymId, mobile } = await req.json();

    if (!email || !password || !name) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: email, password, name" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Check if auth user already exists for this email
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find((u: any) => u.email === email);
    
    let userId: string;

    if (existingUser) {
      // Auth user already exists — update password and confirm email
      userId = existingUser.id;
      const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(userId, {
        password,
        email_confirm: true,
        user_metadata: { name, job_role: role || "Trainer" },
      });
      if (updateErr) throw updateErr;
    } else {
      // Create new auth user
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name, job_role: role || "Trainer" },
      });

      if (authError) throw authError;
      userId = authUser.user.id;
    }

    // IMPORTANT: Always set profile role to "staff" for system auth/routing.
    // The actual job title (Trainer, Manager, etc.) is stored in the staff table.
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert({
        id: userId,
        email,
        full_name: name,
        role: "staff",
        gym_id: gymId || null,
        mobile: mobile || "",
        is_active: true,
        password_changed: false,
      }, { onConflict: "id" });

    if (profileError) throw profileError;

    return new Response(
      JSON.stringify({
        userId,
        message: "Staff account created successfully",
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[create-staff-account]", message);
    return new Response(
      JSON.stringify({ error: message }),
      {
        status: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});
