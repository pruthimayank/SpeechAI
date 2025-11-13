from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from authentication.models import CustomSession
from .models import CustomClient, SubscriptionPurchase
from .serializers import ClientSerializer
from customAdmin.models import SubscriptionPlan
from datetime import datetime, timedelta

class ClientAPI(APIView):
    """
    Admin can add, update, delete, and view clients
    """
    def get(self, request, pk=None):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        if pk:
            try:
                client = CustomClient.objects.get(id=pk)
                return Response(ClientSerializer(client).data)
            except CustomClient.DoesNotExist:
                return Response({"error": "Client not found"}, status=404)
        clients = CustomClient.objects.all()
        return Response(ClientSerializer(clients, many=True).data)

    def post(self, request):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)

        plan = None
        plan_id = request.data.get('subscription_plan_id')
        if plan_id:
            plan = SubscriptionPlan.objects.get(id=plan_id)
        else:
            plan = SubscriptionPlan.objects.filter(name__iexact="Free").first()

        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')

        # --- REQUIRED FIELD VALIDATION ---
        if not username:
            return Response({"error": "Username is required"}, status=400)
        if not email:
            return Response({"error": "Email is required"}, status=400)
        if not password:
            return Response({"error": "Password is required"}, status=400)

        # --- DUPLICATE CHECKS ---
        if CustomClient.objects.filter(username=username).exists():
            return Response({"error": "Username already exists"}, status=400)
        if CustomClient.objects.filter(email=email).exists():
            return Response({"error": "Email already exists"}, status=400)

        try:
            client = CustomClient(
                name=request.data.get('name') or "john doe",
                username=username,
                email=email,
                password=password,
                subscription_plan=plan
            )
            client.generate_api_key()
            # Initialize daily usage tracking on create
            client.usage = { 'last_reset': datetime.utcnow().strftime('%Y-%m-%d'), 'modules': {}, 'history': {} }
            
            # Set subscription expiry: Free plan never expires, paid plans expire in 30 days
            if plan:
                client.subscription_purchased_at = datetime.utcnow()
                if plan.name.lower() == 'free':
                    client.subscription_expires_at = None  # Free never expires
                else:
                    client.subscription_expires_at = datetime.utcnow() + timedelta(days=30)
            
            client.save()
            return Response(ClientSerializer(client).data, status=201)

        except Exception as e:
            return Response({"error": str(e)}, status=500)

    def put(self, request, pk=None):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)

        if not pk:
            return Response({"error": "Client ID required"}, status=400)

        try:
            client = CustomClient.objects.get(id=pk)
        except CustomClient.DoesNotExist:
            return Response({"error": "Client not found"}, status=404)

        name = request.data.get('name')
        email = request.data.get('email')
        username = request.data.get('username')
        password = request.data.get('password')
        plan_id = request.data.get('subscription_plan_id')
        is_active = request.data.get('is_active')

        # --- DUPLICATE VALIDATION ---
        if email and CustomClient.objects.filter(email=email).exclude(id=client.id).exists():
            return Response({"error": "Email already exists"}, status=400)
        if username and CustomClient.objects.filter(username=username).exclude(id=client.id).exists():
            return Response({"error": "Username already exists"}, status=400)

        # --- UPDATE FIELDS ---
        if name:
            client.name = name
        if email:
            client.email = email
        if username:
            client.username = username
        if password:
            client.password = password
        if is_active is not None:
            client.is_active = is_active
        if plan_id:
            try:
                plan = SubscriptionPlan.objects.get(id=plan_id)
                # If changing plans, reset expiry appropriately
                if client.subscription_plan != plan:
                    client.subscription_plan = plan
                    if plan.name.lower() == 'free':
                        client.subscription_expires_at = None
                    elif not client.subscription_expires_at:
                        # Set expiry if not set
                        client.subscription_expires_at = datetime.utcnow() + timedelta(days=30)
            except SubscriptionPlan.DoesNotExist:
                return Response({"error": "Subscription plan not found"}, status=404)
        
        # Allow admin to manually set expiry
        expires_at_str = request.data.get('subscription_expires_at')
        if expires_at_str:
            try:
                # Parse ISO format datetime string
                if isinstance(expires_at_str, str):
                    client.subscription_expires_at = datetime.fromisoformat(expires_at_str.replace('Z', '+00:00'))
                else:
                    return Response({"error": "subscription_expires_at must be a string in ISO format"}, status=400)
            except ValueError:
                return Response({"error": "Invalid subscription_expires_at format. Use ISO format (e.g., 2024-12-31T23:59:59Z)."}, status=400)

        try:
            client.save()
            return Response(ClientSerializer(client).data)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

    def delete(self, request, pk=None):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)

        if not pk:
            return Response({"error": "Client ID required"}, status=400)

        try:
            client = CustomClient.objects.get(id=pk)
            client.delete()
            return Response({"success": "Client deleted"}, status=204)
        except CustomClient.DoesNotExist:
            return Response({"error": "Client not found"}, status=404)


