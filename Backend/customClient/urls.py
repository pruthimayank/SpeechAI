from django.urls import path
from .views import ClientAPI, GetUsageAPI, ResetUsageAPI

urlpatterns = [
    path('clients/', ClientAPI.as_view(), name='client-list-create'),
    path('clients/<int:pk>/', ClientAPI.as_view(), name='client-detail'),
    path('get-usage/', GetUsageAPI.as_view(), name='get-usage'),
    path('reset-usage/', ResetUsageAPI.as_view(), name='reset-usage'),
]
