import random
from django.utils import timezone
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (Department, Doctor, Patient, Service, Visit, Bill,
                     BillDetail, Payment, MessageLog, AuditLog)
from .serializers import (DepartmentSerializer, DoctorSerializer, PatientSerializer,
                          ServiceSerializer, VisitSerializer, BillSerializer,
                          PaymentSerializer, MessageLogSerializer, RegisterSerializer)


def log_audit(user, action, resource):
    """DPDP/HIPAA-style access trail."""
    if user and user.is_authenticated:
        AuditLog.objects.create(actor=user, action=action, resource=resource)


def log_hl7(message_type, description, direction='HIS →', visit=None):
    MessageLog.objects.create(message_type=message_type, description=description,
                              direction=direction, visit=visit)


class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


class ReadAllWriteAdmin(permissions.BasePermission):
    """Anyone can read the public catalogue; only admins write."""
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role == 'admin'


# ---- Public catalogue ----
class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [ReadAllWriteAdmin]


class DoctorViewSet(viewsets.ModelViewSet):
    serializer_class = DoctorSerializer
    permission_classes = [ReadAllWriteAdmin]

    def get_queryset(self):
        qs = Doctor.objects.select_related('user', 'department').all()
        dept = self.request.query_params.get('dept')
        return qs.filter(department_id=dept) if dept else qs


class ServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.select_related('department').all()
    serializer_class = ServiceSerializer
    permission_classes = [ReadAllWriteAdmin]


# ---- Clinical / billing (role-scoped) ----
class VisitViewSet(viewsets.ModelViewSet):
    serializer_class = VisitSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        u = self.request.user
        qs = Visit.objects.select_related('patient__user', 'doctor__user', 'department')
        if u.role == 'patient':
            return qs.filter(patient__user=u)
        if u.role == 'doctor':
            return qs.filter(doctor__user=u)
        return qs

    def perform_create(self, serializer):
        u = self.request.user
        # patients book for themselves; staff may pass an explicit patient
        if u.role == 'patient' and hasattr(u, 'patient_profile'):
            visit = serializer.save(patient=u.patient_profile, status='Confirmed')
        else:
            visit = serializer.save()
        log_hl7('ADT^A04', f'Patient registered — {visit.visit_type} visit opened', visit=visit)
        log_audit(u, 'create', f'Visit:{visit.pk}')

    @action(detail=True, methods=['post'])
    def set_status(self, request, pk=None):
        visit = self.get_object()
        visit.status = request.data.get('status', visit.status)
        visit.diagnosis = request.data.get('diagnosis', visit.diagnosis)
        visit.icd10_code = request.data.get('icd10_code', visit.icd10_code)
        visit.save()
        log_hl7('ORU^R01', f'Visit {visit.pk} updated: {visit.status}', direction='EMR →', visit=visit)
        return Response(VisitSerializer(visit).data)


class BillViewSet(viewsets.ModelViewSet):
    serializer_class = BillSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        u = self.request.user
        qs = Bill.objects.select_related('patient__user').prefetch_related('details', 'payments')
        pay = self.request.query_params.get('payment')
        if u.role == 'patient':
            qs = qs.filter(patient__user=u)
        if pay and pay != 'All':
            qs = qs.filter(payment_status=pay)
        return qs

    def retrieve(self, request, *args, **kwargs):
        log_audit(request.user, 'view', f'Bill:{kwargs.get("pk")}')
        return super().retrieve(request, *args, **kwargs)

    @action(detail=True, methods=['post'])
    def add_charge(self, request, pk=None):
        bill = self.get_object()
        service = Service.objects.get(pk=request.data['service'])
        BillDetail.objects.create(
            bill=bill, service=service, qty=int(request.data.get('qty', 1)),
            unit_price=service.price, performed_by=request.data.get('performed_by', ''))
        bill.recalculate()
        log_hl7('DFT^P03', f'Charge posted: {service.name}', direction='Billing →', visit=bill.visit)
        return Response(BillSerializer(bill).data)


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        u = self.request.user
        qs = Payment.objects.select_related('bill')
        return qs.filter(bill__patient__user=u) if u.role == 'patient' else qs

    def create(self, request, *args, **kwargs):
        """MOCK payment gateway — simulates a processor, no real Razorpay."""
        bill = Bill.objects.get(pk=request.data['bill'])
        amount = float(request.data.get('amount', bill.net))
        mode = request.data.get('mode', 'UPI')
        # Simulate processing: 92% success, deterministic-ish for demo
        success = random.random() < 0.92
        payment = Payment.objects.create(
            bill=bill, amount=amount, mode=mode,
            txn_id=f'TXN-{mode.upper()}-{random.randint(10000, 99999)}',
            status='Success' if success else 'Failed')
        if success:
            bill.recalculate()
            log_hl7('DFT^P03', f'Payment received ₹{amount:.0f} via {mode}', direction='Billing →', visit=bill.visit)
        return Response({
            'ok': success, 'payment': PaymentSerializer(payment).data,
            'message': 'Payment successful' if success else 'Payment failed — please retry',
        }, status=status.HTTP_201_CREATED if success else status.HTTP_402_PAYMENT_REQUIRED)


# ---- Auth ----
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register(request):
    ser = RegisterSerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    result = ser.save()
    user = result['user']
    refresh = RefreshToken.for_user(user)
    return Response({
        'access': str(refresh.access_token), 'refresh': str(refresh),
        'user': {'email': user.email, 'role': user.role, 'name': user.full_name,
                 'uhid': result['patient'].uhid},
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    from django.contrib.auth import authenticate
    email = request.data.get('email', '').lower().strip()
    password = request.data.get('password', '')
    user = authenticate(username=email, password=password)
    if not user:
        return Response({'detail': "Those details don't match an account."},
                        status=status.HTTP_401_UNAUTHORIZED)
    refresh = RefreshToken.for_user(user)
    profile = {}
    if user.role == 'patient' and hasattr(user, 'patient_profile'):
        profile['uhid'] = user.patient_profile.uhid
    if user.role == 'doctor' and hasattr(user, 'doctor_profile'):
        profile['dept'] = user.doctor_profile.department.name
    log_audit(user, 'login', f'User:{user.email}')
    return Response({
        'access': str(refresh.access_token), 'refresh': str(refresh),
        'user': {'email': user.email, 'role': user.role, 'name': user.full_name, **profile},
    })


@api_view(['GET'])
def messages_feed(request):
    return Response(MessageLogSerializer(MessageLog.objects.all()[:12], many=True).data)


@api_view(['GET'])
@permission_classes([IsAdmin])
def reports(request):
    from django.db.models import Sum
    bills = Bill.objects.all()
    total = bills.aggregate(s=Sum('net'))['s'] or 0
    outstanding = sum(b.net - sum(p.amount for p in b.payments.filter(status='Success'))
                      for b in bills.prefetch_related('payments') if b.payment_status != 'Paid')
    by_dept = []
    for d in Department.objects.all():
        val = Bill.objects.filter(visit__department=d).aggregate(s=Sum('net'))['s'] or 0
        if val:
            by_dept.append({'dept': d.name, 'value': float(val)})
    by_dept.sort(key=lambda x: -x['value'])
    return Response({
        'total_revenue': float(total), 'outstanding': float(outstanding),
        'by_dept': by_dept, 'patient_count': Patient.objects.count(),
        'appointment_count': Visit.objects.count(),
    })
