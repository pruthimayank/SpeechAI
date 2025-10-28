from django.urls import path
from .views import *

urlpatterns = [
    path('admin-login/', AdminLoginAPI.as_view(), name='admin-login'),
    path('client-login/', ClientLoginAPI.as_view(), name='client-login'),
    path('client-signup/', ClientSignupAPI.as_view(), name='client-signup'),

    path('verify-admin-token/', VerifyAdminTokenAPI.as_view(), name='verify-admin-token'),
    path('verify-client-token/', VerifyClientTokenAPI.as_view(), name='verify-client-token'),
]
