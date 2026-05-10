from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_clinic_for_admin, get_current_admin, get_db
from app.models import AdminUser, Clinic
from app.schemas import (
    ClinicSubscriptionRead,
    SubscriptionCatalogRead,
    SubscriptionChangeRequest,
    SubscriptionPlanRead,
)
from app.services.subscriptions import (
    PLAN_CATALOG,
    change_clinic_subscription,
    get_plan,
    plan_price_cents,
)


router = APIRouter(prefix="/billing", tags=["billing"])


def _plan_to_schema(plan) -> SubscriptionPlanRead:
    return SubscriptionPlanRead(
        id=plan.id,
        name=plan.name,
        monthly_price_cents=plan.monthly_price_cents,
        annual_price_cents=plan.annual_price_cents,
        ai_enabled=plan.ai_enabled,
        ai_model=plan.ai_model,
        ai_confidence_threshold=plan.ai_confidence_threshold,
        monthly_ai_request_limit=plan.monthly_ai_request_limit,
        max_doctors=plan.max_doctors,
        max_monthly_appointments=plan.max_monthly_appointments,
        features=list(plan.features),
    )


def _subscription_to_schema(clinic: Clinic) -> ClinicSubscriptionRead:
    plan = get_plan(clinic.subscription_plan)
    return ClinicSubscriptionRead(
        clinic_id=clinic.id,
        plan=clinic.subscription_plan,
        billing_cycle=clinic.subscription_billing_cycle,
        status=clinic.subscription_status,
        current_period_end=clinic.subscription_current_period_end,
        ai_enabled=plan.ai_enabled,
        ai_model=plan.ai_model,
        monthly_ai_request_limit=plan.monthly_ai_request_limit,
        ai_requests_used_this_month=clinic.ai_requests_used_this_month,
        price_cents=plan_price_cents(clinic.subscription_plan, clinic.subscription_billing_cycle),
        features=list(plan.features),
    )


@router.get("/plans", response_model=SubscriptionCatalogRead)
def list_subscription_plans(
    _: AdminUser = Depends(get_current_admin),
) -> SubscriptionCatalogRead:
    return SubscriptionCatalogRead(plans=[_plan_to_schema(plan) for plan in PLAN_CATALOG.values()])


@router.get("/clinics/{clinic_id}/subscription", response_model=ClinicSubscriptionRead)
def get_subscription(
    clinic_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> ClinicSubscriptionRead:
    clinic = get_clinic_for_admin(db, current_admin, clinic_id)
    return _subscription_to_schema(clinic)


@router.put("/clinics/{clinic_id}/subscription", response_model=ClinicSubscriptionRead)
def update_subscription(
    clinic_id: int,
    payload: SubscriptionChangeRequest,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> ClinicSubscriptionRead:
    clinic = get_clinic_for_admin(db, current_admin, clinic_id)
    clinic = change_clinic_subscription(db, clinic, payload.plan, payload.billing_cycle)
    return _subscription_to_schema(clinic)

