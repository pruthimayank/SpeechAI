from django.urls import path
from .views import *

urlpatterns = [
    path('clients/', ClientAPI.as_view(), name='client-list-create'),
    path('clients/<int:pk>/', ClientAPI.as_view(), name='client-detail'),
    path('get-usage/', GetUsageAPI.as_view(), name='get-usage'),
    path('get-session-info/', GetSessionInfoAPI.as_view(), name='get-session-info'),
    path('purchase-plan/', PurchasePlanAPI.as_view(), name='purchase-plan'),
    path('purchase-requests/', GetPurchaseRequestsAPI.as_view(), name='purchase-requests'),
    path('renew-subscription/', RenewSubscriptionAPI.as_view(), name='renew-subscription'),
    path('cancel-subscription/', CancelSubscriptionAPI.as_view(), name='cancel-subscription'),
    path('subscription-history/', GetSubscriptionHistoryAPI.as_view(), name='subscription-history'),
]
