from rest_framework import viewsets

from .models import Customer
from .serializers import CustomerSerializer


class CustomerViewSet(viewsets.ModelViewSet):
    """
    GET    /api/customers/          list customers (?search=keyword)
    POST   /api/customers/          create a customer
    GET    /api/customers/<id>/     customer details
    PUT    /api/customers/<id>/     update a customer
    DELETE /api/customers/<id>/     delete a customer
           (old sales keep the customer's name on the invoice)
    """

    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    search_fields = ["name", "phone", "email", "address"]
    ordering_fields = ["name", "created_at"]
