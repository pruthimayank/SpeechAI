from django.urls import path
from .views import *

urlpatterns = [
    path('clients/', ClientAPI.as_view(), name='client-list-create'),
    path('clients/<int:pk>/', ClientAPI.as_view(), name='client-detail'),
    path('get-usage/', GetUsageAPI.as_view(), name='get-usage'),
    path('get-session-info/', GetSessionInfoAPI.as_view(), name='get-session-info'),
    path('switch-plan/', SwitchPlanAPI.as_view(), name='switch-plan'),
]
