from django.contrib import admin
from .models import StoreConfiguration

@admin.register(StoreConfiguration)
class StoreConfigurationAdmin(admin.ModelAdmin):
    """
    Admin interface for the singleton StoreConfiguration model.
    """
    # This prevents users from adding new StoreConfiguration instances
    # if one already exists, enforcing the singleton pattern in the admin.
    def has_add_permission(self, request):
        return not StoreConfiguration.objects.exists()

    # This prevents users from deleting the configuration instance.
    def has_delete_permission(self, request, obj=None):
        return False
