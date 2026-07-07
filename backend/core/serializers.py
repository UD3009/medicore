from rest_framework import serializers
from django.utils import timezone
from .models import (User, Department, Doctor, Patient, Service, Visit,
                     Bill, BillDetail, Payment, MessageLog, AuditLog)


class DepartmentSerializer(serializers.ModelSerializer):
    doctor_count = serializers.IntegerField(source='doctors.count', read_only=True)

    class Meta:
        model = Department
        fields = ['id', 'name', 'slug', 'icon', 'tagline', 'blurb', 'color', 'doctor_count']


class DoctorSerializer(serializers.ModelSerializer):
    name = serializers.CharField(read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    department_id = serializers.IntegerField(source='department.id', read_only=True)

    class Meta:
        model = Doctor
        fields = ['id', 'name', 'department_id', 'department_name', 'specialization',
                  'qualification', 'consultation_fee', 'experience_years', 'rating',
                  'availability', 'avail_type', 'bio']


class ServiceSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)

    class Meta:
        model = Service
        fields = ['id', 'name', 'category', 'department', 'department_name',
                  'code_system', 'code', 'price', 'active']


class PatientSerializer(serializers.ModelSerializer):
    name = serializers.CharField(read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = Patient
        fields = ['id', 'name', 'email', 'uhid', 'dob', 'gender', 'blood_group',
                  'phone', 'address', 'insurance_id', 'insurer', 'consent_given']


class VisitSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    patient_uhid = serializers.CharField(source='patient.uhid', read_only=True)
    doctor_name = serializers.CharField(source='doctor.name', read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)

    class Meta:
        model = Visit
        fields = ['id', 'patient', 'patient_name', 'patient_uhid', 'doctor', 'doctor_name',
                  'department', 'department_name', 'visit_type', 'scheduled_at', 'status',
                  'reason', 'diagnosis', 'icd10_code', 'created_at']
        read_only_fields = ['created_at']
        extra_kwargs = {'patient': {'required': False}}


class BillDetailSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source='service.name', read_only=True)
    total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = BillDetail
        fields = ['id', 'service', 'service_name', 'qty', 'unit_price', 'performed_by', 'total']


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ['id', 'bill', 'amount', 'mode', 'txn_id', 'status', 'created_at']
        read_only_fields = ['txn_id', 'status', 'created_at']


class BillSerializer(serializers.ModelSerializer):
    details = BillDetailSerializer(many=True, read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    patient_uhid = serializers.CharField(source='patient.uhid', read_only=True)

    class Meta:
        model = Bill
        fields = ['id', 'patient', 'patient_name', 'patient_uhid', 'visit', 'subtotal',
                  'discount', 'tax', 'net', 'status', 'payment_status', 'created_at',
                  'details', 'payments']


class MessageLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageLog
        fields = ['id', 'message_type', 'description', 'direction', 'created_at']


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    dob = serializers.DateField(required=False, allow_null=True)
    gender = serializers.CharField(required=False, allow_blank=True)
    blood_group = serializers.CharField(required=False, allow_blank=True)

    def create(self, data):
        import random
        user = User.objects.create_user(
            username=data['email'], email=data['email'], password=data['password'],
            role='patient', full_name=data['name'])
        patient = Patient.objects.create(
            user=user, uhid=f"UH-{random.randint(100000, 999999)}",
            phone=data.get('phone', ''), dob=data.get('dob'),
            gender=data.get('gender', ''), blood_group=data.get('blood_group', ''),
            consent_given=True, consent_at=timezone.now())
        return {'user': user, 'patient': patient}
