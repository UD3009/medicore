from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from decimal import Decimal
from core.models import (User, Department, Doctor, Patient, Service, Visit,
                         Bill, BillDetail, Payment, MessageLog)


class Command(BaseCommand):
    help = 'Seed realistic demo data (doctors, patients, appointments, bills).'

    def handle(self, *args, **opts):
        self.stdout.write('Seeding MediCore demo data…')

        # Clean slate (demo only)
        for M in (Payment, BillDetail, Bill, Visit, MessageLog, Doctor, Patient, Service, Department):
            M.objects.all().delete()
        User.objects.exclude(is_superuser=True).delete()

        # Departments
        depts_data = [
            ('Cardiology', 'cardiology', 'Heart', 'Heart & vascular care', 'Advanced cardiac diagnostics and interventional care.', '#E27A5A'),
            ('Neurology', 'neurology', 'Brain', 'Brain & nervous system', 'Stroke response, epilepsy and neurological assessment.', '#157E75'),
            ('Orthopedics', 'orthopedics', 'Bone', 'Bones, joints & movement', 'Joint replacement, sports injury and spine care.', '#0E5C56'),
            ('Pediatrics', 'pediatrics', 'Baby', 'Care for little ones', 'Family-centered care from newborn through adolescence.', '#E27A5A'),
            ('Ophthalmology', 'ophthalmology', 'Eye', 'Complete eye care', 'Cataract, retina care and vision screening.', '#157E75'),
            ('Dentistry', 'dentistry', 'Tooth', 'Smiles, done right', 'Preventive, orthodontic and restorative dentistry.', '#0E5C56'),
            ('General Medicine', 'general', 'Stethoscope', 'Everyday health', 'Diagnosis, chronic care and health maintenance.', '#157E75'),
            ('Diagnostics & Lab', 'diagnostics', 'Flask', 'Tests & imaging', 'Pathology, radiology and imaging with digital reports.', '#E27A5A'),
        ]
        depts = {}
        for name, slug, icon, tag, blurb, color in depts_data:
            depts[name] = Department.objects.create(
                name=name, slug=slug, icon=icon, tagline=tag, blurb=blurb, color=color)

        # Admin
        admin = User.objects.create_user('admin@medicore.demo', 'admin@medicore.demo',
                                          'demo1234', role='admin', full_name='Priya Deshmukh')

        # Doctors
        docs_data = [
            ('Dr. Ananya Rao', 'doctor@medicore.demo', 'Cardiology', 'Interventional Cardiologist', 'MBBS, MD, DM (Cardiology)', 900, 14, 4.9, 'Available today', 'ok'),
            ('Dr. Vikram Nair', 'vikram@medicore.demo', 'Neurology', 'Neurologist', 'MBBS, MD, DM (Neurology)', 1100, 18, 4.8, 'Next: Tomorrow', 'warn'),
            ('Dr. Meera Iyer', 'meera@medicore.demo', 'Orthopedics', 'Orthopedic Surgeon', 'MBBS, MS (Ortho)', 850, 11, 4.7, 'Available today', 'ok'),
            ('Dr. Arjun Menon', 'arjun@medicore.demo', 'Pediatrics', 'Pediatrician', 'MBBS, MD (Pediatrics)', 700, 9, 4.9, 'Available today', 'ok'),
            ('Dr. Sara Fernandes', 'sara@medicore.demo', 'Ophthalmology', 'Ophthalmologist', 'MBBS, MS (Ophthalmology)', 750, 12, 4.8, 'On call', 'warn'),
            ('Dr. Rohan Gupta', 'rohan@medicore.demo', 'General Medicine', 'General Physician', 'MBBS, MD (General Medicine)', 600, 8, 4.6, 'Available today', 'ok'),
            ('Dr. Imran Sheikh', 'imran@medicore.demo', 'Dentistry', 'Dental Surgeon', 'BDS, MDS', 500, 10, 4.8, 'Available today', 'ok'),
        ]
        docs = {}
        for name, email, dept, spec, qual, fee, exp, rating, avail, at in docs_data:
            u = User.objects.create_user(email, email, 'demo1234', role='doctor', full_name=name)
            docs[name] = Doctor.objects.create(
                user=u, department=depts[dept], specialization=spec, qualification=qual,
                consultation_fee=Decimal(fee), experience_years=exp, rating=Decimal(str(rating)),
                availability=avail, avail_type=at, bio=f'{spec} at MediCore.')

        # Services — valid CPT / LOINC codes
        svc_data = [
            ('OPD Consultation', 'Consultation', 'General Medicine', 'CPT', '99213', 600, True),
            ('Complete Blood Count', 'Laboratory', 'Diagnostics & Lab', 'LOINC', '58410-2', 350, True),
            ('ECG', 'Diagnostic', 'Cardiology', 'CPT', '93000', 450, True),
            ('X-Ray (Chest)', 'Radiology', 'Diagnostics & Lab', 'CPT', '71046', 700, True),
            ('ICU Bed (per day)', 'Room', 'General Medicine', 'ROOM', 'ICU', 8500, True),
            ('MRI Brain', 'Radiology', 'Neurology', 'CPT', '70551', 6500, True),
            ('General Ward (per day)', 'Room', 'General Medicine', 'ROOM', 'GEN', 2500, True),
            ('Lipid Panel', 'Laboratory', 'Diagnostics & Lab', 'LOINC', '57698-3', 600, True),
            ('Blood Unit (per unit)', 'Blood Bank', 'Diagnostics & Lab', 'OTHER', 'BB-001', 1200, False),
        ]
        svcs = {}
        for name, cat, dept, csys, code, price, active in svc_data:
            svcs[name] = Service.objects.create(
                name=name, category=cat, department=depts[dept], code_system=csys,
                code=code, price=Decimal(price), active=active)

        # Patients
        pt1_u = User.objects.create_user('patient@medicore.demo', 'patient@medicore.demo',
                                         'demo1234', role='patient', full_name='Riya Sharma')
        pt1 = Patient.objects.create(user=pt1_u, uhid='UH-100234', gender='Female', blood_group='O+',
                                     phone='+91 98765 43210', address='48 Bandra West, Mumbai 400050',
                                     insurance_id='INS-99120', insurer='Star Health',
                                     consent_given=True, consent_at=timezone.now())
        pt2_u = User.objects.create_user('aman@medicore.demo', 'aman@medicore.demo',
                                         'demo1234', role='patient', full_name='Aman Verma')
        pt2 = Patient.objects.create(user=pt2_u, uhid='UH-100511', gender='Male', blood_group='B+',
                                     phone='+91 91234 56780', insurer='HDFC Ergo',
                                     consent_given=True, consent_at=timezone.now())

        now = timezone.now()
        # Visits with ICD-10 diagnosis codes
        v1 = Visit.objects.create(patient=pt1, doctor=docs['Dr. Rohan Gupta'], department=depts['General Medicine'],
                                  visit_type='OPD', scheduled_at=now - timedelta(days=17), status='Completed',
                                  reason='Fever & fatigue', diagnosis='Viral fever', icd10_code='J06.9')
        v2 = Visit.objects.create(patient=pt1, doctor=docs['Dr. Ananya Rao'], department=depts['Cardiology'],
                                  visit_type='OPD', scheduled_at=now + timedelta(days=1), status='Confirmed',
                                  reason='Chest discomfort, follow-up', icd10_code='R07.9')
        v3 = Visit.objects.create(patient=pt2, doctor=docs['Dr. Meera Iyer'], department=depts['Orthopedics'],
                                  visit_type='IPD', scheduled_at=now + timedelta(days=2), status='Confirmed',
                                  reason='Knee replacement pre-op', icd10_code='M17.0')

        # Bill for completed visit (frozen prices)
        b1 = Bill.objects.create(patient=pt1, visit=v1, discount=Decimal(100), tax=Decimal(65),
                                 status='Generated')
        for sname, qty, by in [('OPD Consultation', 1, 'Dr. Rohan Gupta'),
                               ('Complete Blood Count', 1, 'Lab'), ('X-Ray (Chest)', 1, 'Radiology')]:
            s = svcs[sname]
            BillDetail.objects.create(bill=b1, service=s, qty=qty, unit_price=s.price, performed_by=by)
        b1.recalculate()
        Payment.objects.create(bill=b1, amount=b1.net, mode='UPI', txn_id='TXN-UPI-88213', status='Success')
        b1.recalculate()

        # IPD bill, partially paid
        b2 = Bill.objects.create(patient=pt2, visit=v3, discount=Decimal(2000), tax=Decimal(2025),
                                 status='Generated')
        for sname, qty, by in [('ICU Bed (per day)', 2, 'Nursing'), ('MRI Brain', 1, 'Radiology'),
                               ('General Ward (per day)', 7, 'Nursing')]:
            s = svcs[sname]
            BillDetail.objects.create(bill=b2, service=s, qty=qty, unit_price=s.price, performed_by=by)
        b2.recalculate()
        Payment.objects.create(bill=b2, amount=Decimal(20000), mode='Card', txn_id='TXN-CARD-11902', status='Success')
        b2.recalculate()

        # HL7 message feed
        for mt, desc, d in [('ADT^A04', 'Patient registered — OPD visit opened', 'HIS →'),
                            ('DFT^P03', 'Consultation charge posted to bill', 'Billing →'),
                            ('ORM^O01', 'Lab order sent to LIS (LOINC 58410-2)', 'LIS →'),
                            ('BAR^P01', 'Bill account finalised on discharge', 'Billing →')]:
            MessageLog.objects.create(message_type=mt, description=desc, direction=d)

        self.stdout.write(self.style.SUCCESS(
            f'Done. {Department.objects.count()} depts, {Doctor.objects.count()} doctors, '
            f'{Patient.objects.count()} patients, {Visit.objects.count()} visits, {Bill.objects.count()} bills.'))
        self.stdout.write('Logins: admin@ / doctor@ / patient@medicore.demo — password demo1234')
