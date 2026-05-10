import { useEffect, useMemo, useState } from "react";
import { Bot, Check, Crown, Gauge, ShieldCheck } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import { Button } from "../components/Button";
import type {
  BillingCycle,
  ClinicSubscription,
  SubscriptionCatalog,
  SubscriptionPlan,
  SubscriptionPlanDetails
} from "../types";

const planIcons: Record<SubscriptionPlan, typeof Bot> = {
  free: ShieldCheck,
  pro: Bot,
  elite: Crown
};

const planTone: Record<SubscriptionPlan, string> = {
  free: "bg-slate-100 text-slate-700",
  pro: "bg-cyan-50 text-cyan-700",
  elite: "bg-amber-50 text-amber-700"
};

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(cents / 100);
}

function priceFor(plan: SubscriptionPlanDetails, billingCycle: BillingCycle) {
  return billingCycle === "annual" ? plan.annual_price_cents : plan.monthly_price_cents;
}

export function BillingView({
  clinicId,
  onSubscriptionChanged
}: {
  clinicId: number;
  onSubscriptionChanged: (subscription: ClinicSubscription) => void;
}) {
  const { token } = useAuth();
  const [catalog, setCatalog] = useState<SubscriptionCatalog | null>(null);
  const [subscription, setSubscription] = useState<ClinicSubscription | null>(null);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [savingPlan, setSavingPlan] = useState<SubscriptionPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!token) return;
    const [plans, current] = await Promise.all([
      api.subscriptionPlans(token),
      api.subscription(token, clinicId)
    ]);
    setCatalog(plans);
    setSubscription(current);
    setBillingCycle(current.billing_cycle);
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Could not load billing."));
  }, [clinicId, token]);

  const currentPlan = useMemo(
    () => catalog?.plans.find((plan) => plan.id === subscription?.plan),
    [catalog, subscription]
  );

  async function choosePlan(plan: SubscriptionPlan) {
    if (!token) return;
    setSavingPlan(plan);
    setError(null);
    try {
      const updated = await api.updateSubscription(token, clinicId, {
        plan,
        billing_cycle: billingCycle
      });
      setSubscription(updated);
      onSubscriptionChanged(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update subscription.");
    } finally {
      setSavingPlan(null);
    }
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Billing</h1>
          <p className="mt-1 text-sm text-slate-500">
            AI access is controlled by the clinic subscription plan.
          </p>
        </div>
        <div className="grid w-full grid-cols-2 rounded-md border border-line bg-white p-1 shadow-sm sm:w-64">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={`h-9 rounded text-sm font-semibold ${
              billingCycle === "monthly" ? "bg-clinic-50 text-clinic-700" : "text-slate-500"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("annual")}
            className={`h-9 rounded text-sm font-semibold ${
              billingCycle === "annual" ? "bg-clinic-50 text-clinic-700" : "text-slate-500"
            }`}
          >
            Annual
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {subscription && currentPlan && (
        <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Current plan</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="text-2xl font-bold text-ink">{currentPlan.name}</span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  {subscription.status}
                </span>
              </div>
            </div>
            <div className="grid gap-1 text-sm text-slate-600 md:text-right">
              <span>
                AI usage: {subscription.ai_requests_used_this_month} /{" "}
                {subscription.monthly_ai_request_limit}
              </span>
              <span>{subscription.ai_model || "No AI model on this plan"}</span>
            </div>
          </div>
        </section>
      )}

      <section className="grid gap-4 xl:grid-cols-3">
        {(catalog?.plans ?? []).map((plan) => {
          const Icon = planIcons[plan.id];
          const isCurrent = subscription?.plan === plan.id && subscription.billing_cycle === billingCycle;
          const price = priceFor(plan, billingCycle);

          return (
            <article
              key={plan.id}
              className={`rounded-lg border bg-white p-5 shadow-soft ${
                plan.id === "pro" ? "border-clinic-600" : "border-line"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`grid h-11 w-11 place-items-center rounded-md ${planTone[plan.id]}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-bold text-ink">{plan.name}</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {plan.ai_enabled ? "AI booking enabled" : "Manual workflow"}
                    </p>
                  </div>
                </div>
                {plan.id === "pro" && (
                  <span className="rounded-full bg-clinic-50 px-3 py-1 text-xs font-semibold text-clinic-700">
                    Popular
                  </span>
                )}
              </div>

              <div className="mt-6">
                <span className="text-4xl font-bold text-ink">{formatPrice(price)}</span>
                <span className="ml-2 text-sm font-medium text-slate-500">
                  / {billingCycle === "annual" ? "year" : "month"}
                </span>
              </div>

              <div className="mt-5 rounded-md bg-slate-50 p-3 text-sm text-slate-700">
                <div className="flex items-center gap-2 font-semibold text-ink">
                  <Gauge className="h-4 w-4" aria-hidden="true" />
                  {plan.ai_enabled ? plan.ai_model : "AI locked"}
                </div>
                <p className="mt-1">
                  {plan.ai_enabled
                    ? `${plan.monthly_ai_request_limit.toLocaleString()} AI messages/month`
                    : "WhatsApp requests go to staff follow-up."}
                </p>
              </div>

              <ul className="mt-5 grid gap-3 text-sm text-slate-700">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-clinic-700" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="mt-6 w-full"
                variant={isCurrent ? "secondary" : "primary"}
                disabled={isCurrent || savingPlan === plan.id}
                onClick={() => choosePlan(plan.id)}
              >
                {isCurrent ? "Current plan" : savingPlan === plan.id ? "Saving..." : "Choose plan"}
              </Button>
            </article>
          );
        })}
      </section>
    </div>
  );
}

