from django.urls import path
from .views import ClientAPI, GetUsageAPI

urlpatterns = [
    path('clients/', ClientAPI.as_view(), name='client-list-create'),
    path('clients/<int:pk>/', ClientAPI.as_view(), name='client-detail'),
    path('get-usage/', GetUsageAPI.as_view(), name='get-usage'),
]
