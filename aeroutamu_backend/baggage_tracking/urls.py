from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BaggageViewSet

router = DefaultRouter()
router.register(r'baggage', BaggageViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
]
