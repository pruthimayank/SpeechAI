from rest_framework.views import APIView
from rest_framework.response import Response
from .models import CustomClient
from .serializers import ClientSerializer
from customAdmin.models import SubscriptionPlan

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
                client.subscription_plan = plan
            except SubscriptionPlan.DoesNotExist:
                return Response({"error": "Subscription plan not found"}, status=404)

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
