from django.conf import settings
from django.db import transaction
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from inventory.models import StockMovement

from .models import Product
from .serializers import ProductSerializer


class ProductViewSet(viewsets.ModelViewSet):
    """
    GET    /api/products/              list all products (?search=keyword)
    POST   /api/products/              create a product
    GET    /api/products/<id>/         product details
    PUT    /api/products/<id>/         update a product
    DELETE /api/products/<id>/         delete a product
    GET    /api/products/low-stock/    products at or below the low-stock level
    """

    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    search_fields = ["name", "code", "category", "description"]
    ordering_fields = ["name", "code", "category", "quantity", "selling_price", "created_at"]

    def perform_create(self, serializer):
        with transaction.atomic():
            product = serializer.save()
            # Record the starting quantity in the stock history
            if product.quantity > 0:
                StockMovement.objects.create(
                    product=product,
                    movement_type=StockMovement.STOCK_IN,
                    quantity=product.quantity,
                    quantity_after=product.quantity,
                    note="Opening stock",
                )

    @action(detail=False, methods=["get"], url_path="low-stock")
    def low_stock(self, request):
        products = Product.objects.filter(
            quantity__lte=settings.LOW_STOCK_THRESHOLD
        ).order_by("quantity", "name")
        serializer = self.get_serializer(products, many=True)
        return Response(serializer.data)
