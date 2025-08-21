from django.urls import path
from .views import StoreConfigurationView

urlpatterns = [
    # The endpoint will be at /api/config/
    path('', StoreConfigurationView.as_view(), name='store-configuration'),
]
