// Ported verbatim from the web app's src/lib/subscription.ts. Works
// identically here since it just takes a SupabaseClient and a userId —
// no browser/server dependency either way.

import { SupabaseClient } from "@supabase/supabase-js";

export async function hasActiveSubscription(
  supabase: SupabaseClient,
  userId: string
): Promise<boolean> {
  const { data } = await supabase
    .from("subscriptions")
    .select("status, current_period_end")
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();

  if (data) {
    if (!data.current_period_end) return true;
    if (new Date(data.current_period_end) > new Date()) return true;
  }

  // Yearly one-time pass (₹4,400, 12 months) — see migration_76.
  const { data: passes } = await supabase
    .from("user_membership_passes")
    .select("expires_at")
    .eq("user_id", userId)
    .eq("status", "paid")
    .gt("expires_at", new Date().toISOString())
    .limit(1);

  return !!passes && passes.length > 0;
}
