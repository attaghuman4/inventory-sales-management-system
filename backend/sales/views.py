from rest_framework import mixins, viewsets

from .models import Sale
from .serializers import SaleCreateSerializer, SaleSerializer


class SaleViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    """
    GET  /api/sales/           list sales, newest first (?search=invoice/customer/product)
    POST /api/sales/           create a sale (reduces stock automatically)
    GET  /api/sales/<id>/      sale details with items (used for the invoice)

    Saved sales are not edited or deleted, so stock and history stay consistent.
    """

    queryset = Sale.objects.select_related("customer").prefetch_related("items")
    search_fields = ["invoice_number", "customer_name", "customer__phone", "items__product_name"]
    ordering_fields = ["created_at", "total"]

    def get_serializer_class(self):
        if self.action == "create":
            return SaleCreateSerializer
        return SaleSerializer
