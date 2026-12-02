import SubscribeButton from "./SubscribeButton";
import BuyButton from "./BuyButton";

// The two ways to join, shown side by side with the terms stated BEFORE
// payment (audit B1, 2026-12-02): price, billing cadence, renewal, and
// cancellation. Prices here must match PRICES in src/lib/razorpay.ts.
// `dark` = used on the indigo LockedPreview card.
export default function MembershipOptions({ dark = false }: { dark?: boolean }) {
  const box = dark
    ? "border-ivory/25 bg-ivory/5"
    : "border-line bg-ivory";
  const sub = dark ? "text-ivory/70" : "text-ink/65";

  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-3 max-w-[560px] mx-auto text-left">
        <div className={`rounded-xl border p-4 ${box}`}>
          <div className="font-display text-xl">₹499 / month</div>
          <p className={`text-xs mt-1 mb-3 ${sub}`}>
            Renews automatically every month. Cancel anytime — access stays
            until the end of the period you&apos;ve paid for.
          </p>
          <SubscribeButton label="Join monthly" />
        </div>
        <div className={`rounded-xl border p-4 ${box}`}>
          <div className="font-display text-xl">₹4,400 / year</div>
          <p className={`text-xs mt-1 mb-3 ${sub}`}>
            One payment for 12 months of access. Does not auto-renew — you
            choose whether to renew. Saves about 27% vs. paying monthly.
          </p>
          <BuyButton type="membership_year" label="Join for a year" />
        </div>
      </div>
      <p className={`text-[11px] mt-3 ${sub}`}>
        Includes the monthly chart, Care, Wealth, Rediscover, Community, all 6
        books and the Budget Map. Payments by Razorpay (UPI, cards, netbanking);
        receipts are emailed to you. No refunds — see our Cancellation &amp;
        Refund Policy.
      </p>
    </div>
  );
}
