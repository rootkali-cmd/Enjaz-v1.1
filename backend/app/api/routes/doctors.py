from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_clinic_for_admin, get_current_admin, get_db
from app.models import AdminUser, Doctor, DoctorSchedule
from app.schemas import DoctorCreate, DoctorRead, DoctorUpdate


router = APIRouter(tags=["doctors"])


@router.get("/clinics/{clinic_id}/doctors", response_model=list[DoctorRead])
def list_doctors(
    clinic_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> list[Doctor]:
    get_clinic_for_admin(db, current_admin, clinic_id)
    return (
        db.query(Doctor)
        .options(selectinload(Doctor.schedules))
        .filter(Doctor.clinic_id == clinic_id)
        .order_by(Doctor.name)
        .all()
    )


@router.post(
    "/clinics/{clinic_id}/doctors",
    response_model=DoctorRead,
    status_code=status.HTTP_201_CREATED,
)
def create_doctor(
    clinic_id: int,
    payload: DoctorCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> Doctor:
    get_clinic_for_admin(db, current_admin, clinic_id)
    data = payload.model_dump(exclude={"schedules"})
    doctor = Doctor(clinic_id=clinic_id, **data)
    doctor.schedules = [DoctorSchedule(**schedule.model_dump()) for schedule in payload.schedules]
    db.add(doctor)
    db.commit()
    db.refresh(doctor)
    return doctor


@router.put("/doctors/{doctor_id}", response_model=DoctorRead)
def update_doctor(
    doctor_id: int,
    payload: DoctorUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> Doctor:
    doctor = db.get(Doctor, doctor_id)
    if not doctor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found.")
    get_clinic_for_admin(db, current_admin, doctor.clinic_id)

    data = payload.model_dump(exclude_unset=True, exclude={"schedules"})
    for field, value in data.items():
        setattr(doctor, field, value)
    if payload.schedules is not None:
        doctor.schedules = [DoctorSchedule(**schedule.model_dump()) for schedule in payload.schedules]
    db.commit()
    db.refresh(doctor)
    return doctor


@router.delete("/doctors/{doctor_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_doctor(
    doctor_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> None:
    doctor = db.get(Doctor, doctor_id)
    if not doctor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found.")
    get_clinic_for_admin(db, current_admin, doctor.clinic_id)
    doctor.is_active = False
    db.commit()

