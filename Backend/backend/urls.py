from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/auth/', include('authentication.urls')),
    path('api/admin/', include('customAdmin.urls')),
    path('api/client/', include('customClient.urls')),

    path('api/modules-prompt/', include('modulesPrompt.urls'))
]
