# MediCore — Frontend (Phase 1)

React + Vite frontend for the MediCore hospital platform. This phase is the
complete visual shell and runs standalone on mock data (no backend needed yet).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

Build for production:
```bash
npm run build && npm run preview
```

## Demo logins (mock — Phase 1)

The login page has a role picker. Use the **Fill demo** button, or:

| Role    | Email                   | Password |
|---------|-------------------------|----------|
| Patient | patient@medicore.demo   | demo1234 |
| Doctor  | doctor@medicore.demo    | demo1234 |
| Admin   | admin@medicore.demo     | demo1234 |

## What's here

- **Public site:** Home, Departments, Find a Doctor, Find Care (symptom→department
  finder — the flagship feature), Emergency, About, Contact.
- **Auth:** one Login with a role picker that routes to the right dashboard; patient Register.
- **Patient portal:** overview, 3-step booking wizard, appointments, itemised bills, profile.
- **Doctor portal:** today's schedule, status controls, active-visit page with a live
  running bill built from the service master, HL7 activity feed.
- **Admin portal:** revenue dashboard (weekly bars, department breakdown), manage doctors,
  departments, services & pricing, all bills, reports.

## Structure

```
src/
├── theme/        design tokens + all CSS (tokens, layout, dashboard)
├── components/   Icons, Navbar, Footer, Toast, DashLayout
├── auth/         AuthContext (mock), route guards
├── data/         mock.js — Phase 3 swaps this for live API of the same shape
└── pages/
    ├── public/   Home, Departments, Doctors, FindCare, Emergency, About, Contact
    ├── auth/     Login, Register
    ├── patient/  PatientPortal
    ├── doctor/   DoctorPortal
    └── admin/    AdminPortal
```

## Design

Thesis: **calm clinical confidence.** Deep teal-green (trust/care) on warm ivory,
one coral accent for human moments and CTAs, and **red reserved strictly for emergency**.
Display face Fraunces (warm serif) + Inter for UI.

## Next (Phase 2)

Django + DRF + PostgreSQL backend, models mirroring the mock data shapes, and a
`seed_demo` command so this frontend can switch from mock to live with no UI changes.

> At submission, this `frontend/` folder is renamed to your roll number.
