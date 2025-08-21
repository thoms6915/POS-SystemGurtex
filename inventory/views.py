from rest_framework import viewsets
from .models import Category, Supplier, Product, Stock
from .serializers import CategorySerializer, SupplierSerializer, ProductSerializer, StockSerializer
from users.permissions import IsOwnerOrManagerForWrite

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsOwnerOrManagerForWrite]

class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    permission_classes = [IsOwnerOrManagerForWrite]

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsOwnerOrManagerForWrite]

class StockViewSet(viewsets.ModelViewSet):
    queryset = Stock.objects.all()
    serializer_class = StockSerializer
    permission_classes = [IsOwnerOrManagerForWrite]
