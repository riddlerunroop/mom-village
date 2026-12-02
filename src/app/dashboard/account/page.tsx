import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";
import AccountForm from "./AccountForm";
import PushSubscribeButton from "@/components/PushSubscribeButton";
import BlockedList from "@/components/BlockedList";
import DeleteAccountRequest from "@/components/DeleteAccountRequest";
import MembershipOptions from "@/components/MembershipOptions";
import CancelButton from "@/components/CancelButton";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-line last:border-0">
      <span className="text-xs uppercase tracking-[0.08em] text-ink/45 font-semibold">
        {label}
      </span>
      <span className="text-sm text-ink/85 font-medium">{value}</span>
    </div>
  );
}

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("mom_name, baby_name, baby_dob, due_date, city")
    .eq("id", user!.id)
    .maybeSingle();

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("status, plan, current_period_end, cancel_at_period_end")
    .eq("user_id", user!.id)
    .eq("status", "active")
    .maybeSingle();

  const periodEndLabel = subscription?.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  // Yearly one-time pass (₹4,400) — latest still-valid paid pass, if any.
  const { data: passRows } = await supabase
    .from("user_membership_passes")
    .select("expires_at")
    .eq("user_id", user!.id)
    .eq("status", "paid")
    .gt("expires_at", new Date().toISOString())
    .order("expires_at", { ascending: false })
    .limit(1);
  const yearlyPass = passRows?.[0] ?? null;
  const passEndLabel = yearlyPass
    ? new Date(yearlyPass.expires_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  const subscriptionLabel = subscription
    ? subscription.cancel_at_period_end
      ? `Cancelling — active until ${periodEndLabel ?? "your current period ends"}`
      : `Active — monthly${periodEndLabel ? ` (next charge ${periodEndLabel})` : ""}`
    : yearlyPass
    ? `Active — yearly (access until ${passEndLabel}, does not auto-renew)`
    : "Not subscribed";

  const { data: deletionRequest } = await supabase
    .from("account_deletion_requests")
    .select("status")
    .eq("user_id", user!.id)
    .eq("status", "pending")
    .maybeSingle();

  return (
    <main className="max-w-[900px] mx-auto px-6 py-10">
      <div className="mb-2 text-xs uppercase tracking-[0.12em] text-sage-deep font-semibold">
        your account
      </div>
      <h1 className="font-display text-[30px] text-indigo mb-8">
        Account details
      </h1>

      <div className="bg-ivory-2 rounded-2xl border border-line px-6 py-2 mb-8">
        <Row
          label="Phone"
          value={user!.phone ? `+${user!.phone.replace(/^\+/, "")}` : "—"}
        />
        <Row label="Membership" value={subscriptionLabel} />
      </div>

      <h2 className="font-display text-lg text-indigo mb-4">Edit your details</h2>
      <AccountForm
        momName={profile?.mom_name ?? ""}
        babyName={profile?.baby_name ?? ""}
        city={profile?.city ?? ""}
        babyDob={profile?.baby_dob ?? ""}
        dueDate={profile?.due_date ?? ""}
      />

      <div className="bg-ivory-2 rounded-2xl border border-line p-6 mt-8">
        <h2 className="font-display text-lg text-indigo mb-1">Reminders</h2>
        <p className="text-sm text-ink/65 mb-4">
          Get a notification on this device when a vaccination dose is due.
        </p>
        <PushSubscribeButton />
      </div>

      <div className="bg-ivory-2 rounded-2xl border border-line p-6 mt-8">
        <h2 className="font-display text-lg text-indigo mb-1">Blocked members</h2>
        <p className="text-sm text-ink/65 mb-4">
          Mothers you&apos;ve blocked in Community — you won&apos;t see their
          posts or replies. Unblock anytime.
        </p>
        <BlockedList />
      </div>

      <div className="bg-ivory-2 rounded-2xl border border-line p-6 mt-8">
        <h2 className="font-display text-lg text-indigo mb-1">Membership</h2>
        {subscription ? (
          <>
            <p className="text-sm font-semibold text-ink/85 mt-3 mb-1">
              Cancel subscription
            </p>
            {subscription.cancel_at_period_end ? (
              <p className="text-sm text-sage-deep mb-4">
                Cancellation scheduled — you won&apos;t be charged again,
                and your access stays active until{" "}
                {periodEndLabel ?? "the end of your current period"}.
              </p>
            ) : (
              <>
                <p className="text-sm text-ink/65 mb-4">
                  Cancelling stops future renewals while keeping your
                  access active until the end of your current paid period.
                  You won&apos;t be charged again. See our{" "}
                  <Link href="/refund-policy" className="underline text-gold-deep font-semibold">
                    Cancellation &amp; Refund Policy
                  </Link>
                  .
                </p>
                <CancelButton currentPeriodEndLabel={periodEndLabel} />
              </>
            )}
          </>
        ) : yearlyPass ? (
          <p className="text-sm text-ink/65 mb-4">
            Your yearly membership is paid up to {passEndLabel}. It
            won&apos;t renew by itself and there&apos;s nothing to cancel — you
            can renew here whenever you like, and the new year starts when
            this one ends.
          </p>
        ) : (
          <p className="text-sm text-ink/65 mb-4">
            You don&apos;t currently have an active membership.
          </p>
        )}
        {subscription && (
          <p className="text-xs text-ink/55 mb-2">
            Billed monthly through Razorpay. A receipt is emailed to you after
            every payment.
          </p>
        )}
        {!subscription && <MembershipOptions />}
      </div>

      <div className="bg-ivory-2 rounded-2xl border border-line p-6 mt-8">
        <h2 className="font-display text-lg text-indigo mb-1">Privacy &amp; account deletion</h2>
        <p className="text-sm text-ink/65 mb-4">
          See our{" "}
          <Link href="/privacy" className="underline text-gold-deep font-semibold">
            Privacy Policy
          </Link>{" "}
          for what we collect and how it&apos;s used. You can request full
          deletion of your account and personal data below.
        </p>
        <DeleteAccountRequest alreadyRequested={Boolean(deletionRequest)} />
      </div>

      <div className="flex items-center gap-5 mt-8">
        <Link
          href="/"
          className="text-xs font-semibold text-ink/60 hover:text-indigo transition-colors"
        >
          ← Back to homepage
        </Link>
        <SignOutButton />
      </div>
    </main>
  );
}
