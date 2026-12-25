"""
Dashboard API: all numbers are calculated live from the database.
"""
from datetime import timedelta

from django.conf import settings
from django.db.models import Sum
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response

from customers.models import Customer
from employees.models import Employee
from products.models import Product
from products.serializers import ProductSerializer
from sales.models import Sale
from sales.serializers import SaleSerializer


@api_view(["GET"])
def dashboard_stats(request):
    threshold = settings.LOW_STOCK_THRESHOLD

    # Sales totals for the last 7 days (for the chart)
    today = timezone.localdate()
    sales_chart = []
    for days_ago in range(6, -1, -1):
        day = today - timedelta(days=days_ago)
        day_total = (
            Sale.objects.filter(created_at__date=day).aggregate(s=Sum("total"))["s"] or 0
        )
        sales_chart.append(
            {
                "date": day.isoformat(),
                "label": day.strftime("%a %d"),
                "total": float(day_total),
            }
        )

    total_revenue = Sale.objects.aggregate(s=Sum("total"))["s"] or 0
    total_inventory = Product.objects.aggregate(s=Sum("quantity"))["s"] or 0

    recent_sales = Sale.objects.select_related("customer").prefetch_related("items")[:5]
    low_stock = Product.objects.filter(quantity__lte=threshold).order_by("quantity", "name")[:10]

    return Response(
        {
            "total_products": Product.objects.count(),
            "total_customers": Customer.objects.count(),
            "total_employees": Employee.objects.count(),
            "total_sales": Sale.objects.count(),
            "total_revenue": float(total_revenue),
            "total_inventory_quantity": total_inventory,
            "low_stock_threshold": threshold,
            "recent_sales": SaleSerializer(recent_sales, many=True).data,
            "low_stock_products": ProductSerializer(low_stock, many=True).data,
            "sales_chart": sales_chart,
        }
    )
