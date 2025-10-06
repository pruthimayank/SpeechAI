from django.urls import path
from .views import PlanAPI

urlpatterns = [
    path('plans/', PlanAPI.as_view(), name='plan-list-create'),
    path('plans/<int:pk>/', PlanAPI.as_view(), name='plan-detail'),
]
