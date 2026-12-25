from rest_framework import viewsets

from .models import Employee
from .serializers import EmployeeSerializer


class EmployeeViewSet(viewsets.ModelViewSet):
    """
    GET    /api/employees/          list employees (?search=keyword)
    POST   /api/employees/          create an employee
    GET    /api/employees/<id>/     employee details
    PUT    /api/employees/<id>/     update an employee
    DELETE /api/employees/<id>/     delete an employee
    """

    queryset = Employee.objects.all()
    serializer_class = EmployeeSerializer
    search_fields = ["name", "employee_id", "phone", "email", "designation"]
    ordering_fields = ["name", "employee_id", "salary", "joining_date"]
