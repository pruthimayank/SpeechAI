from rest_framework.views import APIView
from rest_framework.response import Response
from .models import SubscriptionPlan
from .serializers import SubscriptionPlanSerializer
from customClient.models import SubscriptionPurchase, CustomClient, ClientBolnaAgent
from customClient.serializers import ClientSerializer
from authentication.models import CustomSession
from django.utils import timezone
from datetime import datetime
from modules.views import _cleanup_old_history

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


# ========== ADMIN CLIENT USAGE APIs ==========

class AdminClientUsageAPI(APIView):
    """Admin can view a client's usage history (last 15 days)"""
    def get(self, request, client_id):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            client = CustomClient.objects.get(id=client_id)
        except CustomClient.DoesNotExist:
            return Response({"error": "Client not found"}, status=404)
        
        usage = client.usage or {}
        today = datetime.utcnow().strftime('%Y-%m-%d')
        
        # Initialize history structure if needed
        if 'history' not in usage:
            usage['history'] = {}
        
        history = usage.get('history', {})
        
        # Ensure today's entry exists
        if today not in history:
            history[today] = {}
            usage['history'] = history
            usage['last_reset'] = today
            client.usage = usage
            client.save(update_fields=['usage'])
        
        # Sync modules with today's history for backward compatibility
        if 'modules' not in usage:
            usage['modules'] = {}
        
        modules = usage['modules']
        today_usage = history.get(today, {})
        for module_key, count in today_usage.items():
            modules[module_key] = {'requests_today': count}
        
        usage['modules'] = modules
        
        # Cleanup old history (keep max 15 days)
        _cleanup_old_history(usage)
        
        # Get usage history sorted by date (most recent first)
        usage_history = []
        history_items = sorted(history.items(), key=lambda x: x[0], reverse=True)[:15]  # Max 15 days
        for date, daily_usage in history_items:
            total_used = sum(daily_usage.values())
            usage_history.append({
                'date': date,
                'total_used': total_used,
                'per_module': daily_usage
            })
        
        # Get effective plan
        effective_plan = client.get_effective_plan()
        
        return Response({
            'client_id': client.id,
            'client_name': client.name,
            'client_username': client.username,
            'client_email': client.email,
            'plan_id': effective_plan.id if effective_plan else None,
            'plan': effective_plan.name if effective_plan else None,
            'limits': effective_plan.limits if effective_plan else {},
            'modules_enabled': effective_plan.modules if effective_plan else [],
            'usage': usage,
            'usage_history': usage_history,  # Date-wise history (last 15 days)
            'subscription_expires_at': client.subscription_expires_at.isoformat() if client.subscription_expires_at else None,
            'subscription_purchased_at': client.subscription_purchased_at.isoformat() if client.subscription_purchased_at else None,
            'is_subscription_expired': client.is_subscription_expired(),
        }, status=200)


# ============ BOLNA AGENT ASSIGNMENT (ADMIN) ============