class GetUsageAPI(APIView):
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        # Check and auto-switch to Free if expired
        effective_plan = client.get_effective_plan()
        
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
        from modules.views import _cleanup_old_history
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

        return Response({
            'plan_id': effective_plan.id if effective_plan else None,
            'plan': effective_plan.name if effective_plan else None,
            'limits': effective_plan.limits if effective_plan else {},
            'modules_enabled': effective_plan.modules if effective_plan else [],
            'usage': usage,
            'usage_history': usage_history,  # New: date-wise history (last 15 days)
            'subscription_expires_at': client.subscription_expires_at.isoformat() if client.subscription_expires_at else None,
            'subscription_purchased_at': client.subscription_purchased_at.isoformat() if client.subscription_purchased_at else None,
            'is_subscription_expired': client.is_subscription_expired(),
        }, status=200)


class GetSessionInfoAPI(APIView):
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({'error': 'Unauthorized'}, status=403)

        try:
            session = CustomSession.objects.get(auth_token=client.auth_token)

            def fmt(dt):
                if not dt:
                    return None
                local_dt = timezone.localtime(dt)
                return local_dt.strftime('%Y-%m-%d %H:%M:%S %Z')

            return Response({
                'client': ClientSerializer(client).data,
                'session_id': session.id,
                'created_at': fmt(session.created_at),
                'expires_at': fmt(session.expires_at),
                'requests_count': session.requests_count,
                'last_request_at': fmt(session.last_request_at),
                'is_valid': session.is_valid(),
                'is_expired': session.is_expired(),
            }, status=200)
        except CustomSession.DoesNotExist:
            return Response({'error': 'Session not found'}, status=404)


