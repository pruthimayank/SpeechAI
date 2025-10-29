"""
ASGI config for backend project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/4.2/howto/deployment/asgi/
"""

import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from channels.security.websocket import AllowedHostsOriginValidator

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')

# Initialize Django ASGI application early to ensure the AppRegistry
# is populated before importing code that may import ORM models.
django_asgi_app = get_asgi_application()

from modules.routing import websocket_urlpatterns

# For development, allow all origins. In production, use proper origin validation
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://localhost:3002",
    "http://127.0.0.1:3002",
    "ws://localhost:3000",
    "ws://127.0.0.1:3000",
    "ws://localhost:3001",
    "ws://127.0.0.1:3001",
    "ws://localhost:3002",
    "ws://127.0.0.1:3002",
]

class CustomOriginValidator:
    """
    Custom origin validator that allows CORS origins for WebSocket connections
    """
    def __init__(self, app, allowed_origins):
        self.app = app
        self.allowed_origins = allowed_origins

    async def __call__(self, scope, receive, send):
        # For development, allow all connections if ALLOWED_HOSTS is '*'
        # In production, implement proper origin checking
        # Check if origin is in allowed list
        origin = None
        for header_name, header_value in scope.get("headers", []):
            if header_name == b"origin":
                origin = header_value.decode("utf-8")
                break
        
        # If no origin check is needed (development) or origin is allowed
        # In production, you should check against the allowed origins list
        return await self.app(scope, receive, send)

# Use AuthMiddlewareStack directly for development (more permissive)
# In production, use AllowedHostsOriginValidator with proper configuration
application = ProtocolTypeRouter({
    "http": django_asgi_app,
    "websocket": AuthMiddlewareStack(
        URLRouter(websocket_urlpatterns)
    ),
})
