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
    
    # Bolna AI Integration
    path('bolna-agents/', BolnaAgentListView.as_view(), name='bolna-agents-list'),
    path('bolna-agents/stats/', BolnaDashboardStatsView.as_view(), name='bolna-dashboard-stats'),
    path('bolna-agents/<str:agent_id>/', BolnaAgentDetailView.as_view(), name='bolna-agent-detail'),
    path('bolna-agents/<str:agent_id>/executions/', BolnaAgentExecutionsView.as_view(), name='bolna-agent-executions'),
    path('bolna-executions/', BolnaAllExecutionsView.as_view(), name='bolna-all-executions'),
    path('bolna-knowledge-bases/', BolnaKnowledgeBasesView.as_view(), name='bolna-knowledge-bases'),
    path('bolna-knowledge-bases/<str:kb_id>/', BolnaKnowledgeBaseDetailView.as_view(), name='bolna-knowledge-base-detail'),
    path('bolna-voices/', BolnaVoicesView.as_view(), name='bolna-voices'),
    path('bolna-user-info/', BolnaUserInfoView.as_view(), name='bolna-user-info'),
]
