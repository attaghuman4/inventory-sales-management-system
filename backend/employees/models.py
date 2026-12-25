from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models


class Employee(models.Model):
    name = models.CharField(max_length=200)
    employee_id = models.CharField(max_length=50, unique=True)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    designation = models.CharField(max_length=100)
    salary = models.DecimalField(
        max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal("0"))]
    )
    joining_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.employee_id})"
