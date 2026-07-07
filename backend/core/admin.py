from django.contrib import admin
from .models import (User, Department, Doctor, Patient, Service, Visit,
                     Bill, BillDetail, Payment, MessageLog, AuditLog)
for m in (User, Department, Doctor, Patient, Service, Visit, Bill,
          BillDetail, Payment, MessageLog, AuditLog):
    admin.site.register(m)
