from django.urls import path
from .views import (
    PlanAPI, 
    AdminPurchaseManagementAPI, 
    AdminApprovePurchaseAPI, 
    AdminDeclinePurchaseAPI,
    AdminSessionsAPI,
    AdminRevokeSessionAPI,
    AdminClientUsageAPI,
    AdminBolnaAgentAssignmentAPI,
    AdminAvailableBolnaAgentsAPI
)

urlpatterns = [
    path('plans/', PlanAPI.as_view(), name='plan-list-create'),
    path('plans/<int:pk>/', PlanAPI.as_view(), name='plan-detail'),
    # Purchase management
    path('purchases/', AdminPurchaseManagementAPI.as_view(), name='admin-purchases'),
    path('purchases/<int:purchase_id>/approve/', AdminApprovePurchaseAPI.as_view(), name='admin-approve-purchase'),
    path('purchases/<int:purchase_id>/decline/', AdminDeclinePurchaseAPI.as_view(), name='admin-decline-purchase'),
    # Session management
    path('sessions/', AdminSessionsAPI.as_view(), name='admin-sessions'),
    path('sessions/<int:session_id>/revoke/', AdminRevokeSessionAPI.as_view(), name='admin-revoke-session'),
    # Client usage
    path('clients/<int:client_id>/usage/', AdminClientUsageAPI.as_view(), name='admin-client-usage'),
    # Bolna Agent Assignments
    path('bolna-assignments/', AdminBolnaAgentAssignmentAPI.as_view(), name='admin-bolna-assignments'),
    path('bolna-assignments/client/<int:client_id>/', AdminBolnaAgentAssignmentAPI.as_view(), name='admin-client-bolna-assignments'),
    path('bolna-assignments/<int:assignment_id>/', AdminBolnaAgentAssignmentAPI.as_view(), name='admin-bolna-assignment-detail'),
    path('bolna-available-agents/', AdminAvailableBolnaAgentsAPI.as_view(), name='admin-bolna-available-agents'),
]
