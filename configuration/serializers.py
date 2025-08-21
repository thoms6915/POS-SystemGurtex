from rest_framework import serializers
from .models import StoreConfiguration

class StoreConfigurationSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoreConfiguration
        fields = (
            'store_name',
            'address',
            'phone_number',
            'website',
            'logo',
        )
