from django.test import TestCase
from .models import Product, Category, Supplier, Stock

class InventoryModelTest(TestCase):

    def setUp(self):
        # Create a category and supplier for the product
        self.category = Category.objects.create(name='Electronics')
        self.supplier = Supplier.objects.create(name='Test Supplier Inc.', email='contact@supplier.com')

    def test_product_creation(self):
        """Test that a product can be created successfully."""
        product = Product.objects.create(
            name='Test Product',
            sku='TEST-001',
            category=self.category,
            supplier=self.supplier,
            purchase_price='100.00',
            selling_price='150.00',
            tax_rate='10.00'
        )
        self.assertEqual(product.name, 'Test Product')
        self.assertEqual(str(product), 'Test Product')
        self.assertEqual(Product.objects.count(), 1)

    def test_stock_creation(self):
        """Test that a stock record can be created and linked to a product."""
        product = Product.objects.create(
            name='Another Test Product',
            sku='TEST-002',
            category=self.category,
            supplier=self.supplier,
            purchase_price='200.00',
            selling_price='250.00',
            tax_rate='10.00'
        )
        Stock.objects.create(product=product, quantity=50, low_stock_threshold=5)

        # Verify the stock was created and is accessible from the product
        self.assertIsNotNone(product.stock)
        self.assertEqual(product.stock.quantity, 50)
        self.assertTrue(product.stock.is_low_stock == False)

        # Test low stock alert
        product.stock.quantity = 5
        product.stock.save()
        self.assertTrue(product.stock.is_low_stock == True)
