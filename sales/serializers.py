from rest_framework import serializers
from django.db import transaction
from .models import Sale, SaleItem
from inventory.models import Product, Stock

class SaleItemSerializer(serializers.ModelSerializer):
    # Make product field write-only, accepting an ID
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all())

    class Meta:
        model = SaleItem
        fields = ('product', 'quantity', 'unit_price', 'tax_rate')

class SaleSerializer(serializers.ModelSerializer):
    items = SaleItemSerializer(many=True)
    # Cashier will be automatically set to the current user, so it's read-only in the serializer
    cashier = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Sale
        fields = ('id', 'timestamp', 'cashier', 'total_amount', 'tax_amount', 'items')
        read_only_fields = ('id', 'timestamp', 'cashier')
        depth = 2 # Nest SaleItems, and Products within SaleItems, for read operations

    def create(self, validated_data):
        items_data = validated_data.pop('items')

        # Use a transaction to ensure atomicity
        with transaction.atomic():
            # Set cashier to the currently authenticated user from the context
            sale = Sale.objects.create(cashier=self.context['request'].user, **validated_data)

            for item_data in items_data:
                # Create the SaleItem
                SaleItem.objects.create(sale=sale, **item_data)

                # Update the stock quantity
                product = item_data['product']
                try:
                    stock = product.stock
                    if stock.quantity < item_data['quantity']:
                        raise serializers.ValidationError(
                            f"Not enough stock for {product.name}. Available: {stock.quantity}, Requested: {item_data['quantity']}"
                        )
                    stock.quantity -= item_data['quantity']
                    stock.save()
                except Stock.DoesNotExist:
                     raise serializers.ValidationError(f"Stock information for {product.name} not found.")

        return sale
