from rest_framework import mixins, viewsets

from .models import StockMovement
from .serializers import StockMovementSerializer


class StockMovementViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    """
    GET  /api/stock-movements/                stock history (newest first)
         optional filters: ?product=<id>  ?type=IN|OUT|SALE  ?search=keyword
    POST /api/stock-movements/                add or reduce stock
         body: {"product": 1, "movement_type": "IN", "quantity": 5, "note": "..."}

    History rows cannot be edited or deleted, so the record stays accurate.
    """

    queryset = StockMovement.objects.select_related("product")
    serializer_class = StockMovementSerializer
    search_fields = ["product__name", "product__code", "note"]
    ordering_fields = ["created_at", "quantity"]

    def get_queryset(self):
        queryset = super().get_queryset()
        product_id = self.request.query_params.get("product")
        if product_id and product_id.isdigit():
            queryset = queryset.filter(product_id=product_id)
        movement_type = self.request.query_params.get("type")
        if movement_type:
            queryset = queryset.filter(movement_type=movement_type.upper())
        return queryset
