from rest_framework import generics, permissions
from .models import StoreConfiguration
from .serializers import StoreConfigurationSerializer
from users.permissions import IsOwner

class StoreConfigurationView(generics.RetrieveUpdateAPIView):
    """
    API view to retrieve or update the singleton Store Configuration.
    """
    serializer_class = StoreConfigurationSerializer

    def get_permissions(self):
        """
        Instantiates and returns the list of permissions that this view requires.
        """
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.AllowAny()]
        return [IsOwner()]

    def get_object(self):
        return StoreConfiguration.get_solo()
