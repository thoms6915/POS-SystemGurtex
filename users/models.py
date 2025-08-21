from django.contrib.auth.models import AbstractUser
from django.db import models

class Role(models.Model):
    OWNER = 1
    MANAGER = 2
    CASHIER = 3
    ROLE_CHOICES = (
        (OWNER, 'Owner'),
        (MANAGER, 'Manager'),
        (CASHIER, 'Cashier'),
    )

    id = models.PositiveSmallIntegerField(choices=ROLE_CHOICES, primary_key=True)

    def __str__(self):
        return self.get_id_display()

class User(AbstractUser):
    role = models.ForeignKey(Role, on_delete=models.PROTECT, null=True, blank=True)
