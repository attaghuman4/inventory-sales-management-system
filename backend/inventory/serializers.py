from django.db import transaction
from rest_framework import serializers

from products.models import Product

from .models import StockMovement


class StockMovementSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_code = serializers.CharField(source="product.code", read_only=True)
    movement_type_display = serializers.CharField(
        source="get_movement_type_display", read_only=True
    )

    class Meta:
        model = StockMovement
        fields = [
            "id",
            "product",
            "product_name",
            "product_code",
            "movement_type",
            "movement_type_display",
            "quantity",
            "quantity_after",
            "note",
            "created_at",
        ]
        read_only_fields = ["quantity_after", "created_at"]

    def validate_movement_type(self, value):
        if value not in (StockMovement.STOCK_IN, StockMovement.STOCK_OUT):
            raise serializers.ValidationError(
                "Use 'IN' to add stock or 'OUT' to reduce stock. "
                "Sales reduce stock automatically."
            )
        return value

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value

    def create(self, validated_data):
        with transaction.atomic():
            # Lock the product row so two updates cannot clash
            product = Product.objects.select_for_update().get(pk=validated_data["product"].pk)
            qty = validated_data["quantity"]

            if validated_data["movement_type"] == StockMovement.STOCK_IN:
                product.quantity += qty
            else:
                if qty > product.quantity:
                    raise serializers.ValidationError(
                        {
                            "quantity": f"Cannot reduce {qty}. Only {product.quantity} "
                            f"of {product.name} in stock."
                        }
                    )
                product.quantity -= qty

            product.save(update_fields=["quantity", "updated_at"])
            validated_data["product"] = product
            return StockMovement.objects.create(
                quantity_after=product.quantity, **validated_data
            )
