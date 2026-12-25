from rest_framework.routers import SimpleRouter

from .views import StockMovementViewSet

router = SimpleRouter()
router.register("stock-movements", StockMovementViewSet, basename="stock-movement")

urlpatterns = router.urls
