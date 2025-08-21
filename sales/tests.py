from decimal import Decimal
from django.test import TestCase
from django.contrib.auth import get_user_model
from inventory.models import Product, Category, Supplier, Stock
from .models import Sale, SaleItem

User = get_user_model()

class SalesModelTest(TestCase):

    def setUp(self):
        """Set up the necessary objects for the sale tests."""
        self.cashier = User.objects.create_user(username='testcashier', password='password123')
        category = Category.objects.create(name='Test Category')
        supplier = Supplier.objects.create(name='Test Supplier', email='supplier@example.com')

        self.product1 = Product.objects.create(
            name='Test Product 1',
            sku='SKU001',
            category=category,
            supplier=supplier,
            purchase_price='10.00',
            selling_price='20.00',
            tax_rate='10.00'
        )
        Stock.objects.create(product=self.product1, quantity=100)

        self.product2 = Product.objects.create(
            name='Test Product 2',
            sku='SKU002',
            category=category,
            supplier=supplier,
            purchase_price='15.00',
            selling_price='30.00',
            tax_rate='10.00'
        )
        Stock.objects.create(product=self.product2, quantity=50)

    def test_sale_and_sale_item_creation(self):
        """Test that a Sale and its associated SaleItems can be created."""
        # Create a sale instance
        sale = Sale.objects.create(
            cashier=self.cashier,
            total_amount=Decimal('50.00'),
            tax_amount=Decimal('5.00')
        )

        # Create sale items linked to the sale
        item1 = SaleItem.objects.create(
            sale=sale,
            product=self.product1,
            quantity=1,
            unit_price=self.product1.selling_price,
            tax_rate=self.product1.tax_rate
        )

        item2 = SaleItem.objects.create(
            sale=sale,
            product=self.product2,
            quantity=1,
            unit_price=self.product2.selling_price,
            tax_rate=self.product2.tax_rate
        )

        # Assertions
        self.assertEqual(Sale.objects.count(), 1)
        self.assertEqual(sale.items.count(), 2)
        self.assertEqual(sale.total_amount, Decimal('50.00'))
        self.assertIn(item1, sale.items.all())
        self.assertIn(item2, sale.items.all())
        self.assertEqual(str(sale), f"Sale {sale.id} on {sale.timestamp}")
        self.assertEqual(str(item1), f"1 of Test Product 1 in Sale {sale.id}")
