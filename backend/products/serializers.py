from rest_framework import serializers

from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    is_low_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "code",
            "category",
            "purchase_price",
            "selling_price",
            "quantity",
            "description",
            "is_low_stock",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Product name is required.")
        return value

    def validate_code(self, value):
        value = value.strip().upper()
        if not value:
            raise serializers.ValidationError("Product code is required.")
        duplicates = Product.objects.filter(code__iexact=value)
        if self.instance:
            duplicates = duplicates.exclude(pk=self.instance.pk)
        if duplicates.exists():
            raise serializers.ValidationError("A product with this code already exists.")
        return value

    def validate_category(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Category is required.")
        return value

    def validate_quantity(self, value):
        # Quantity can be set when the product is first created.
        # After that, stock must be changed on the Inventory page so that
        # every change is recorded in the stock history.
        if self.instance is not None and value != self.instance.quantity:
            raise serializers.ValidationError(
                "To change stock, use Add Stock or Reduce Stock on the Inventory page."
            )
        return value
