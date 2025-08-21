import csv
from django.http import HttpResponse
from django.db.models import Sum, F, ExpressionWrapper, DecimalField
from django.db.models.functions import TruncMonth, TruncDay
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from sales.models import Sale, SaleItem
from users.permissions import IsOwnerOrManager
import datetime

class ReportsViewSet(viewsets.ViewSet):
    """
    A viewset for generating reports.
    Accessible only by Owners and Managers.
    """
    permission_classes = [IsOwnerOrManager]

    def get_renderer_context(self):
        context = super().get_renderer_context()
        context['header'] = self.get_csv_header() if self.action in ['monthly_report', 'yearly_report'] else []
        return context

    def get_csv_header(self):
        if self.action == 'monthly_report':
            return ['day', 'total_revenue', 'total_profit']
        elif self.action == 'yearly_report':
            return ['month', 'total_revenue', 'total_profit', 'total_tax']
        return []

    @action(detail=False, methods=['get'], url_path='monthly')
    def monthly_report(self, request):
        try:
            year = int(request.query_params.get('year'))
            month = int(request.query_params.get('month'))
        except (TypeError, ValueError):
            return Response({'error': 'Valid year and month query parameters are required.'}, status=400)

        sales_in_month = Sale.objects.filter(timestamp__year=year, timestamp__month=month)

        # Calculate total revenue and tax
        totals = sales_in_month.aggregate(
            total_revenue=Sum('total_amount'),
            total_tax=Sum('tax_amount')
        )
        total_revenue = totals['total_revenue'] or 0
        total_tax = totals['total_tax'] or 0

        # Calculate total cost of goods sold (COGS) to find profit
        total_cost = SaleItem.objects.filter(sale__in=sales_in_month).aggregate(
            total_cost=Sum(F('quantity') * F('product__purchase_price'))
        )['total_cost'] or 0
        total_profit = total_revenue - total_cost

        # Day-by-day breakdown
        daily_summary = sales_in_month.annotate(day=TruncDay('timestamp')) \
            .values('day') \
            .annotate(daily_revenue=Sum('total_amount')) \
            .order_by('day')

        data = {
            'total_revenue': total_revenue,
            'total_profit': total_profit,
            'total_tax_collected': total_tax,
            'daily_summary': list(daily_summary)
        }

        if request.query_params.get('format') == 'csv':
            response = HttpResponse(content_type='text/csv')
            response['Content-Disposition'] = f'attachment; filename="monthly_report_{year}_{month}.csv"'
            writer = csv.writer(response)
            writer.writerow(['Date', 'Revenue'])
            for row in data['daily_summary']:
                writer.writerow([row['day'].strftime('%Y-%m-%d'), row['daily_revenue']])
            return response

        return Response(data)

    @action(detail=False, methods=['get'], url_path='yearly')
    def yearly_report(self, request):
        try:
            year = int(request.query_params.get('year'))
        except (TypeError, ValueError):
            return Response({'error': 'A valid year query parameter is required.'}, status=400)

        sales_in_year = Sale.objects.filter(timestamp__year=year)

        # Month-by-month breakdown
        monthly_summary = sales_in_year.annotate(month=TruncMonth('timestamp')) \
            .values('month') \
            .annotate(
                monthly_revenue=Sum('total_amount'),
                monthly_tax=Sum('tax_amount')
            ) \
            .order_by('month')

        # To calculate monthly profit, we need to do a bit more work
        results = []
        for summary in monthly_summary:
            month_start = summary['month']
            sales_in_month = sales_in_year.filter(timestamp__month=month_start.month)

            monthly_cost = SaleItem.objects.filter(sale__in=sales_in_month).aggregate(
                total_cost=Sum(F('quantity') * F('product__purchase_price'))
            )['total_cost'] or 0

            monthly_profit = summary['monthly_revenue'] - monthly_cost

            results.append({
                'month': month_start.strftime('%Y-%m'),
                'revenue': summary['monthly_revenue'],
                'profit': monthly_profit,
                'tax': summary['monthly_tax']
            })

        if request.query_params.get('format') == 'csv':
            response = HttpResponse(content_type='text/csv')
            response['Content-Disposition'] = f'attachment; filename="yearly_report_{year}.csv"'
            writer = csv.writer(response)
            writer.writerow(['Month', 'Revenue', 'Profit', 'Tax'])
            for row in results:
                writer.writerow([row['month'], row['revenue'], row['profit'], row['tax']])
            return response

        return Response(results)
