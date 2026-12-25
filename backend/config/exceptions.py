"""
Custom error handling.

Every error response from the API will look like this:
    {
        "message": "One readable sentence that React can show the user",
        "errors": { ...the detailed field errors... }
    }
"""
from django.db.models import ProtectedError
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler


def _flatten(detail):
    """Turn DRF error data (dict / list / string) into one readable sentence."""
    if isinstance(detail, dict):
        parts = []
        for field, value in detail.items():
            text = _flatten(value)
            if not text:
                continue
            if field in ("non_field_errors", "detail", "message"):
                parts.append(text)
            else:
                label = field.replace("_", " ").capitalize()
                parts.append(f"{label}: {text}")
        return " ".join(parts)
    if isinstance(detail, list):
        return " ".join(t for t in (_flatten(item) for item in detail) if t)
    return str(detail)


def custom_exception_handler(exc, context):
    # Trying to delete something that is still used elsewhere
    # (for example a product that appears in a saved sale).
    if isinstance(exc, ProtectedError):
        return Response(
            {
                "message": "This record cannot be deleted because it is used "
                "in saved sales. Keep it for your sales history.",
                "errors": {},
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    response = exception_handler(exc, context)
    if response is not None:
        errors = response.data
        response.data = {"message": _flatten(errors), "errors": errors}
    return response
