from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.utils import timezone
from django.db.models import Sum, F
from sales.models import Sale, SaleItem
from inventory.models import Product
from inventory.serializers import ProductSerializer
from users.permissions import IsOwnerOrManager

class DashboardView(APIView):
    """
    A view to retrieve summarized data for the main dashboard.
    Accessible only by Owners and Managers.
    """
    permission_classes = [IsOwnerOrManager]

    def get(self, request, format=None):
        today = timezone.now().date()

        # 1. Today's Revenue and Transactions
        sales_today = Sale.objects.filter(timestamp__date=today)
        todays_revenue = sales_today.aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        transactions_today = sales_today.count()

        # 2. Top Selling Products (Today)
        top_selling_items = SaleItem.objects.filter(sale__timestamp__date=today) \
            .values('product__name', 'product__sku') \
            .annotate(total_quantity_sold=Sum('quantity')) \
            .order_by('-total_quantity_sold')[:5] # Get top 5

        # 3. Low-Stock Items
        # Using F() expressions to compare two fields of the same model instance.
        low_stock_products = Product.objects.filter(stock__quantity__lte=F('stock__low_stock_threshold'))
        low_stock_serializer = ProductSerializer(low_stock_products, many=True)

        data = {
            'todays_revenue': todays_revenue,
            'transactions_today': transactions_today,
            'top_selling_products': list(top_selling_items),
            'low_stock_items': low_stock_serializer.data,
        }

        return Response(data)
