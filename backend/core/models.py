"""
MediCore data models.

Standards notes (student-project scope — standards-aware, not a legal certification):
- ICD-10 : diagnosis codes on Visit (India uses ICD-10 for morbidity/mortality coding).
- CPT    : procedure/service codes on Service (price master).
- LOINC  : lab/observation codes on Service where the service is a lab test.
- HL7    : MessageLog models ADT/DFT/ORM/BAR events as an audit feed.
- DPDP   : Patient.consent_given + AuditLog record access (India DPDP Act 2023 patterns).
- HIPAA-style hygiene: role-scoped access, hashed passwords (Django default), audit trail.
"""
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings


class User(AbstractUser):
    ROLE_CHOICES = (('patient', 'Patient'), ('doctor', 'Doctor'), ('admin', 'Admin'))
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='patient')
    full_name = models.CharField(max_length=120, blank=True)

    def __str__(self):
        return f'{self.full_name or self.username} ({self.role})'


class Department(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=90, unique=True)
    icon = models.CharField(max_length=30, default='Cross')
    tagline = models.CharField(max_length=120, blank=True)
    blurb = models.TextField(blank=True)
    color = models.CharField(max_length=9, default='#157E75')

    def __str__(self):
        return self.name


class Doctor(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='doctor_profile')
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name='doctors')
    specialization = models.CharField(max_length=120)
    qualification = models.CharField(max_length=120)
    consultation_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    experience_years = models.PositiveIntegerField(default=0)
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=0)
    availability = models.CharField(max_length=60, default='Available today')
    avail_type = models.CharField(max_length=10, default='ok')  # ok | warn
    bio = models.TextField(blank=True)

    @property
    def name(self):
        return self.user.full_name

    def __str__(self):
        return self.user.full_name


class Patient(models.Model):
    GENDER = (('Female', 'Female'), ('Male', 'Male'), ('Other', 'Other'))
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='patient_profile')
    uhid = models.CharField(max_length=20, unique=True)  # Unique Health ID
    dob = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER, blank=True)
    blood_group = models.CharField(max_length=4, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    insurance_id = models.CharField(max_length=40, blank=True)
    insurer = models.CharField(max_length=60, blank=True)
    # DPDP: explicit consent for processing personal/health data
    consent_given = models.BooleanField(default=True)
    consent_at = models.DateTimeField(null=True, blank=True)

    @property
    def name(self):
        return self.user.full_name

    def __str__(self):
        return f'{self.user.full_name} · {self.uhid}'


class Service(models.Model):
    """Price master. code_system distinguishes CPT (procedures) / LOINC (labs)."""
    CODE_SYSTEMS = (('CPT', 'CPT'), ('LOINC', 'LOINC'), ('ROOM', 'Room'), ('OTHER', 'Other'))
    name = models.CharField(max_length=120)
    category = models.CharField(max_length=60)
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, related_name='services')
    code_system = models.CharField(max_length=8, choices=CODE_SYSTEMS, default='CPT')
    code = models.CharField(max_length=30, blank=True)  # e.g. CPT 93000, LOINC 58410-2
    price = models.DecimalField(max_digits=10, decimal_places=2)
    active = models.BooleanField(default=True)

    def __str__(self):
        return f'{self.name} ({self.code})'


class Visit(models.Model):
    TYPE = (('OPD', 'OPD'), ('IPD', 'IPD'), ('Emergency', 'Emergency'))
    STATUS = (('Pending', 'Pending'), ('Confirmed', 'Confirmed'),
              ('Completed', 'Completed'), ('Cancelled', 'Cancelled'))
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='visits')
    doctor = models.ForeignKey(Doctor, on_delete=models.PROTECT, related_name='visits')
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name='visits')
    visit_type = models.CharField(max_length=10, choices=TYPE, default='OPD')
    scheduled_at = models.DateTimeField()
    status = models.CharField(max_length=10, choices=STATUS, default='Pending')
    reason = models.CharField(max_length=200, blank=True)
    diagnosis = models.TextField(blank=True)
    icd10_code = models.CharField(max_length=10, blank=True)   # ICD-10 diagnosis code
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-scheduled_at']

    def __str__(self):
        return f'{self.patient.uhid} · {self.doctor.user.full_name} · {self.scheduled_at:%Y-%m-%d}'


class Bill(models.Model):
    PAYMENT = (('Unpaid', 'Unpaid'), ('Partial', 'Partial'), ('Paid', 'Paid'))
    STATUS = (('Pending', 'Pending'), ('Generated', 'Generated'), ('Cancelled', 'Cancelled'))
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='bills')
    visit = models.OneToOneField(Visit, on_delete=models.CASCADE, related_name='bill', null=True, blank=True)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    net = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    status = models.CharField(max_length=10, choices=STATUS, default='Pending')
    payment_status = models.CharField(max_length=10, choices=PAYMENT, default='Unpaid')
    created_at = models.DateTimeField(auto_now_add=True)

    def recalculate(self):
        self.subtotal = sum((d.total for d in self.details.all()), 0)
        self.net = self.subtotal - self.discount + self.tax
        paid = sum((p.amount for p in self.payments.filter(status='Success')), 0)
        if paid <= 0:
            self.payment_status = 'Unpaid'
        elif paid < self.net:
            self.payment_status = 'Partial'
        else:
            self.payment_status = 'Paid'
        self.save()

    def __str__(self):
        return f'BILL-{self.pk} · {self.patient.uhid}'


class BillDetail(models.Model):
    bill = models.ForeignKey(Bill, on_delete=models.CASCADE, related_name='details')
    service = models.ForeignKey(Service, on_delete=models.PROTECT)
    qty = models.PositiveIntegerField(default=1)
    # frozen price: historical bills don't change if the price master changes later
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    performed_by = models.CharField(max_length=120, blank=True)

    @property
    def total(self):
        return self.qty * self.unit_price

    def __str__(self):
        return f'{self.service.name} x{self.qty}'


class Payment(models.Model):
    MODE = (('UPI', 'UPI'), ('Card', 'Card'), ('Cash', 'Cash'), ('Insurance', 'Insurance'))
    STATUS = (('Pending', 'Pending'), ('Success', 'Success'), ('Failed', 'Failed'))
    bill = models.ForeignKey(Bill, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    mode = models.CharField(max_length=12, choices=MODE, default='UPI')
    txn_id = models.CharField(max_length=40, blank=True)
    status = models.CharField(max_length=10, choices=STATUS, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.txn_id} · {self.status}'


class MessageLog(models.Model):
    """HL7-style event feed (ADT / DFT / ORM / BAR)."""
    message_type = models.CharField(max_length=12)   # e.g. ADT^A04
    description = models.CharField(max_length=200)
    direction = models.CharField(max_length=20, blank=True)  # e.g. "HIS →"
    visit = models.ForeignKey(Visit, on_delete=models.SET_NULL, null=True, blank=True, related_name='messages')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.message_type}: {self.description}'


class AuditLog(models.Model):
    """DPDP/HIPAA-style access trail: who touched which patient record."""
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=40)     # view / create / update
    resource = models.CharField(max_length=60)   # e.g. Patient:UH-100234
    at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-at']

    def __str__(self):
        return f'{self.actor} {self.action} {self.resource}'
