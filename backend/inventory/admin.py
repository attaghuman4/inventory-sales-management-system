from django.contrib import admin

from .models import StockMovement


@admin.register(StockMovement)
class StockMovementAdmin(admin.ModelAdmin):
    list_display = ["created_at", "product", "movement_type", "quantity", "quantity_after", "note"]
    list_filter = ["movement_type"]
    search_fields = ["product__name", "product__code", "note"]