class PurchasePlanAPI(APIView):
    """Client submits a purchase request with billing details (requires admin approval)"""
    def post(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        plan_id = request.data.get('plan_id')
        if not plan_id:
            return Response({"error": "plan_id is required"}, status=400)
        
        try:
            plan = SubscriptionPlan.objects.get(id=plan_id)
        except SubscriptionPlan.DoesNotExist:
            return Response({"error": "Subscription plan not found"}, status=404)
        
        if not plan.active:
            return Response({"error": "This plan is not active"}, status=400)
        
        # Check if already on this plan
        if client.subscription_plan and client.subscription_plan.id == plan.id:
            return Response({
                "message": "You are already subscribed to this plan",
                "client": ClientSerializer(client).data,
            }, status=200)
        
        # Free plan can be switched directly without approval
        if plan.name.lower() == 'free':
            client._switch_to_plan(plan, auto_switch=False)
            return Response({
                "message": f"Successfully switched to {plan.name} plan",
                "client": ClientSerializer(client).data,
                "plan": plan.name,
            }, status=200)
        
        # For paid plans, require billing details and admin approval
        billing_name = request.data.get('billing_name')
        billing_email = request.data.get('billing_email')
        billing_address = request.data.get('billing_address')
        billing_city = request.data.get('billing_city')
        billing_state = request.data.get('billing_state')
        billing_zip = request.data.get('billing_zip')
        billing_country = request.data.get('billing_country')
        payment_method = request.data.get('payment_method')
        payment_reference = request.data.get('payment_reference', '')
        additional_notes = request.data.get('additional_notes', '')
        
        # Validate required billing fields
        required_fields = {
            'billing_name': billing_name,
            'billing_email': billing_email,
            'billing_address': billing_address,
            'billing_city': billing_city,
            'billing_state': billing_state,
            'billing_zip': billing_zip,
            'billing_country': billing_country,
            'payment_method': payment_method,
        }
        
        missing = [k.replace('_', ' ').title() for k, v in required_fields.items() if not v]
        if missing:
            return Response({"error": f"Missing required fields: {', '.join(missing)}"}, status=400)
        
        # Check if there's already a pending purchase for this plan
        existing_pending = SubscriptionPurchase.objects.filter(
            client=client,
            plan=plan,
            status='pending'
        ).first()
        
        if existing_pending:
            return Response({
                "message": "You already have a pending purchase request for this plan",
                "purchase_id": existing_pending.id,
                "status": "pending"
            }, status=200)
        
        # Create pending purchase
        purchase = SubscriptionPurchase.objects.create(
            client=client,
            plan=plan,
            status='pending',
            billing_name=billing_name,
            billing_email=billing_email,
            billing_address=billing_address,
            billing_city=billing_city,
            billing_state=billing_state,
            billing_zip=billing_zip,
            billing_country=billing_country,
            payment_method=payment_method,
            payment_reference=payment_reference,
            additional_notes=additional_notes,
        )
        
        return Response({
            "message": "Purchase request submitted successfully. Waiting for admin approval.",
            "purchase_id": purchase.id,
            "status": "pending",
            "plan": plan.name,
            "price": str(plan.price),
        }, status=201)


class GetPurchaseRequestsAPI(APIView):
    """Client can view their purchase requests"""
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        purchases = SubscriptionPurchase.objects.filter(client=client).order_by('-submitted_at')
        
        return Response({
            "purchases": [
                {
                    "id": p.id,
                    "plan": p.plan.name if p.plan else None,
                    "plan_id": p.plan.id if p.plan else None,
                    "status": p.status,
                    "submitted_at": p.submitted_at.isoformat(),
                    "reviewed_at": p.reviewed_at.isoformat() if p.reviewed_at else None,
                    "admin_notes": p.admin_notes,
                }
                for p in purchases
            ]
        }, status=200)


class GetSubscriptionHistoryAPI(APIView):
    """Get subscription history for a client"""
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        from .models import SubscriptionHistory
        
        history = SubscriptionHistory.objects.filter(client=client).order_by('-purchased_at')[:20]
        
        return Response({
            "history": [
                {
                    "plan": h.plan.name if h.plan else "None",
                    "plan_id": h.plan.id if h.plan else None,
                    "purchased_at": h.purchased_at.isoformat(),
                    "auto_switched": h.auto_switched,
                }
                for h in history
            ],
            "current_plan": client.subscription_plan.name if client.subscription_plan else None,
            "expires_at": client.subscription_expires_at.isoformat() if client.subscription_expires_at else None,
        }, status=200)


class RenewSubscriptionAPI(APIView):
    """Renew/extend current subscription"""
    def post(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        if not client.subscription_plan:
            return Response({"error": "No active subscription to renew"}, status=400)
        
        # Extend by 30 days (or use current expiry + 30 if exists)
        if client.subscription_expires_at:
            client.subscription_expires_at = client.subscription_expires_at + timedelta(days=30)
        else:
            client.subscription_expires_at = datetime.utcnow() + timedelta(days=30)
        
        client.subscription_purchased_at = datetime.utcnow()
        client.save()
        
        return Response({
            "message": f"Subscription renewed. New expiry: {client.subscription_expires_at.isoformat()}",
            "expires_at": client.subscription_expires_at.isoformat(),
        }, status=200)


class CancelSubscriptionAPI(APIView):
    """Cancel subscription and switch to Free plan"""
    def post(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        free_plan = SubscriptionPlan.objects.filter(name__iexact="Free").first()
        if not free_plan:
            return Response({"error": "Free plan not found. Contact admin."}, status=404)
        
        if client.subscription_plan and client.subscription_plan.id == free_plan.id:
            return Response({
                "message": "You are already on the Free plan"
            }, status=200)
        
        # Switch to Free (this resets usage)
        client._switch_to_plan(free_plan, auto_switch=False)
        client.subscription_expires_at = None  # Free never expires
        client.save()
        
        return Response({
            "message": "Subscription cancelled. Switched to Free plan.",
            "client": ClientSerializer(client).data,
        }, status=200)


# ============ BOLNA AI INTEGRATION ============

class BolnaAgentListView(APIView):
    """Get all Bolna agents for the authenticated client"""
    
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            from services.bolna_service import get_bolna_service
            from .models import ClientBolnaAgent
            
            # Get client's agent IDs from mapping table
            client_agent_mappings = ClientBolnaAgent.objects.filter(
                client=client,
                is_active=True
            )
            user_agent_ids = list(client_agent_mappings.values_list('bolna_agent_id', flat=True))
            
            if not user_agent_ids:
                return Response({
                    "agents": [],
                    "message": "No agents linked to this user"
                }, status=200)
            
            # Fetch all agents from Bolna API
            bolna_service = get_bolna_service()
            all_agents = bolna_service.list_agents()
            
            # Filter to user's agents only
            user_agents = [
                agent for agent in all_agents
                if agent.get('id') in user_agent_ids
            ]
            
            # Enrich with stats
            for agent in user_agents:
                agent_id = agent.get('id')
                try:
                    executions_data = bolna_service.get_agent_executions(agent_id, limit=100)
                    executions = executions_data.get('executions', [])
                    agent['stats'] = bolna_service.calculate_agent_stats(agent_id, executions)
                except Exception as e:
                    print(f"Error fetching stats for agent {agent_id}: {e}")
                    agent['stats'] = {}
            
            return Response({
                "agents": user_agents
            }, status=200)
            
        except Exception as e:
            return Response({
                "error": str(e)
            }, status=500)


class BolnaAgentDetailView(APIView):
    """Get specific Bolna agent details"""
    
    def get(self, request, agent_id):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            from services.bolna_service import get_bolna_service
            from .models import ClientBolnaAgent
            
            # Verify client owns this agent
            if not ClientBolnaAgent.objects.filter(
                client=client,
                bolna_agent_id=agent_id,
                is_active=True
            ).exists():
                return Response({
                    "error": "Agent not found or access denied"
                }, status=404)
            
            # Fetch agent details from Bolna API
            bolna_service = get_bolna_service()
            agent = bolna_service.get_agent(agent_id)
            
            # Add stats
            try:
                executions_data = bolna_service.get_agent_executions(agent_id, limit=100)
                executions = executions_data.get('executions', [])
                agent['stats'] = bolna_service.calculate_agent_stats(agent_id, executions)
            except:
                agent['stats'] = {}
            
            return Response({
                "agent": agent
            }, status=200)
            
        except Exception as e:
            return Response({
                "error": str(e)
            }, status=500)


class BolnaDashboardStatsView(APIView):
    """Get aggregated dashboard statistics for client's Bolna agents"""
    
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            from services.bolna_service import get_bolna_service
            from .models import ClientBolnaAgent
            
            # Get client's agent IDs
            user_agent_ids = list(
                ClientBolnaAgent.objects.filter(
                    client=client,
                    is_active=True
                ).values_list('bolna_agent_id', flat=True)
            )
            
            # Calculate dashboard stats
            bolna_service = get_bolna_service()
            stats = bolna_service.get_dashboard_stats(user_agent_ids)
            
            return Response(stats, status=200)
            
        except Exception as e:
            return Response({
                "error": str(e)
            }, status=500)


class BolnaAgentExecutionsView(APIView):
    """Get executions for a specific agent"""
    
    def get(self, request, agent_id):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            from services.bolna_service import get_bolna_service
            from .models import ClientBolnaAgent
            
            # Verify client owns this agent
            if not ClientBolnaAgent.objects.filter(
                client=client,
                bolna_agent_id=agent_id,
                is_active=True
            ).exists():
                return Response({
                    "error": "Agent not found or access denied"
                }, status=404)
            
            # Get query parameters
            limit = int(request.GET.get('limit', 100))
            offset = int(request.GET.get('offset', 0))
            start_date = request.GET.get('start_date')
            end_date = request.GET.get('end_date')
            
            # Fetch executions from Bolna API
            bolna_service = get_bolna_service()
            data = bolna_service.get_agent_executions(
                agent_id=agent_id,
                limit=limit,
                offset=offset,
                start_date=start_date,
                end_date=end_date
            )
            
            return Response(data, status=200)
            
        except Exception as e:
            return Response({
                "error": str(e)
            }, status=500)


class BolnaAllExecutionsView(APIView):
    """Get all executions across client's agents"""
    
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            from services.bolna_service import get_bolna_service
            from .models import ClientBolnaAgent
            
            # Get client's agent IDs
            user_agent_ids = list(
                ClientBolnaAgent.objects.filter(
                    client=client,
                    is_active=True
                ).values_list('bolna_agent_id', flat=True)
            )
            
            if not user_agent_ids:
                return Response({
                    "executions": [],
                    "total": 0,
                    "limit": 100,
                    "offset": 0
                }, status=200)
            
            # Get query parameters
            limit = int(request.GET.get('limit', 100))
            offset = int(request.GET.get('offset', 0))
            start_date = request.GET.get('start_date')
            end_date = request.GET.get('end_date')
            
            # Fetch all executions from Bolna API
            bolna_service = get_bolna_service()
            data = bolna_service.get_all_agent_executions(
                limit=limit * 10,  # Fetch more since we'll filter
                offset=offset,
                start_date=start_date,
                end_date=end_date
            )
            
            # Filter to user's agents only
            all_executions = data.get('executions', [])
            user_executions = [
                exec for exec in all_executions
                if exec.get('agent_id') in user_agent_ids
            ]
            
            # Apply limit after filtering
            user_executions = user_executions[offset:offset + limit]
            
            return Response({
                "executions": user_executions,
                "total": len(user_executions),
                "limit": limit,
                "offset": offset
            }, status=200)
            
        except Exception as e:
            return Response({
                "error": str(e)
            }, status=500)


class BolnaKnowledgeBasesView(APIView):
    """Get all Bolna knowledge bases"""
    
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            from services.bolna_service import get_bolna_service
            
            bolna_service = get_bolna_service()
            knowledge_bases = bolna_service.list_knowledge_bases()
            
            return Response({
                "knowledge_bases": knowledge_bases
            }, status=200)
            
        except Exception as e:
            return Response({
                "error": str(e)
            }, status=500)


class BolnaKnowledgeBaseDetailView(APIView):
    """Get specific knowledge base details"""
    
    def get(self, request, kb_id):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            from services.bolna_service import get_bolna_service
            
            bolna_service = get_bolna_service()
            kb = bolna_service.get_knowledge_base(kb_id)
            
            return Response({
                "knowledge_base": kb
            }, status=200)
            
        except Exception as e:
            return Response({
                "error": str(e)
            }, status=500)


class BolnaVoicesView(APIView):
    """Get all available Bolna voices"""
    
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            from services.bolna_service import get_bolna_service
            
            bolna_service = get_bolna_service()
            voices = bolna_service.list_voices()
            
            return Response({
                "voices": voices
            }, status=200)
            
        except Exception as e:
            return Response({
                "error": str(e)
            }, status=500)


class BolnaUserInfoView(APIView):
    """Get Bolna user information"""
    
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({"error": "Unauthorized"}, status=403)
        
        try:
            from services.bolna_service import get_bolna_service
            
            bolna_service = get_bolna_service()
            user_info = bolna_service.get_user_info()
            
            return Response({
                "user": user_info
            }, status=200)
            
        except Exception as e:
            return Response({
                "error": str(e)
            }, status=500)