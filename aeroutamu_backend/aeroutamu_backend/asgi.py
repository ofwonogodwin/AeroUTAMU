"""
ASGI config for aeroutamu_backend project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/4.2/howto/deployment/asgi/
"""

import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
import flight_management.routing
import queue_management.routing
import baggage_tracking.routing
import incident_management.routing
import parking_management.routing

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'aeroutamu_backend.settings')

django_asgi_app = get_asgi_application()

websocket_urlpatterns = []
websocket_urlpatterns.extend(flight_management.routing.websocket_urlpatterns)
websocket_urlpatterns.extend(queue_management.routing.websocket_urlpatterns)
websocket_urlpatterns.extend(baggage_tracking.routing.websocket_urlpatterns)
websocket_urlpatterns.extend(incident_management.routing.websocket_urlpatterns)
websocket_urlpatterns.extend(parking_management.routing.websocket_urlpatterns)

application = ProtocolTypeRouter({
    "http": django_asgi_app,
    "websocket": AuthMiddlewareStack(
        URLRouter(websocket_urlpatterns)
    ),
})
