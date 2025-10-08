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

        plan_id = request.data.get('subscription_plan_id')
        plan = None
        if plan_id:
            try:
                plan = SubscriptionPlan.objects.get(id=plan_id)
            except SubscriptionPlan.DoesNotExist:
                return Response({"error": "Subscription plan not found"}, status=404)

        username = request.data.get('username')
        if not username:
            return Response({"error": "Username is required"}, status=400)

        email = request.data.get('email')
        if not email:
            return Response({"error": "Email is required"}, status=400)

        password = request.data.get('password')
        if not password:
            return Response({"error": "Password is required"}, status=400)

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
        password = request.data.get('password')
        plan_id = request.data.get('subscription_plan_id')
        is_active = request.data.get('is_active')

        if name:
            client.name = name
        if email:
            client.email = email
        if password:
            client.password = password
        if is_active:
            client.is_active = is_active
        if plan_id:
            try:
                plan = SubscriptionPlan.objects.get(id=plan_id)
                client.subscription_plan = plan
            except SubscriptionPlan.DoesNotExist:
                return Response({"error": "Subscription plan not found"}, status=404)

        client.save()
        return Response(ClientSerializer(client).data)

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