class AdminBolnaAgentAssignmentAPI(APIView):
    """Admin API to manage client-agent assignments"""
    
    def get(self, request, client_id=None):
        """Get all agent assignments or assignments for a specific client"""
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            if client_id:
                # Get assignments for specific client
                client = CustomClient.objects.get(id=client_id)
                assignments = ClientBolnaAgent.objects.filter(client=client)
            else:
                # Get all assignments
                assignments = ClientBolnaAgent.objects.all().select_related('client')
            
            data = []
            for assignment in assignments:
                data.append({
                    'id': assignment.id,
                    'client_id': assignment.client.id,
                    'client_name': assignment.client.name,
                    'client_username': assignment.client.username,
                    'client_email': assignment.client.email,
                    'bolna_agent_id': assignment.bolna_agent_id,
                    'agent_name': assignment.agent_name,
                    'is_active': assignment.is_active,
                    'created_at': assignment.created_at.isoformat(),
                    'updated_at': assignment.updated_at.isoformat(),
                    'notes': assignment.notes,
                })
            
            return Response({'assignments': data}, status=200)
            
        except CustomClient.DoesNotExist:
            return Response({"error": "Client not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=500)
    
    def post(self, request):
        """Assign agent(s) to a client"""
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            client_id = request.data.get('client_id')
            bolna_agent_id = request.data.get('bolna_agent_id')
            agent_name = request.data.get('agent_name')
            is_active = request.data.get('is_active', True)
            notes = request.data.get('notes', '')
            
            # Validation
            if not client_id:
                return Response({"error": "client_id is required"}, status=400)
            if not bolna_agent_id:
                return Response({"error": "bolna_agent_id is required"}, status=400)
            if not agent_name:
                return Response({"error": "agent_name is required"}, status=400)
            
            # Get client
            client = CustomClient.objects.get(id=client_id)
            
            # Check if assignment already exists
            existing = ClientBolnaAgent.objects.filter(
                client=client,
                bolna_agent_id=bolna_agent_id
            ).first()
            
            if existing:
                return Response({
                    "error": "This agent is already assigned to this client",
                    "assignment_id": existing.id
                }, status=400)
            
            # Create assignment
            assignment = ClientBolnaAgent.objects.create(
                client=client,
                bolna_agent_id=bolna_agent_id,
                agent_name=agent_name,
                is_active=is_active,
                notes=notes
            )
            
            return Response({
                'id': assignment.id,
                'client_id': assignment.client.id,
                'client_name': assignment.client.name,
                'bolna_agent_id': assignment.bolna_agent_id,
                'agent_name': assignment.agent_name,
                'is_active': assignment.is_active,
                'created_at': assignment.created_at.isoformat(),
                'notes': assignment.notes,
                'message': 'Agent successfully assigned to client'
            }, status=201)
            
        except CustomClient.DoesNotExist:
            return Response({"error": "Client not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=500)
    
    def put(self, request, assignment_id):
        """Update an agent assignment"""
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            assignment = ClientBolnaAgent.objects.get(id=assignment_id)
            
            # Update fields
            if 'agent_name' in request.data:
                assignment.agent_name = request.data['agent_name']
            if 'is_active' in request.data:
                assignment.is_active = request.data['is_active']
            if 'notes' in request.data:
                assignment.notes = request.data['notes']
            
            assignment.save()
            
            return Response({
                'id': assignment.id,
                'client_id': assignment.client.id,
                'bolna_agent_id': assignment.bolna_agent_id,
                'agent_name': assignment.agent_name,
                'is_active': assignment.is_active,
                'notes': assignment.notes,
                'updated_at': assignment.updated_at.isoformat(),
                'message': 'Assignment updated successfully'
            }, status=200)
            
        except ClientBolnaAgent.DoesNotExist:
            return Response({"error": "Assignment not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=500)
    
    def delete(self, request, assignment_id):
        """Delete an agent assignment"""
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            assignment = ClientBolnaAgent.objects.get(id=assignment_id)
            assignment.delete()
            
            return Response({
                'message': 'Agent assignment deleted successfully'
            }, status=200)
            
        except ClientBolnaAgent.DoesNotExist:
            return Response({"error": "Assignment not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=500)


class AdminAvailableBolnaAgentsAPI(APIView):
    """Get all available agents from Bolna API for assignment"""
    
    def get(self, request):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            from services.bolna_service import get_bolna_service
            
            bolna_service = get_bolna_service()
            agents = bolna_service.list_agents()
            
            # Simplify response - only return essential info
            simplified_agents = []
            for agent in agents:
                simplified_agents.append({
                    'id': agent.get('id'),
                    'agent_name': agent.get('agent_name'),
                    'agent_type': agent.get('agent_type', ''),
                    'agent_status': agent.get('agent_status'),
                })
            
            return Response({
                'agents': simplified_agents
            }, status=200)
            
        except Exception as e:
            return Response({
                "error": f"Failed to fetch agents from Bolna: {str(e)}"
            }, status=500)
