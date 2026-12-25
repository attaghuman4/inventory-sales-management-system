from django.db import models


class StockMovement(models.Model):
    """One row in the stock history: every time stock goes up or down."""

    STOCK_IN = "IN"
    STOCK_OUT = "OUT"
    SALE = "SALE"
    TYPE_CHOICES = [
        (STOCK_IN, "Stock Added"),
        (STOCK_OUT, "Stock Reduced"),
        (SALE, "Sold"),
    ]

    product = models.ForeignKey(
        "products.Product", on_delete=models.CASCADE, related_name="stock_movements"
    )
    movement_type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    quantity = models.PositiveIntegerField()
    quantity_after = models.PositiveIntegerField()  # stock level after this change
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return f"{self.get_movement_type_display()} {self.quantity} x {self.product.name}"
