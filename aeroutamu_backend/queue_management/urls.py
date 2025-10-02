from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import QueueTokenViewSet

router = DefaultRouter()
router.register(r'queue/tokens', QueueTokenViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
]
