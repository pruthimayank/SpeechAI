from rest_framework.views import APIView
from rest_framework.response import Response
from .models import SubscriptionPlan
from .serializers import SubscriptionPlanSerializer
from customClient.models import SubscriptionPurchase, CustomClient
from customClient.serializers import ClientSerializer
from authentication.models import CustomSession
from django.utils import timezone
from datetime import datetime

class PlanAPI(APIView):
    def get(self, request, pk=None):
        # if not getattr(request, 'admin', None):
        #     return Response({"error": "Unauthorized"}, status=403)
        if pk:
            try:
                plan = SubscriptionPlan.objects.get(id=pk)
                return Response(SubscriptionPlanSerializer(plan).data)
            except SubscriptionPlan.DoesNotExist:
                return Response({"error": "Plan not found"}, status=404)
        plans = SubscriptionPlan.objects.all()
        return Response(SubscriptionPlanSerializer(plans, many=True).data)

    def post(self, request):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        serializer = SubscriptionPlanSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    def put(self, request, pk=None):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        if not pk:
            return Response({"error": "Plan ID required"}, status=400)
        try:
            plan = SubscriptionPlan.objects.get(id=pk)
        except SubscriptionPlan.DoesNotExist:
            return Response({"error": "Plan not found"}, status=404)
        serializer = SubscriptionPlanSerializer(plan, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk=None):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        if not pk:
            return Response({"error": "Plan ID required"}, status=400)
        try:
            plan = SubscriptionPlan.objects.get(id=pk)
            plan.delete()
            return Response({"success": "Plan deleted"}, status=204)
        except SubscriptionPlan.DoesNotExist:
            return Response({"error": "Plan not found"}, status=404)


# ========== ADMIN PURCHASE MANAGEMENT APIs ==========

class AdminPurchaseManagementAPI(APIView):
    """Admin can view all purchase requests"""
    def get(self, request):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        status_filter = request.query_params.get('status', 'all')
        purchases = SubscriptionPurchase.objects.all()
        
        if status_filter != 'all':
            purchases = purchases.filter(status=status_filter)
        
        purchases = purchases.order_by('-submitted_at')
        
        return Response({
            "purchases": [
                {
                    "id": p.id,
                    "client_id": p.client.id,
                    "client_name": p.client.name,
                    "client_email": p.client.email,
                    "plan": p.plan.name if p.plan else None,
                    "plan_id": p.plan.id if p.plan else None,
                    "plan_price": str(p.plan.price) if p.plan else None,
                    "status": p.status,
                    "billing_name": p.billing_name,
                    "billing_email": p.billing_email,
                    "billing_address": p.billing_address,
                    "billing_city": p.billing_city,
                    "billing_state": p.billing_state,
                    "billing_zip": p.billing_zip,
                    "billing_country": p.billing_country,
                    "payment_method": p.payment_method,
                    "payment_reference": p.payment_reference,
                    "additional_notes": p.additional_notes,
                    "submitted_at": p.submitted_at.isoformat(),
                    "reviewed_by": p.reviewed_by.username if p.reviewed_by else None,
                    "reviewed_at": p.reviewed_at.isoformat() if p.reviewed_at else None,
                    "admin_notes": p.admin_notes,
                }
                for p in purchases
            ]
        }, status=200)


class AdminApprovePurchaseAPI(APIView):
    """Admin approves a purchase request"""
    def post(self, request, purchase_id):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            purchase = SubscriptionPurchase.objects.get(id=purchase_id)
        except SubscriptionPurchase.DoesNotExist:
            return Response({"error": "Purchase request not found"}, status=404)
        
        if purchase.status != 'pending':
            return Response({"error": f"Purchase request is already {purchase.status}"}, status=400)
        
        admin_notes = request.data.get('admin_notes', '')
        
        # Approve and switch client to plan
        purchase.status = 'approved'
        purchase.reviewed_by = request.admin
        purchase.reviewed_at = datetime.utcnow()
        purchase.admin_notes = admin_notes
        purchase.save()
        
        # Switch client to the plan
        if purchase.plan:
            purchase.client._switch_to_plan(purchase.plan, auto_switch=False)
        
        return Response({
            "message": "Purchase approved successfully",
            "purchase_id": purchase.id,
            "client": ClientSerializer(purchase.client).data,
        }, status=200)


class AdminDeclinePurchaseAPI(APIView):
    """Admin declines a purchase request"""
    def post(self, request, purchase_id):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            purchase = SubscriptionPurchase.objects.get(id=purchase_id)
        except SubscriptionPurchase.DoesNotExist:
            return Response({"error": "Purchase request not found"}, status=404)
        
        if purchase.status != 'pending':
            return Response({"error": f"Purchase request is already {purchase.status}"}, status=400)
        
        admin_notes = request.data.get('admin_notes', '')
        if not admin_notes:
            return Response({"error": "Admin notes are required when declining a purchase"}, status=400)
        
        # Decline purchase
        purchase.status = 'declined'
        purchase.reviewed_by = request.admin
        purchase.reviewed_at = datetime.utcnow()
        purchase.admin_notes = admin_notes
        purchase.save()
        
        return Response({
            "message": "Purchase declined",
            "purchase_id": purchase.id,
        }, status=200)


# ========== ADMIN SESSION MANAGEMENT APIs ==========

class AdminSessionsAPI(APIView):
    """Admin can view all client sessions"""
    def get(self, request):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        sessions = CustomSession.objects.select_related('client').all().order_by('-created_at')
        
        def fmt(dt):
            if not dt:
                return None
            local_dt = timezone.localtime(dt)
            return local_dt.strftime('%Y-%m-%d %H:%M:%S %Z')
        
        return Response({
            "sessions": [
                {
                    "id": s.id,
                    "client_id": s.client.id,
                    "client_name": s.client.name,
                    "client_email": s.client.email,
                    "client_username": s.client.username,
                    "auth_token": s.auth_token[:40] + "..." if s.auth_token else None,  # Partial token for security
                    "api_key": s.api_key,
                    "created_at": fmt(s.created_at),
                    "expires_at": fmt(s.expires_at),
                    "requests_count": s.requests_count,
                    "last_request_at": fmt(s.last_request_at),
                    "is_valid": s.is_valid(),
                    "is_expired": s.is_expired(),
                    "subscription_plan": {
                        "id": s.client.subscription_plan.id,
                        "name": s.client.subscription_plan.name,
                    } if s.client.subscription_plan else None,
                }
                for s in sessions
            ]
        }, status=200)

class AdminRevokeSessionAPI(APIView):
    """Admin can revoke/delete a client session"""
    def delete(self, request, session_id):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            session = CustomSession.objects.get(id=session_id)
            client = session.client
            client_name = client.name
            auth_token = session.auth_token
            
            # Delete the session
            session.delete()
            
            # Invalidate the client's auth token by clearing it
            # This ensures the client is logged out immediately
            if client.auth_token == auth_token:
                client.auth_token = None
                client.save(update_fields=['auth_token'])
            
            return Response({
                "message": f"Session revoked successfully for {client_name}. Client will be logged out automatically.",
                "session_id": session_id,
            }, status=200)
        except CustomSession.DoesNotExist:
            return Response({"error": "Session not found"}, status=404)
