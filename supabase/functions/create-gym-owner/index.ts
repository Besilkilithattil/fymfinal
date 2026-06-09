
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      console.error("[create-gym-owner] Missing environment variables");
      return new Response(
        JSON.stringify({ error: "Server configuration error: missing environment variables" }),
        { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const body = await req.json();
    console.log("[create-gym-owner] Request received:", JSON.stringify({ ...body, temp_password: body.temp_password ? "***" : undefined }));

    const { email, full_name, gym_id, mobile, temp_password } = body;

    if (!email || !gym_id) {
      console.error("[create-gym-owner] Missing required fields");
      return new Response(
        JSON.stringify({ error: "Email and gym_id are required" }),
        { status: 400, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }

    if (temp_password && typeof temp_password === "string" && temp_password.length < 8) {
      return new Response(
        JSON.stringify({ error: "Custom password must be at least 8 characters" }),
        { status: 400, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }

    const hasCustomPassword = temp_password && typeof temp_password === "string" && temp_password.length >= 8;
    const finalPassword = hasCustomPassword ? temp_password : generateTempPassword(12);
    const passwordChanged = false;
    const firstLoginCompleted = false;

    console.log("[create-gym-owner] Creating auth user:", { email, hasCustomPassword, gym_id });

    const { data: createData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: finalPassword,
      email_confirm: true,
      user_metadata: { full_name: full_name || "" },
    });

    if (createError) {
      console.error("[create-gym-owner] Auth user creation failed:", createError.message);

      if (createError.message.includes("already been registered")) {
        console.log("[create-gym-owner] Email already registered, updating existing user...");
        const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
        const match = existingUsers?.users?.find((u) => u.email === email);
        if (match) {
          const newPassword = hasCustomPassword ? temp_password : generateTempPassword(12);

          const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(match.id, {
            password: newPassword,
            email_confirm: true,
          });

          if (updateErr) {
            return new Response(
              JSON.stringify({ error: "Failed to update existing user: " + updateErr.message }),
              { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
            );
          }

          const { error: profileError } = await supabaseAdmin
            .from("profiles")
            .upsert({
              id: match.id,
              email,
              full_name: full_name || "Gym Owner",
              role: "gym_owner",
              gym_id,
              mobile: mobile || null,
              is_active: true,
              password_changed: false,
              first_login_completed: false,
              created_at: new Date().toISOString(),
            }, { onConflict: "id" });

          if (profileError) {
            return new Response(
              JSON.stringify({ error: "Profile upsert failed: " + profileError.message }),
              { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
            );
          }

          const { error: gymUpdateError } = await supabaseAdmin
            .from("gyms")
            .update({ owner_user_id: match.id })
            .eq("id", gym_id);

          if (gymUpdateError) {
            console.error("[create-gym-owner] Failed to update gym owner_user_id:", gymUpdateError.message);
          }

          const response: any = {
            success: true,
            user_id: match.id,
            email,
            full_name: full_name || "Gym Owner",
            gym_id,
            already_existed: true,
            password_changed: false,
            first_login_completed: false,
          };

          if (!hasCustomPassword) {
            response.temp_password = newPassword;
          }

          console.log("[create-gym-owner] Existing user update succeeded");
          return new Response(JSON.stringify(response), {
            status: 200,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
          });
        }

        return new Response(
          JSON.stringify({ error: "Email already registered but user not found" }),
          { status: 400, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
        );
      }

      return new Response(
        JSON.stringify({ error: createError.message }),
        { status: 400, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }

    const userId = createData.user?.id;
    if (!userId) {
      return new Response(
        JSON.stringify({ error: "User creation returned no ID" }),
        { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }

    console.log("[create-gym-owner] Auth user created:", userId);

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .insert({
        id: userId,
        email,
        full_name: full_name || "Gym Owner",
        role: "gym_owner",
        gym_id,
        mobile: mobile || null,
        is_active: true,
        password_changed: passwordChanged,
        first_login_completed: firstLoginCompleted,
        created_at: new Date().toISOString(),
      });

    if (profileError) {
      return new Response(
        JSON.stringify({ error: "Profile creation failed: " + profileError.message }),
        { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }

    const { error: gymUpdateError } = await supabaseAdmin
      .from("gyms")
      .update({ owner_user_id: userId })
      .eq("id", gym_id);

    if (gymUpdateError) {
      console.error("[create-gym-owner] Failed to update gym owner_user_id:", gymUpdateError.message);
    }

    const response: any = {
      success: true,
      user_id: userId,
      email,
      full_name: full_name || "Gym Owner",
      gym_id,
      password_changed: passwordChanged,
      first_login_completed: firstLoginCompleted,
    };

    if (!hasCustomPassword) {
      response.temp_password = finalPassword;
    }

    console.log("[create-gym-owner] Success");
    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  } catch (err) {
    console.error("[create-gym-owner] Unexpected error:", String(err));
    return new Response(
      JSON.stringify({ error: "Internal server error: " + String(err) }),
      { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
    );
  }
});

function generateTempPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$";
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => chars[b % chars.length]).join("");
}
