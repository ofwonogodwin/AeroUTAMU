from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ParkingSlotViewSet

router = DefaultRouter()
router.register(r'parking/slots', ParkingSlotViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
]
