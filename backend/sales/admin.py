from django.contrib import admin

from .models import Sale, SaleItem


class SaleItemInline(admin.TabularInline):
    model = SaleItem
    extra = 0
    readonly_fields = ["product", "product_name", "quantity", "unit_price", "line_total"]


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ["invoice_number", "customer_name", "total", "created_at"]
    search_fields = ["invoice_number", "customer_name"]
    inlines = [SaleItemInline]
