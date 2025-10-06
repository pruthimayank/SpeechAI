from django.urls import path
from .views import AdminLoginAPI, ClientLoginAPI

urlpatterns = [
    path('login/admin/', AdminLoginAPI.as_view(), name='admin-login'),
    path('login/client/', ClientLoginAPI.as_view(), name='client-login'),
]
