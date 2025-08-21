from django.db import models
from django.core.exceptions import ValidationError

class StoreConfiguration(models.Model):
    """
    A singleton model to store the store's configuration details.
    """
    store_name = models.CharField(max_length=255, default="FusionPOS")
    address = models.TextField(blank=True, null=True)
    phone_number = models.CharField(max_length=30, blank=True, null=True)
    website = models.URLField(blank=True, null=True)
    # For ImageField, Pillow library is required: pip install Pillow
    logo = models.ImageField(upload_to='store_logos/', blank=True, null=True)

    class Meta:
        verbose_name_plural = "Store Configuration"

    def __str__(self):
        return self.store_name

    def save(self, *args, **kwargs):
        if not self.pk and StoreConfiguration.objects.exists():
            raise ValidationError('There can be only one StoreConfiguration instance.')
        return super().save(*args, **kwargs)

    @classmethod
    def get_solo(cls):
        # This method provides a convenient way to get the single instance.
        obj, created = cls.objects.get_or_create(pk=1)
        return obj
