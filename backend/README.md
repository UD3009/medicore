# MediCore — Backend (Phase 2)

Django + DRF API with PostgreSQL. Models mirror the frontend's data shapes so Phase 3
can switch the frontend from mock data to live API with no UI changes.

## Run locally

```bash
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # leave DATABASE_URL blank to use SQLite for a quick demo
python manage.py migrate
python manage.py seed_demo    # loads doctors, patients, appointments, bills
python manage.py runserver    # http://localhost:8000/api/
```

For **PostgreSQL**, set `DATABASE_URL=postgres://user:pass@host:5432/medicore` in `.env`.

## Demo logins (password `demo1234`)
admin@medicore.demo · doctor@medicore.demo · patient@medicore.demo

## Key endpoints
- `POST /api/auth/login/`  `POST /api/auth/register/`  `POST /api/auth/refresh/`
- `GET  /api/departments/`  `GET /api/doctors/?dept=1`  `GET /api/services/`
- `GET/POST /api/visits/`  `POST /api/visits/{id}/set_status/`
- `GET  /api/bills/?payment=Unpaid`  `POST /api/bills/{id}/add_charge/`
- `POST /api/payments/`  ← **mock gateway** (simulates success/failure, no Razorpay)
- `GET  /api/messages/`  (HL7 feed)   `GET /api/reports/` (admin only)

## Standards (student-project scope: standards-aware, not a legal certification)
- **ICD-10** diagnosis codes on `Visit.icd10_code`
- **CPT / LOINC** codes on `Service` (procedures vs lab tests) via `code_system`
- **HL7** event feed: `MessageLog` records ADT / DFT / ORM / BAR / ORU events
- **DPDP (India)**: `Patient.consent_given` + `consent_at`; `AuditLog` records access
- **HIPAA-style hygiene**: JWT auth, role-scoped querysets, hashed passwords, audit trail

## Notes
- Role scoping: patients see only their own visits/bills; doctors see their own visits;
  admins see everything. Reports are admin-only.
- Bills freeze unit prices (`BillDetail.unit_price`) so historical bills don't change if
  the price master updates. Payment status is derived from cumulative successful payments.
