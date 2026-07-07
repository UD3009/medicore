from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def health(_): return JsonResponse({'status': 'ok', 'service': 'MediCore API'})

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('core.urls')),
    path('', health),
]
