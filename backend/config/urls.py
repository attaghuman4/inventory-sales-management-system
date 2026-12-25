"""
Main URL configuration.

All API addresses start with /api/
    /api/dashboard/
    /api/products/
    /api/stock-movements/
    /api/sales/
    /api/customers/
    /api/employees/
"""
from django.contrib import admin
from django.urls import include, path

from .views import dashboard_stats

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/dashboard/", dashboard_stats, name="dashboard"),
    path("api/", include("products.urls")),
    path("api/", include("inventory.urls")),
    path("api/", include("sales.urls")),
    path("api/", include("customers.urls")),
    path("api/", include("employees.urls")),
]
