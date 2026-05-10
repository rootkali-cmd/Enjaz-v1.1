# API Overview

Base URL: `/api/v1`

## Auth

- `POST /auth/login`
- `POST /auth/bootstrap`
- `GET /auth/me`

## Clinics

- `GET /clinics`
- `POST /clinics`
- `GET /clinics/{clinic_id}`
- `PUT /clinics/{clinic_id}`
- `GET /clinics/{clinic_id}/holidays`
- `POST /clinics/{clinic_id}/holidays`
- `DELETE /clinics/holidays/{holiday_id}`

## Billing

- `GET /billing/plans`
- `GET /billing/clinics/{clinic_id}/subscription`
- `PUT /billing/clinics/{clinic_id}/subscription`

## Doctors

- `GET /clinics/{clinic_id}/doctors`
- `POST /clinics/{clinic_id}/doctors`
- `PUT /doctors/{doctor_id}`
- `DELETE /doctors/{doctor_id}`

## Appointment Types

- `GET /clinics/{clinic_id}/appointment-types`
- `POST /clinics/{clinic_id}/appointment-types`
- `PUT /appointment-types/{appointment_type_id}`
- `DELETE /appointment-types/{appointment_type_id}`

## Appointments

- `GET /clinics/{clinic_id}/appointments`
- `POST /clinics/{clinic_id}/appointments`
- `PATCH /appointments/{appointment_id}`
- `DELETE /appointments/{appointment_id}`
- `GET /clinics/{clinic_id}/dashboard`

## WhatsApp

- `GET /webhooks/whatsapp`
- `POST /webhooks/whatsapp`
- `POST /webhooks/whatsapp/inbound`
