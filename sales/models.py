from django.db import models
from django.conf import settings
from inventory.models import Product

class Sale(models.Model):
    timestamp = models.DateTimeField(auto_now_add=True)
    cashier = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"Sale {self.id} on {self.timestamp}"

class SaleItem(models.Model):
    sale = models.ForeignKey(Sale, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2) # Price at the time of sale
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2) # Tax rate at the time of sale

    def __str__(self):
        return f"{self.quantity} of {self.product.name} in Sale {self.sale.id}"
