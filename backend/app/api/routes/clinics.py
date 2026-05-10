from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_clinic_for_admin, get_current_admin, get_db
from app.models import AdminUser, Clinic, Holiday
from app.schemas import ClinicCreate, ClinicRead, ClinicUpdate, HolidayCreate, HolidayRead


router = APIRouter(prefix="/clinics", tags=["clinics"])


@router.get("", response_model=list[ClinicRead])
def list_clinics(current_admin: AdminUser = Depends(get_current_admin)) -> list[Clinic]:
    if current_admin.is_superuser:
        return current_admin.clinics
    return current_admin.clinics


@router.post("", response_model=ClinicRead, status_code=status.HTTP_201_CREATED)
def create_clinic(
    payload: ClinicCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> Clinic:
    clinic = Clinic(**payload.model_dump())
    clinic.admins.append(current_admin)
    db.add(clinic)
    db.commit()
    db.refresh(clinic)
    return clinic


@router.get("/{clinic_id}", response_model=ClinicRead)
def get_clinic(
    clinic_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> Clinic:
    return get_clinic_for_admin(db, current_admin, clinic_id)


@router.put("/{clinic_id}", response_model=ClinicRead)
def update_clinic(
    clinic_id: int,
    payload: ClinicUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> Clinic:
    clinic = get_clinic_for_admin(db, current_admin, clinic_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(clinic, field, value)
    db.commit()
    db.refresh(clinic)
    return clinic


@router.get("/{clinic_id}/holidays", response_model=list[HolidayRead])
def list_holidays(
    clinic_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> list[Holiday]:
    get_clinic_for_admin(db, current_admin, clinic_id)
    return (
        db.query(Holiday)
        .filter(Holiday.clinic_id == clinic_id)
        .order_by(Holiday.date)
        .all()
    )


@router.post("/{clinic_id}/holidays", response_model=HolidayRead, status_code=status.HTTP_201_CREATED)
def create_holiday(
    clinic_id: int,
    payload: HolidayCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> Holiday:
    get_clinic_for_admin(db, current_admin, clinic_id)
    holiday = Holiday(clinic_id=clinic_id, **payload.model_dump())
    db.add(holiday)
    db.commit()
    db.refresh(holiday)
    return holiday


@router.delete("/holidays/{holiday_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_holiday(
    holiday_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> None:
    holiday = db.get(Holiday, holiday_id)
    if not holiday:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Holiday not found.")
    get_clinic_for_admin(db, current_admin, holiday.clinic_id)
    db.delete(holiday)
    db.commit()
