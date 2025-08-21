from django.urls import path
from .views import DashboardView

urlpatterns = [
    # The endpoint will be at /api/dashboard/
    path('', DashboardView.as_view(), name='dashboard'),
]
