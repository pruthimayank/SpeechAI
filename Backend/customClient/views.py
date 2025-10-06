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

        client = CustomClient(
            name=request.data.get('name'),
            email=request.data.get('email'),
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
        plan_id = request.data.get('subscription_plan_id')

        if name:
            client.name = name
        if email:
            client.email = email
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
