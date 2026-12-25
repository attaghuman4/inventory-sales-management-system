from django.contrib import admin

from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "code", "category", "selling_price", "quantity"]
    search_fields = ["name", "code", "category"]
