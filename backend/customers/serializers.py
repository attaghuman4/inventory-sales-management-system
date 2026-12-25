import re

from rest_framework import serializers

from .models import Customer

PHONE_PATTERN = re.compile(r"^[0-9+\-\s()]{7,20}$")


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ["id", "name", "phone", "email", "address", "created_at"]
        read_only_fields = ["created_at"]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Customer name is required.")
        return value

    def validate_phone(self, value):
        value = value.strip()
        if not PHONE_PATTERN.match(value):
            raise serializers.ValidationError(
                "Enter a valid phone number (7-20 digits; + - ( ) and spaces allowed)."
            )
        return value
