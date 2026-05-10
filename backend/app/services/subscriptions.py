from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

from app.models import BillingCycle, Clinic, SubscriptionPlan, SubscriptionStatus


@dataclass(frozen=True)
class PlanDefinition:
    id: SubscriptionPlan
    name: str
    monthly_price_cents: int
    annual_price_cents: int
    ai_enabled: bool
    ai_model: str | None
    ai_confidence_threshold: float
    monthly_ai_request_limit: int
    max_doctors: int
    max_monthly_appointments: int | None
    features: tuple[str, ...]


PLAN_CATALOG: dict[SubscriptionPlan, PlanDefinition] = {
    SubscriptionPlan.free: PlanDefinition(
        id=SubscriptionPlan.free,
        name="Free",
        monthly_price_cents=0,
        annual_price_cents=0,
        ai_enabled=False,
        ai_model=None,
        ai_confidence_threshold=1.0,
        monthly_ai_request_limit=0,
        max_doctors=1,
        max_monthly_appointments=50,
        features=(
            "Manual appointment dashboard",
            "One doctor profile",
            "Basic appointment types",
            "WhatsApp messages escalated to staff",
        ),
    ),
    SubscriptionPlan.pro: PlanDefinition(
        id=SubscriptionPlan.pro,
        name="Pro",
        monthly_price_cents=2900,
        annual_price_cents=29000,
        ai_enabled=True,
        ai_model="llama-3.1-8b-instant",
        ai_confidence_threshold=0.82,
        monthly_ai_request_limit=2_000,
        max_doctors=10,
        max_monthly_appointments=None,
        features=(
            "WhatsApp AI booking assistant",
            "Booking, cancel, and reschedule intent detection",
            "Automated 24h and 2h reminders",
            "Google Calendar sync",
        ),
    ),
    SubscriptionPlan.elite: PlanDefinition(
        id=SubscriptionPlan.elite,
        name="Elite",
        monthly_price_cents=7900,
        annual_price_cents=79000,
        ai_enabled=True,
        ai_model="llama-3.3-70b-versatile",
        ai_confidence_threshold=0.78,
        monthly_ai_request_limit=12_000,
        max_doctors=50,
        max_monthly_appointments=None,
        features=(
            "Stronger AI model for complex patient language",
            "Higher monthly AI usage",
            "Lower confidence threshold with safer escalation",
            "Priority clinic operations features",
        ),
    ),
}


def get_plan(plan: SubscriptionPlan | str) -> PlanDefinition:
    if isinstance(plan, str):
        plan = SubscriptionPlan(plan)
    return PLAN_CATALOG[plan]


def plan_price_cents(plan: SubscriptionPlan, billing_cycle: BillingCycle) -> int:
    definition = get_plan(plan)
    if billing_cycle == BillingCycle.annual:
        return definition.annual_price_cents
    return definition.monthly_price_cents


def subscription_period_end(start: datetime, billing_cycle: BillingCycle) -> datetime:
    if billing_cycle == BillingCycle.annual:
        return start + timedelta(days=365)
    return start + timedelta(days=30)


def change_clinic_subscription(
    db: Session,
    clinic: Clinic,
    plan: SubscriptionPlan,
    billing_cycle: BillingCycle,
) -> Clinic:
    now = datetime.now(UTC)
    clinic.subscription_plan = plan
    clinic.subscription_billing_cycle = billing_cycle
    clinic.subscription_status = SubscriptionStatus.active
    clinic.subscription_started_at = now
    clinic.subscription_current_period_end = subscription_period_end(now, billing_cycle)
    clinic.ai_requests_used_this_month = 0
    clinic.ai_requests_period_start = now
    db.commit()
    db.refresh(clinic)
    return clinic


def reset_ai_usage_if_needed(clinic: Clinic) -> None:
    now = datetime.now(UTC)
    period_start = clinic.ai_requests_period_start
    if period_start is None or period_start.replace(tzinfo=UTC) <= now - timedelta(days=30):
        clinic.ai_requests_used_this_month = 0
        clinic.ai_requests_period_start = now


def can_use_ai(clinic: Clinic) -> tuple[bool, str | None]:
    if clinic.subscription_status != SubscriptionStatus.active:
        return False, "subscription_inactive"

    plan = get_plan(clinic.subscription_plan)
    if not plan.ai_enabled:
        return False, "ai_not_in_plan"

    reset_ai_usage_if_needed(clinic)
    if clinic.ai_requests_used_this_month >= plan.monthly_ai_request_limit:
        return False, "ai_quota_exceeded"
    return True, None


def record_ai_request(clinic: Clinic) -> None:
    reset_ai_usage_if_needed(clinic)
    clinic.ai_requests_used_this_month += 1

