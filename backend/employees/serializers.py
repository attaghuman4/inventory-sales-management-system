import re

from rest_framework import serializers

from .models import Employee

PHONE_PATTERN = re.compile(r"^[0-9+\-\s()]{7,20}$")


class EmployeeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Employee
        fields = [
            "id",
            "name",
            "employee_id",
            "phone",
            "email",
            "designation",
            "salary",
            "joining_date",
            "created_at",
        ]
        read_only_fields = ["created_at"]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Employee name is required.")
        return value

    def validate_employee_id(self, value):
        value = value.strip().upper()
        if not value:
            raise serializers.ValidationError("Employee ID is required.")
        duplicates = Employee.objects.filter(employee_id__iexact=value)
        if self.instance:
            duplicates = duplicates.exclude(pk=self.instance.pk)
        if duplicates.exists():
            raise serializers.ValidationError("An employee with this ID already exists.")
        return value

    def validate_phone(self, value):
        value = value.strip()
        if not PHONE_PATTERN.match(value):
            raise serializers.ValidationError(
                "Enter a valid phone number (7-20 digits; + - ( ) and spaces allowed)."
            )
        return value

    def validate_designation(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Designation is required.")
        return value
