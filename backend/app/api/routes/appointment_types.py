from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_clinic_for_admin, get_current_admin, get_db
from app.models import AdminUser, AppointmentType
from app.schemas import AppointmentTypeCreate, AppointmentTypeRead, AppointmentTypeUpdate


router = APIRouter(tags=["appointment types"])


@router.get("/clinics/{clinic_id}/appointment-types", response_model=list[AppointmentTypeRead])
def list_appointment_types(
    clinic_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> list[AppointmentType]:
    get_clinic_for_admin(db, current_admin, clinic_id)
    return (
        db.query(AppointmentType)
        .filter(AppointmentType.clinic_id == clinic_id)
        .order_by(AppointmentType.name)
        .all()
    )


@router.post(
    "/clinics/{clinic_id}/appointment-types",
    response_model=AppointmentTypeRead,
    status_code=status.HTTP_201_CREATED,
)
def create_appointment_type(
    clinic_id: int,
    payload: AppointmentTypeCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> AppointmentType:
    get_clinic_for_admin(db, current_admin, clinic_id)
    appointment_type = AppointmentType(clinic_id=clinic_id, **payload.model_dump())
    db.add(appointment_type)
    db.commit()
    db.refresh(appointment_type)
    return appointment_type


@router.put("/appointment-types/{appointment_type_id}", response_model=AppointmentTypeRead)
def update_appointment_type(
    appointment_type_id: int,
    payload: AppointmentTypeUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> AppointmentType:
    appointment_type = db.get(AppointmentType, appointment_type_id)
    if not appointment_type:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Appointment type not found."
        )
    get_clinic_for_admin(db, current_admin, appointment_type.clinic_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(appointment_type, field, value)
    db.commit()
    db.refresh(appointment_type)
    return appointment_type


@router.delete("/appointment-types/{appointment_type_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_appointment_type(
    appointment_type_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> None:
    appointment_type = db.get(AppointmentType, appointment_type_id)
    if not appointment_type:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Appointment type not found."
        )
    get_clinic_for_admin(db, current_admin, appointment_type.clinic_id)
    appointment_type.is_active = False
    db.commit()

