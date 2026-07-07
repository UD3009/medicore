from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

router = DefaultRouter()
router.register('departments', views.DepartmentViewSet, basename='department')
router.register('doctors', views.DoctorViewSet, basename='doctor')
router.register('services', views.ServiceViewSet, basename='service')
router.register('visits', views.VisitViewSet, basename='visit')
router.register('bills', views.BillViewSet, basename='bill')
router.register('payments', views.PaymentViewSet, basename='payment')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/register/', views.register),
    path('auth/login/', views.login_view),
    path('auth/refresh/', TokenRefreshView.as_view()),
    path('messages/', views.messages_feed),
    path('reports/', views.reports),
]
