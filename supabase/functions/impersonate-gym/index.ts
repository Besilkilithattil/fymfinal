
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
      console.error("Missing env vars: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
      return new Response(
        JSON.stringify({ success: false, error: "Server configuration error" }),
        { 
          status: 500, 
          headers: { 
            "Content-Type": "application/json", 
            "Access-Control-Allow-Origin": "*" 
          } 
        }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Extract JWT from Authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ success: false, error: "Unauthorized - no token" }), {
        status: 401,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    const jwt = authHeader.replace("Bearer ", "");

    // Verify the JWT and get the user
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(jwt);
    if (authError || !user) {
      console.error("Auth verification failed:", authError?.message);
      return new Response(JSON.stringify({ success: false, error: "Unauthorized - invalid token" }), {
        status: 401,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    // Verify super admin role
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Profile lookup failed:", profileError.message);
      return new Response(JSON.stringify({ success: false, error: "Failed to verify user role" }), {
        status: 500,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    if (!profile || profile.role !== "super_admin") {
      return new Response(JSON.stringify({ success: false, error: "Forbidden: Super Admin access required" }), {
        status: 403,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    const body = await req.json();
    const { gymId } = body;
    if (!gymId) {
      return new Response(JSON.stringify({ success: false, error: "gymId is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    // Fetch gym data
    const { data: gym, error: gymError } = await supabaseAdmin
      .from("gyms")
      .select("*")
      .eq("id", gymId)
      .maybeSingle();

    if (gymError) {
      console.error("Gym lookup failed:", gymError.message);
      return new Response(JSON.stringify({ success: false, error: "Failed to fetch gym data" }), {
        status: 500,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    if (!gym) {
      return new Response(JSON.stringify({ success: false, error: "Gym not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    // Get IP info from request headers
    const forwardedFor = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "unknown";
    const userAgent = req.headers.get("user-agent") || "unknown";

    // Create audit log entry
    let auditLogId: string | null = null;
    try {
      const { data: auditLog, error: auditError } = await supabaseAdmin
        .from("gym_impersonation_logs")
        .insert({
          super_admin_user_id: user.id,
          target_gym_id: gymId,
          target_gym_name: gym.name,
          started_at: new Date().toISOString(),
          ip_info: JSON.stringify({ ip: forwardedFor, user_agent: userAgent }),
          status: "active",
        })
        .select("id")
        .single();

      if (!auditError && auditLog) {
        auditLogId = auditLog.id;
      } else {
        console.error("Failed to create audit log:", auditError?.message);
      }
    } catch (auditErr) {
      console.error("Audit log creation exception:", String(auditErr));
    }

    // Return gym data + audit log ID
    return new Response(JSON.stringify({
      success: true,
      gym: {
        id: gym.id,
        name: gym.name,
        owner_name: gym.owner_name,
        email: gym.email,
        location: gym.location,
        city: gym.city,
        gym_type: gym.gym_type,
        plan: gym.plan,
        status: gym.status,
        modules: gym.modules || [],
        members_count: gym.members_count || 0,
      },
      impersonationLogId: auditLogId,
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  } catch (err) {
    console.error("Impersonation error:", String(err));
    return new Response(JSON.stringify({ success: false, error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  }
});
