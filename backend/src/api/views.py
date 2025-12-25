from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema


@extend_schema(
    responses={200: dict},
)
@api_view(["GET"])
@permission_classes([AllowAny])  # <- permite acceder sin JWT
def health(request):
    return Response({"status": "ok"})

@extend_schema(responses={200: dict})
@api_view(["GET"])
def me(request):
    return Response(
        {
            "id": request.user.id,
            "username": request.user.username,
            "is_staff": request.user.is_staff,
        }
    )
