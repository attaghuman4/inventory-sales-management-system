from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from customers.models import Customer
from inventory.models import StockMovement
from products.models import Product

from .models import Sale, SaleItem


# ---------- Used for READING sales (list, details, invoice) ----------

class SaleItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = SaleItem
        fields = [
            "id",
            "product",
            "product_name",
            "product_code",
            "quantity",
            "unit_price",
            "line_total",
        ]


class SaleSerializer(serializers.ModelSerializer):
    items = SaleItemSerializer(many=True, read_only=True)
    customer_phone = serializers.SerializerMethodField()
    customer_email = serializers.SerializerMethodField()
    customer_address = serializers.SerializerMethodField()
    item_count = serializers.SerializerMethodField()

    class Meta:
        model = Sale
        fields = [
            "id",
            "invoice_number",
            "customer",
            "customer_name",
            "customer_phone",
            "customer_email",
            "customer_address",
            "subtotal",
            "discount",
            "total",
            "note",
            "item_count",
            "items",
            "created_at",
        ]

    def get_customer_phone(self, obj):
        return obj.customer.phone if obj.customer else ""

    def get_customer_email(self, obj):
        return obj.customer.email if obj.customer else ""

    def get_customer_address(self, obj):
        return obj.customer.address if obj.customer else ""

    def get_item_count(self, obj):
        return sum(item.quantity for item in obj.items.all())


# ---------- Used for CREATING a new sale ----------

class SaleItemInputSerializer(serializers.Serializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all())
    quantity = serializers.IntegerField(min_value=1)


class SaleCreateSerializer(serializers.Serializer):
    """
    Expected JSON:
    {
        "customer": 3,            (or null for a walk-in customer)
        "discount": 50,           (amount, not percent; optional)
        "note": "Paid in cash",   (optional)
        "items": [
            {"product": 1, "quantity": 2},
            {"product": 5, "quantity": 1}
        ]
    }
    """

    customer = serializers.PrimaryKeyRelatedField(
        queryset=Customer.objects.all(), required=False, allow_null=True
    )
    discount = serializers.DecimalField(
        max_digits=12, decimal_places=2, min_value=Decimal("0"), required=False, default=Decimal("0")
    )
    note = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    items = SaleItemInputSerializer(many=True)

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("Add at least one product to the sale.")
        return items

    def create(self, validated_data):
        # Combine lines for the same product (e.g. two lines of 1 = one line of 2)
        wanted = {}
        for item in validated_data["items"]:
            product_id = item["product"].pk
            wanted[product_id] = wanted.get(product_id, 0) + item["quantity"]

        # Everything below succeeds together or not at all.
        with transaction.atomic():
            # Lock the products so stock can't change while we work
            products = {
                p.pk: p
                for p in Product.objects.select_for_update().filter(pk__in=wanted.keys())
            }

            # 1. Check stock for every product first
            stock_errors = []
            for product_id, qty in wanted.items():
                product = products[product_id]
                if qty > product.quantity:
                    stock_errors.append(
                        f"{product.name}: you asked for {qty}, only {product.quantity} in stock."
                    )
            if stock_errors:
                raise serializers.ValidationError("Not enough stock. " + " ".join(stock_errors))

            # 2. Calculate totals using the prices stored in the database
            subtotal = sum(
                (products[pid].selling_price * qty for pid, qty in wanted.items()),
                Decimal("0"),
            )
            discount = validated_data.get("discount") or Decimal("0")
            if discount > subtotal:
                raise serializers.ValidationError(
                    {"discount": f"Discount cannot be more than the subtotal ({subtotal})."}
                )

            customer = validated_data.get("customer")

            # 3. Save the sale
            sale = Sale.objects.create(
                customer=customer,
                customer_name=customer.name if customer else "Walk-in Customer",
                subtotal=subtotal,
                discount=discount,
                total=subtotal - discount,
                note=validated_data.get("note", ""),
            )
            sale.invoice_number = f"INV-{sale.pk:05d}"
            sale.save(update_fields=["invoice_number"])

            # 4. Save each line, reduce stock, and record it in stock history
            for product_id, qty in wanted.items():
                product = products[product_id]
                SaleItem.objects.create(
                    sale=sale,
                    product=product,
                    product_name=product.name,
                    product_code=product.code,
                    quantity=qty,
                    unit_price=product.selling_price,
                    line_total=product.selling_price * qty,
                )
                product.quantity -= qty
                product.save(update_fields=["quantity", "updated_at"])
                StockMovement.objects.create(
                    product=product,
                    movement_type=StockMovement.SALE,
                    quantity=qty,
                    quantity_after=product.quantity,
                    note=f"Sold on {sale.invoice_number}",
                )

        return sale

    def to_representation(self, instance):
        # After saving, return the full sale (same format as GET)
        return SaleSerializer(instance).data
